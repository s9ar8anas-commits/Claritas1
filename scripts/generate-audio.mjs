import { execFileSync } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT_DIR = path.join(ROOT, 'public/audio');
const MANIFEST_PATH = path.join(ROOT, 'src/data/audioManifest.ts');
const TEXTS_PATH = path.join(ROOT, 'scripts/spoken-texts.json');
const PROVIDER = process.env.TTS_PROVIDER || 'gtts';

fs.mkdirSync(OUT_DIR, { recursive: true });

// Step 1: Collect unique spoken texts directly from curriculum modules
execFileSync(
  path.join(ROOT, 'node_modules/.bin/tsx'),
  [path.join(ROOT, 'scripts/collect-spoken-texts.ts')],
  { cwd: ROOT, stdio: 'inherit', env: { ...process.env } },
);

const items = JSON.parse(fs.readFileSync(TEXTS_PATH, 'utf8'));
const hashFor = (text) =>
  crypto.createHash('sha256').update(text.trim()).digest('hex').slice(0, 12);

// Split long passages (e.g. stories / listening tracks) into <=170-char sentence chunks
function chunkText(text, maxLen = 170) {
  const clean = text.trim();
  if (clean.length <= maxLen) return [clean];
  const parts = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [clean];
  const chunks = [];
  let current = '';
  for (const raw of parts) {
    const piece = raw.trim();
    if (!piece) continue;
    if ((current + ' ' + piece).trim().length <= maxLen) {
      current = (current + ' ' + piece).trim();
    } else {
      if (current) chunks.push(current);
      if (piece.length <= maxLen) {
        current = piece;
      } else {
        // Split very long sentences by words
        let sub = '';
        for (const word of piece.split(/\s+/)) {
          if ((sub + ' ' + word).trim().length <= maxLen) {
            sub = (sub + ' ' + word).trim();
          } else {
            if (sub) chunks.push(sub);
            sub = word;
          }
        }
        current = sub;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function fetchGoogleTtsChunk(chunk) {
  const url =
    'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=' +
    encodeURIComponent(chunk);
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 256) {
    throw new Error(`Clip too small (${buf.length} bytes)`);
  }
  return buf;
}

const missing = items.filter((text) => {
  const file = path.join(OUT_DIR, `clip_${hashFor(text)}.mp3`);
  return !fs.existsSync(file) || fs.statSync(file).size < 256;
});

console.log(`PROVIDER=${PROVIDER} TOTAL_ITEMS=${items.length} MISSING=${missing.length}`);

if (missing.length > 0) {
  let completed = 0;
  let failed = 0;
  const concurrency = Number(process.env.TTS_CONCURRENCY || 8);

  async function synthesizeOne(text) {
    const hash = hashFor(text);
    const mp3Path = path.join(OUT_DIR, `clip_${hash}.mp3`);
    const rawTmp = `/tmp/claritas_raw_${hash}.mp3`;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        if (PROVIDER === 'gemini') {
          const { GoogleGenAI } = await import('@google/genai');
          const audioAi = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY,
            apiVersion: 'v1beta',
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
          });
          const interaction = await audioAi.interactions.create({
            model: 'gemini-3.8-flash-lite-tts',
            input: [{ type: 'text', text }],
            response_format: { type: 'audio' },
            generation_config: { speech_config: [{ language: 'en-US', voice: 'Kore' }] },
            store: false,
          });
          const wavTmp = `/tmp/claritas_${hash}.wav`;
          fs.writeFileSync(wavTmp, Buffer.from(interaction.output_audio.data, 'base64'));
          execFileSync('ffmpeg', ['-y', '-i', wavTmp, '-codec:a', 'libmp3lame', '-b:a', '32k', '-ar', '24000', '-ac', '1', mp3Path, '-loglevel', 'error']);
          fs.rmSync(wavTmp, { force: true });
        } else {
          const chunks = chunkText(text);
          const bufs = [];
          for (const ch of chunks) {
            bufs.push(await fetchGoogleTtsChunk(ch));
          }
          fs.writeFileSync(rawTmp, Buffer.concat(bufs));
          execFileSync('ffmpeg', ['-y', '-i', rawTmp, '-codec:a', 'libmp3lame', '-b:a', '32k', '-ar', '24000', '-ac', '1', mp3Path, '-loglevel', 'error']);
          fs.rmSync(rawTmp, { force: true });
        }
        completed += 1;
        if (completed % 40 === 0 || completed === missing.length) {
          console.log(`PROGRESS ${completed}/${missing.length}`);
        }
        return;
      } catch (err) {
        fs.rmSync(rawTmp, { force: true });
        if (attempt === 3) {
          failed += 1;
          console.error(`FAILED [${hash}] ${text.slice(0, 40)}: ${err.message}`);
        } else {
          await new Promise((r) => setTimeout(r, 500 * attempt));
        }
      }
    }
  }

  let idx = 0;
  async function worker() {
    while (idx < missing.length) {
      const current = missing[idx++];
      await synthesizeOne(current);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  console.log(`GENERATED_OK=${completed} FAILED=${failed}`);
  if (failed > 0) process.exit(1);
}

// Step 2: Emit deterministic offline manifest mapping exact spoken text -> local /audio/*.mp3
const lines = [
  '// Auto-generated by scripts/generate-audio.mjs — do not edit by hand.',
  '// Maps normalized English text to bundled offline MP3 assets under /audio/.',
  'export const AUDIO_MANIFEST: Record<string, string> = {',
];

let count = 0;
for (const text of items) {
  const hash = hashFor(text);
  const file = path.join(OUT_DIR, `clip_${hash}.mp3`);
  if (fs.existsSync(file) && fs.statSync(file).size >= 256) {
    lines.push(`  ${JSON.stringify(text.trim())}: '/audio/clip_${hash}.mp3',`);
    count += 1;
  }
}
lines.push('};');
lines.push('');
fs.writeFileSync(MANIFEST_PATH, lines.join('\n'));
console.log(`MANIFEST_WRITTEN=${MANIFEST_PATH} ENTRIES=${count}`);
