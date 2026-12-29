import fs from 'fs';
import path from 'path';
import { GRAMMAR_CURRICULUM } from '../src/data/grammarData';
import { VOCABULARY_LIBRARY } from '../src/data/vocabularyData';
import {
  CONVERSATION_SCENARIOS,
  LISTENING_TRACKS,
  PRONUNCIATION_SOUNDS,
} from '../src/data/skillsData';
import { BILINGUAL_STORIES } from '../src/data/storiesData';

const set = new Set<string>();
const add = (t?: string) => {
  const clean = (t ?? '').trim();
  if (clean.length > 0) set.add(clean);
};

// Vocabulary words + primary examples
for (const v of VOCABULARY_LIBRARY) {
  add(v.target_phrase_en);
  add(v.example_en);
}

// Grammar positive / negative / question examples
for (const g of GRAMMAR_CURRICULUM) {
  add(g.positiveExample.en);
  add(g.negativeExample.en);
  add(g.questionExample.en);
}

// Conversation dialogue turns
for (const c of CONVERSATION_SCENARIOS) {
  for (const turn of c.dialogue) add(turn.en);
}

// Listening tracks (combined dialogue for AudioPlaybackBar)
for (const t of LISTENING_TRACKS) {
  add(t.lines.map((l) => `${l.speaker}: ${l.en}`).join('. '));
}

// Stories (combined narrative text)
for (const s of BILINGUAL_STORIES) {
  add(s.segments.map((p) => p.en).join(' '));
}

// Pronunciation Lab example buttons (exact cleaned strings played by PronunciationLabView)
for (const p of PRONUNCIATION_SOUNDS) {
  for (const ex of p.examples) {
    const clean = ex.replace(/\(.*?\)/g, '').replace(/\//g, ', ').replace(/ˈ/g, '');
    add(clean);
  }
}

const outPath = path.resolve(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), 'scripts/spoken-texts.json');
const items = Array.from(set);
fs.writeFileSync(outPath, JSON.stringify(items, null, 2) + '\n');
console.log(`COLLECTED_UNIQUE_ITEMS=${items.length}`);
