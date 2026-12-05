export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;
 
// A pharmacy with this many units or fewer is flagged as running low.
export const LOW_STOCK_THRESHOLD = 5;
 
// 1 means identical, 0 means nothing in common. 0.7 forgives one or two typing mistakes.
export const FUZZY_MIN_SIMILARITY = 0.7;
export const MAX_FUZZY_RESULTS = 10;
 
// MVP: no admin screen can verify pharmacies yet, so unverified pharmacies must still appear.
// This will change to true once Person 3 adds the admin verification.
export const VERIFIED_ONLY = false;
 
export const MATCH_TYPE = Object.freeze({
  DIRECT: 'direct',
  FUZZY: 'fuzzy',
  NONE: 'none',
});
