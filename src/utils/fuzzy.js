import { FUZZY_MIN_SIMILARITY, MAX_FUZZY_RESULTS } from './search.constants.js';
 
/** Lower case, trimmed, single spaces. "  Para  CETAMOL " becomes "para cetamol". */
export const normalize = (value) => String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
 
/** Escapes characters that mean something in a regular expression, so user input is matched literally. */
export const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
 
/**
 * Levenshtein distance: the smallest number of single-letter changes
 * (insert, delete or replace) needed to turn one word into the other.
 * "paracetmol" to "paracetamol" is 1, because one letter is missing.
 */
export const levenshtein = (a, b) => {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
 
  // Only two rows are needed at a time, which keeps memory small.
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
 
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return previous[b.length];
};

/** A score from 0 to 1. 1 means the two texts are identical. */
export const similarity = (a, b) => {
  const first = normalize(a);
  const second = normalize(b);
  const longest = Math.max(first.length, second.length);
  if (longest === 0) return 1;
  return 1 - levenshtein(first, second) / longest;
};
 
/**
 * Finds the medication names that are close to the text, even when it is spelled wrongly.
 * Each name is compared as a whole and word by word, so "paracetmol" still matches "Paracetamol 500mg".
 * Returns [{ name, score }] with the closest match first.
 */
export const findSimilar = (query, names, { minSimilarity = FUZZY_MIN_SIMILARITY, max = MAX_FUZZY_RESULTS } = {}) =>
  [...new Set(names.filter(Boolean))]
    .map((name) => {
      const normalized = normalize(name);
      const candidates = [normalized, ...normalized.split(' ')];
      return { name, score: Math.max(...candidates.map((candidate) => similarity(query, candidate))) };
    })
    .filter((match) => match.score >= minSimilarity)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, max);
