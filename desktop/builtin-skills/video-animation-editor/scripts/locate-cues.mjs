import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash, randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const MAX_BYTES = 2 * 1024 * 1024;
const MAX_CELLS = 4_000_000;

function normalized(text) {
  return [...text.normalize('NFKC').toLowerCase()].filter(char => /[\p{L}\p{N}]/u.test(char));
}

function occurrences(haystack, needle) {
  const found = [];
  for (let index = 0; index + needle.length <= haystack.length; index += 1) {
    if (needle.every((char, offset) => haystack[index + offset] === char)) found.push(index);
  }
  return found;
}

// Global monotonic character alignment tolerates recognizer token splits/merges.
// Only equal characters carry evidence; substitutions and omissions acquire no time.
function align(script, evidence) {
  const width = evidence.length + 1;
  if ((script.length + 1) * width > MAX_CELLS) {
    throw new Error('ALIGNMENT_WINDOW_TOO_LARGE: use a smaller authored passage and its timed transcript excerpt');
  }
  const trace = new Uint8Array((script.length + 1) * width);
  let previous = Uint32Array.from({length: width}, (_, index) => index);
  let current = new Uint32Array(width);
  for (let column = 1; column < width; column += 1) trace[column] = 2;
  for (let row = 1; row <= script.length; row += 1) {
    current[0] = row;
    trace[row * width] = 1;
    for (let column = 1; column < width; column += 1) {
      const equal = script[row - 1] === evidence[column - 1];
      const diagonal = previous[column - 1] + (equal ? 0 : 2);
      const omit = previous[column] + 1;
      const insert = current[column - 1] + 1;
      const best = Math.min(diagonal, omit, insert);
      current[column] = best;
      trace[row * width + column] = diagonal === best ? 0 : omit === best ? 1 : 2;
    }
    [previous, current] = [current, previous];
  }
  const mapping = Array(script.length).fill(null);
  let row = script.length;
  let column = evidence.length;
  while (row || column) {
    const direction = trace[row * width + column];
    if (direction === 0) {
      if (script[row - 1] === evidence[column - 1]) mapping[row - 1] = column - 1;
      row -= 1;
      column -= 1;
    } else if (direction === 1) row -= 1;
    else column -= 1;
  }
  return mapping;
}

export function locateCues(input, transcript) {
  if (!input || typeof input.script !== 'string' || !input.script.trim()
      || typeof input.audioRef !== 'string' || !input.audioRef.trim()
      || input.timeDomain !== 'source' || !Array.isArray(input.cues) || input.cues.length > 200) {
    throw new Error('INVALID_INPUT: provide audioRef, timeDomain="source", spoken script and <=200 cues');
  }
  if (!transcript || typeof transcript !== 'object') throw new Error('INVALID_TRANSCRIPT');
  const words = transcript.words;
  if (words !== undefined && !Array.isArray(words)) throw new Error('INVALID_TRANSCRIPT_WORDS');
  const source = normalized(input.script);
  if (!source.length) throw new Error('SCRIPT_HAS_NO_SPOKEN_CHARACTERS');
  const evidence = [];
  const owners = [];
  const wordRanges = [];
  let previousStart = -1;
  for (const [index, word] of (words ?? []).entries()) {
    if (typeof word.word !== 'string' || !Number.isFinite(word.start) || !Number.isFinite(word.end)
        || word.start < 0 || word.end <= word.start || word.start < previousStart) {
      throw new Error(`INVALID_WORD_TIMING: words[${index}] needs ordered non-negative start/end seconds and word text`);
    }
    previousStart = word.start;
    const characters = normalized(word.word);
    wordRanges.push([evidence.length, evidence.length + characters.length]);
    evidence.push(...characters);
    owners.push(...characters.map(() => index));
  }
  const mapping = evidence.length ? align(source, evidence) : [];
  const ids = new Set();
  const cues = input.cues.map(cue => {
    if (!cue || typeof cue.id !== 'string' || !cue.id.trim() || ids.has(cue.id)
        || typeof cue.phrase !== 'string' || !cue.phrase.trim()
        || (cue.occurrence !== undefined && (!Number.isSafeInteger(cue.occurrence) || cue.occurrence < 1))) {
      throw new Error('INVALID_CUE: unique id, spoken phrase and optional one-based occurrence required');
    }
    ids.add(cue.id);
    const phrase = normalized(cue.phrase);
    if (!phrase.length) throw new Error(`INVALID_CUE_PHRASE: ${cue.id}`);
    const matches = occurrences(source, phrase);
    const base = {id: cue.id, phrase: cue.phrase, scriptOccurrences: matches.length};
    if (!matches.length) return {...base, status: 'phrase-not-in-script'};
    if (matches.length > 1 && cue.occurrence === undefined) return {...base, status: 'ambiguous-script-occurrence'};
    const start = matches[(cue.occurrence ?? 1) - 1];
    if (start === undefined) return {...base, status: 'occurrence-out-of-range'};
    const located = {...base, occurrence: cue.occurrence ?? 1, scriptCharacterRange: [start, start + phrase.length]};
    if (!evidence.length) return {...located, status: 'word-timing-unavailable'};
    const observedMatches = occurrences(evidence, phrase);
    if ((observedMatches.length > 1 || matches.length > 1) && observedMatches.length !== matches.length) {
      return {...located, status: 'ambiguous-transcript-occurrence', transcriptOccurrences: observedMatches.length};
    }
    const paired = mapping.slice(start, start + phrase.length).filter(index => index !== null);
    if (!paired.length) return {...located, status: 'unmatched', matchedCharacters: 0, totalCharacters: phrase.length};
    const first = paired[0];
    const last = paired.at(-1);
    const firstWord = owners[first];
    const lastWord = owners[last];
    const complete = paired.length === phrase.length;
    const contiguous = last - first + 1 === phrase.length;
    const fullWordBoundaries = first === wordRanges[firstWord][0] && last + 1 === wordRanges[lastWord][1];
    const result = {
      ...located,
      status: complete && contiguous ? 'located' : 'partial',
      matchedCharacters: paired.length,
      totalCharacters: phrase.length,
      interveningRecognizedCharacters: last - first + 1 - paired.length,
      evidenceWordRange: [firstWord, lastWord + 1],
      evidenceText: words.slice(firstWord, lastWord + 1).map(word => word.word).join(' '),
      precision: fullWordBoundaries ? 'word-boundaries' : 'containing-word-window',
    };
    // These are recognizer word windows, never forced acoustic alignment or proof
    // that an omitted authored phrase was spoken. Partial matches expose evidence only.
    const window = {startMs: words[firstWord].start * 1000,
      endMs: Math.max(...words.slice(firstWord, lastWord + 1).map(word => word.end)) * 1000};
    return result.status === 'located' ? {...result, ...window} : {...result, observedWindow: window};
  });
  return {
    schemaVersion: 'redbox.semantic_cues.v1',
    audioRef: input.audioRef,
    timeDomain: 'source',
    sourceIdentity: 'caller-supplied; verify against the transcription receipt',
    scriptSha256: createHash('sha256').update(input.script).digest('hex'),
    cues,
    note: 'No audio is read and no timing is invented. Returned times are recognizer word windows for this transcript, not edited timeline positions. A containing-word-window cannot locate a subword precisely. Review ambiguity/partial evidence before authoring an event; content quality and edit decisions remain with the model.',
  };
}

async function withinWorkspace(raw, root, mustExist) {
  if (typeof raw !== 'string' || !raw || raw.includes('\0') || raw.split(/[\\/]/).includes('..')) {
    throw new Error('INVALID_WORKSPACE_PATH');
  }
  const candidate = path.resolve(root, raw);
  const parent = await fs.realpath(mustExist ? candidate : path.dirname(candidate));
  const resolved = mustExist ? parent : path.join(parent, path.basename(candidate));
  const relative = path.relative(root, resolved);
  if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    throw new Error('WORKSPACE_PATH_ESCAPE');
  }
  return resolved;
}

async function readJson(file) {
  const handle = await fs.open(file, 'r');
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.size > MAX_BYTES) throw new Error('INPUT_TOO_LARGE_OR_NOT_FILE');
    const bytes = Buffer.alloc(MAX_BYTES + 1);
    let bytesRead = 0;
    while (bytesRead < bytes.length) {
      const chunk = await handle.read(bytes, bytesRead, bytes.length - bytesRead, bytesRead);
      if (!chunk.bytesRead) break;
      bytesRead += chunk.bytesRead;
    }
    if (bytesRead > MAX_BYTES) throw new Error('INPUT_TOO_LARGE');
    const body = bytes.subarray(0, bytesRead);
    return {value: JSON.parse(body.toString('utf8')), hash: createHash('sha256').update(body).digest('hex')};
  } finally {
    await handle.close();
  }
}

async function main() {
  if (process.argv.length !== 4) throw new Error('Usage: locate-cues.mjs <input.json> <new-output.json>');
  const root = await fs.realpath(process.cwd());
  const inputPath = await withinWorkspace(process.argv[2], root, true);
  const outputPath = await withinWorkspace(process.argv[3], root, false);
  const input = await readJson(inputPath);
  const transcriptPath = await withinWorkspace(input.value.transcriptPath, root, true);
  const transcript = await readJson(transcriptPath);
  const result = {...locateCues(input.value, transcript.value),
    inputSha256: input.hash, transcriptSha256: transcript.hash};
  const bytes = `${JSON.stringify(result, null, 2)}\n`;
  const temporary = path.join(path.dirname(outputPath), `.cues-${randomUUID()}.tmp`);
  try {
    await fs.writeFile(temporary, bytes, {flag: 'wx'});
    if (await fs.readFile(temporary, 'utf8') !== bytes) throw new Error('OUTPUT_READBACK_MISMATCH');
    // Link publishes a complete file atomically and cannot overwrite an existing target.
    await fs.link(temporary, outputPath);
  } finally { await fs.rm(temporary, {force: true}); }
  if (await fs.readFile(outputPath, 'utf8') !== bytes) throw new Error('OUTPUT_READBACK_MISMATCH');
  console.log(JSON.stringify({outputPath, cues: result.cues.length,
    located: result.cues.filter(cue => cue.status === 'located').length,
    unresolved: result.cues.filter(cue => cue.status !== 'located').map(cue => ({id: cue.id, status: cue.status}))}));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
