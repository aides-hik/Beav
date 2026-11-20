# /// script
# requires-python = ">=3.10"
# dependencies = [
#   "numpy",
#   "opencv-python-headless",
#   "onnxruntime",
#   "imageio-ffmpeg",
# ]
# ///
"""Greyscale depth video of a reference clip, for motion remakes.

The depth video carries the camera, cuts and every person's pose but no faces, so a
reference-to-video model takes the motion from it and the faces from the user's photos.
Same method as the Remake Your Meme media worker: Depth Anything V2 Small (Apache-2.0),
252 px wide model input, per-frame 1-99 percentile range smoothed over time.

Usage (run with uv so the dependencies install themselves):

  uv run depth_video.py <input video> <output dir> [--start S] [--duration S]
                        [--gamma 0.6] [--frame-at S]

Writes into <output dir>:
  clip.mp4    the trimmed reference clip (H.264, long side <= 1280, <= 30 fps, AAC)
  depth.mp4   the greyscale depth video, same length and frame rate, no sound
  audio.m4a   the clip's original sound, when it has any
  frame.jpg   one still from the clip (for the empty-set picture), at --frame-at
and prints one JSON line with the paths, size, fps and duration.
"""

import argparse
import hashlib
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

import cv2
import imageio_ffmpeg
import numpy as np
import onnxruntime as ort

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
MODEL_FILE = 'depth-anything-v2-small.onnx'
MODEL_SHA256 = os.environ.get('BEAV_DEPTH_MODEL_SHA256', '')
MODEL_PATH = 'onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx'
# hf-mirror works from mainland China; huggingface.co elsewhere.
MODEL_URLS = [
    url for url in [
        os.environ.get('BEAV_DEPTH_MODEL_URL', ''),
        f'https://hf-mirror.com/{MODEL_PATH}',
        f'https://huggingface.co/{MODEL_PATH}',
    ] if url
]
MODEL_MIN_BYTES = 90 * 1024 * 1024
# Depth only needs coarse geometry: 252 px keeps quality close to 518 px at about a
# quarter of the CPU time.
MODEL_WIDTH = 252
MAX_LONG_SIDE = 1280
MAX_FPS = 30
MAX_SECONDS = 60
MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)


class UserError(Exception):
    pass


def cache_dir() -> Path:
    base = os.environ.get('BEAV_DEPTH_CACHE') or os.environ.get('XDG_CACHE_HOME')
    if not base:
        base = os.environ.get('LOCALAPPDATA') if sys.platform == 'win32' else None
    root = Path(base) if base else Path.home() / '.cache'
    return root / 'beav' / 'depth'


def model_path() -> Path:
    target = cache_dir() / MODEL_FILE
    if target.is_file() and target.stat().st_size >= MODEL_MIN_BYTES:
        return target
    target.parent.mkdir(parents=True, exist_ok=True)
    errors = []
    for url in MODEL_URLS:
        partial = target.with_suffix('.part')
        try:
            log(f'downloading depth model (~100 MB) from {url.split("/")[2]}')
            with urllib.request.urlopen(url, timeout=60) as response, open(partial, 'wb') as out:
                digest = hashlib.sha256()
                while chunk := response.read(1 << 20):
                    digest.update(chunk)
                    out.write(chunk)
            if partial.stat().st_size < MODEL_MIN_BYTES:
                raise UserError('downloaded model is too small')
            if MODEL_SHA256 and digest.hexdigest() != MODEL_SHA256:
                raise UserError('downloaded model checksum does not match')
            partial.replace(target)
            return target
        except Exception as error:  # try the next mirror
            errors.append(f'{url.split("/")[2]}: {error}')
            partial.unlink(missing_ok=True)
    raise UserError('could not download the depth model: ' + '; '.join(errors))


def log(message: str) -> None:
    print(message, file=sys.stderr, flush=True)


def even(value: float) -> int:
    return max(2, int(value) // 2 * 2)


def probe(path: Path) -> dict:
    cap = cv2.VideoCapture(str(path))
    if not cap.isOpened():
        raise UserError(f'not a readable video: {path}')
    fps = cap.get(cv2.CAP_PROP_FPS) or 0.0
    frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)
    cap.release()
    banner = subprocess.run([FFMPEG, '-hide_banner', '-i', str(path)], capture_output=True, text=True).stderr
    return {
        'fps': fps,
        'duration': frames / fps if fps and frames else 0.0,
        'width': width,
        'height': height,
        'has_audio': 'Audio:' in banner,
    }


def run_ffmpeg(args: list, what: str) -> None:
    result = subprocess.run([FFMPEG, '-v', 'error', '-y', *args], capture_output=True, text=True)
    if result.returncode != 0:
        raise UserError(f'{what} failed: {result.stderr.strip()[-400:]}')


def trim(src: Path, out_dir: Path, start: float, duration: float | None, meta: dict) -> Path:
    scale = min(1.0, MAX_LONG_SIDE / max(meta['width'], meta['height']))
    vf = f'scale={even(meta["width"] * scale)}:{even(meta["height"] * scale)}:flags=lanczos,setsar=1'
    if meta['fps'] > MAX_FPS + 0.5:
        vf += f',fps={MAX_FPS}'
    window = ['-ss', f'{start:.3f}'] + (['-t', f'{duration:.3f}'] if duration else [])
    clip = out_dir / 'clip.mp4'
    audio = ['-c:a', 'aac', '-b:a', '160k'] if meta['has_audio'] else ['-an']
    run_ffmpeg([*window, '-i', str(src), '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18',
                '-pix_fmt', 'yuv420p', *audio, '-movflags', '+faststart', str(clip)], 'trimming the clip')
    if meta['has_audio']:
        run_ffmpeg(['-i', str(clip), '-vn', '-c:a', 'copy', str(out_dir / 'audio.m4a')], 'extracting the sound')
    return clip


def depth_video(src: Path, dst: Path, gamma: float) -> dict:
    cap = cv2.VideoCapture(str(src))
    fps = cap.get(cv2.CAP_PROP_FPS) or 24.0
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    iw = MODEL_WIDTH // 14 * 14
    ih = max(14, int(round(MODEL_WIDTH * h / w / 14)) * 14)
    options = ort.SessionOptions()
    options.intra_op_num_threads = os.cpu_count() or 1
    session = ort.InferenceSession(str(model_path()), options, providers=['CPUExecutionProvider'])
    encoder = subprocess.Popen(
        [FFMPEG, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', f'{w}x{h}', '-r', f'{fps:.6f}',
         '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p',
         '-movflags', '+faststart', str(dst)],
        stdin=subprocess.PIPE,
    )
    lo_s = hi_s = None
    done = 0
    started = time.time()
    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                break
            rgb = cv2.cvtColor(cv2.resize(frame, (iw, ih), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)
            x = ((rgb.astype(np.float32) / 255.0 - MEAN) / STD).transpose(2, 0, 1)[None]
            d = session.run(None, {'pixel_values': x})[0][0]
            lo, hi = np.percentile(d, 1), np.percentile(d, 99)
            # Smooth the normalisation range over time so brightness does not flicker.
            lo_s = lo if lo_s is None else 0.8 * lo_s + 0.2 * lo
            hi_s = hi if hi_s is None else 0.8 * hi_s + 0.2 * hi
            g = np.clip((d - lo_s) / max(hi_s - lo_s, 1e-6), 0, 1)
            # Gamma < 1 lifts the far range: a black background reads as a black wall or
            # night sky to the video model (Remake Your Meme depth v2 uses 0.6).
            if gamma != 1.0:
                g = np.power(g, gamma)
            g = cv2.resize((g * 255).astype(np.uint8), (w, h), interpolation=cv2.INTER_CUBIC)
            encoder.stdin.write(g.tobytes())
            done += 1
            if done % 60 == 0:
                log(f'depth: {done} frames, {time.time() - started:.0f}s')
    finally:
        cap.release()
        encoder.stdin.close()
        encoder.wait()
    if done == 0:
        raise UserError('the clip has no frames')
    if encoder.returncode != 0:
        raise UserError('encoding the depth video failed')
    return {'frames': done, 'fps': round(fps, 3), 'width': w, 'height': h, 'seconds': round(time.time() - started, 1)}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    parser.add_argument('input')
    parser.add_argument('output_dir')
    parser.add_argument('--start', type=float, default=0.0, help='clip start in seconds')
    parser.add_argument('--duration', type=float, default=None, help='clip length in seconds (video models take <= 15)')
    parser.add_argument('--gamma', type=float, default=0.6, help='< 1 lifts the far range; 1 keeps the raw map')
    parser.add_argument('--frame-at', type=float, default=None, help='second (inside the clip) for frame.jpg; default middle')
    args = parser.parse_args()

    src = Path(args.input).expanduser().resolve()
    out_dir = Path(args.output_dir).expanduser().resolve()
    if not src.is_file():
        raise UserError(f'input not found: {src}')
    if not 0.2 <= args.gamma <= 2.0:
        raise UserError('--gamma must be between 0.2 and 2')
    out_dir.mkdir(parents=True, exist_ok=True)
    meta = probe(src)
    if meta['width'] <= 0 or meta['height'] <= 0:
        raise UserError('the input has no video stream')
    length = args.duration or max(0.0, meta['duration'] - args.start)
    if length > MAX_SECONDS:
        raise UserError(f'clip is {length:.0f}s; pass --duration (at most {MAX_SECONDS}s, video models take <= 15s)')
    clip = trim(src, out_dir, args.start, args.duration, meta)
    depth = out_dir / 'depth.mp4'
    stats = depth_video(clip, depth, args.gamma)
    clip_seconds = stats['frames'] / stats['fps'] if stats['fps'] else 0.0
    frame_at = args.frame_at if args.frame_at is not None else clip_seconds / 2
    frame = out_dir / 'frame.jpg'
    run_ffmpeg(['-ss', f'{max(0.0, frame_at):.3f}', '-i', str(clip), '-frames:v', '1', '-q:v', '2', str(frame)],
               'saving the still')
    audio = out_dir / 'audio.m4a'
    print(json.dumps({
        'clip': str(clip),
        'depth': str(depth),
        'audio': str(audio) if audio.is_file() else None,
        'frame': str(frame),
        'width': stats['width'],
        'height': stats['height'],
        'fps': stats['fps'],
        'durationSeconds': round(clip_seconds, 3),
        'gamma': args.gamma,
        'depthSeconds': stats['seconds'],
    }, ensure_ascii=False))


if __name__ == '__main__':
    try:
        main()
    except UserError as error:
        print(json.dumps({'error': str(error)}, ensure_ascii=False))
        sys.exit(2)
