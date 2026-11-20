import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';

const root = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(await fs.readFile(path.join(root, 'scene.json'), 'utf8'));
const output = path.resolve(process.argv[2] || path.join(root, 'render.mp4'));
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE;

await fs.mkdir(path.dirname(output), {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(root, 'src', 'index.tsx')});
const composition = await selectComposition({serveUrl, id: 'MotionScene', ...(browserExecutable ? {browserExecutable} : {})});
await renderMedia({
  composition,
  serveUrl,
  ...(browserExecutable ? {browserExecutable} : {}),
  codec: 'h264',
  outputLocation: output,
  overwrite: true,
  muted: !config.audioSrc,
  enforceAudioTrack: false,
});
console.log(output);
