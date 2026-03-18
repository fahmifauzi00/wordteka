import fs from 'fs';
import path from 'path';
import type { GameSettings } from './types';

const englishWords: Map<number, string[]> = new Map();
const malayWords: Map<number, string[]> = new Map();
let loaded = false;

export function loadWordLists(): void {
  if (loaded) return;

  const enPath = path.join(process.cwd(), 'data', 'words_en.txt');
  const msPath = path.join(process.cwd(), 'data', 'words_ms.txt');

  parseWordFile(enPath, englishWords);
  parseWordFile(msPath, malayWords);
  loaded = true;

  console.log('[WordList] English words loaded:',
    Array.from(englishWords.entries()).map(([len, words]) => `${len}=${words.length}`).join(', '));
  console.log('[WordList] Malay words loaded:',
    Array.from(malayWords.entries()).map(([len, words]) => `${len}=${words.length}`).join(', '));
}

function parseWordFile(filePath: string, map: Map<number, string[]>): void {
  if (!fs.existsSync(filePath)) {
    console.warn(`[WordList] File not found: ${filePath}`);
    return;
  }
  const content = fs.readFileSync(filePath, 'utf-8');
  for (const line of content.split('\n')) {
    const word = line.trim().toUpperCase();
    if (word.length >= 4 && word.length <= 10 && /^[A-Z]+$/.test(word)) {
      const arr = map.get(word.length) || [];
      arr.push(word);
      map.set(word.length, arr);
    }
  }
}

export function getRandomWord(settings: GameSettings): { word: string; language: 'en' | 'ms' } {
  let length: number;
  if (settings.wordLengthMode === 'fixed') {
    length = settings.fixedWordLength;
  } else {
    const lengths = settings.randomWordLengths?.length > 0
      ? settings.randomWordLengths
      : [4, 5, 6, 7, 8, 9, 10];
    length = lengths[Math.floor(Math.random() * lengths.length)];
  }

  let lang: 'en' | 'ms';
  if (settings.language === 'mix') {
    lang = Math.random() < 0.5 ? 'en' : 'ms';
  } else {
    lang = settings.language === 'en' ? 'en' : 'ms';
  }

  const pool = (lang === 'en' ? englishWords : malayWords).get(length) || [];
  if (pool.length === 0) {
    // Fallback: try the other language
    const fallbackPool = (lang === 'en' ? malayWords : englishWords).get(length) || [];
    if (fallbackPool.length === 0) {
      throw new Error(`No words of length ${length} available`);
    }
    lang = lang === 'en' ? 'ms' : 'en';
    const word = fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
    return { word, language: lang };
  }

  const word = pool[Math.floor(Math.random() * pool.length)];
  return { word, language: lang };
}

export function getWordCounts(): Record<string, Record<number, number>> {
  return {
    en: Object.fromEntries(Array.from(englishWords.entries()).map(([k, v]) => [k, v.length])),
    ms: Object.fromEntries(Array.from(malayWords.entries()).map(([k, v]) => [k, v.length])),
  };
}
