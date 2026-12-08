import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { escapeRegex, findSimilar, levenshtein, normalize, similarity } from '../src/utils/fuzzy.js';
import { buildPagination } from '../src/utils/pagination.js';
 
const names = ['Paracetamol', 'Paracetamol 500mg', 'Amoxicillin', 'Cetirizine', 'Ibuprofen'];
 
describe('normalize', () => {
  it('lower-cases, trims and collapses spaces', () => {
    assert.equal(normalize('  Para   CETAMOL '), 'para cetamol');
  });
});
 
describe('escapeRegex', () => {
  it('makes special characters harmless', () => {
    assert.equal(new RegExp(escapeRegex('a.b(c)')).test('a.b(c)'), true);
    assert.equal(new RegExp(escapeRegex('a.b')).test('axb'), false);
  });
});
 
describe('levenshtein', () => {
  it('is 0 for identical words', () => {
    assert.equal(levenshtein('paracetamol', 'paracetamol'), 0);
  });
 
  it('counts a missing letter as 1', () => {
    assert.equal(levenshtein('paracetmol', 'paracetamol'), 1);
  });
 
  it('counts a wrong letter as 1', () => {
    assert.equal(levenshtein('amoxicilin', 'amoxicillin'), 1);
  });
});
 
describe('similarity', () => {
  it('is 1 for the same text, whatever the case', () => {
    assert.equal(similarity('Ibuprofen', 'ibuprofen'), 1);
  });
 
  it('is high for a small spelling mistake and low for a different word', () => {
    assert.ok(similarity('paracetmol', 'paracetamol') > 0.9);
    assert.ok(similarity('paracetamol', 'ibuprofen') < 0.4);
  });
});
 
describe('findSimilar', () => {
  it('finds Paracetamol from a misspelling', () => {
    assert.equal(findSimilar('paracetmol', names)[0].name.startsWith('Paracetamol'), true);
  });
 
  it('finds Amoxicillin from a misspelling', () => {
    assert.equal(findSimilar('amoxicilin', names)[0].name, 'Amoxicillin');
  });
 
  it('finds Cetirizine from a misspelling', () => {
    assert.equal(findSimilar('cetrizine', names)[0].name, 'Cetirizine');
  });
 
  it('matches a word inside a longer name', () => {
    assert.ok(findSimilar('paracetmol', ['Paracetamol 500mg']).length === 1);
  });
 
  it('returns nothing for text that looks like no medicine', () => {
    assert.deepEqual(findSimilar('zzzzzzzz', names), []);
  });
 
  it('does not repeat the same name', () => {
    assert.equal(findSimilar('ibuprofen', ['Ibuprofen', 'Ibuprofen']).length, 1);
  });
});
 
describe('buildPagination', () => {
  it('describes the middle page', () => {
    assert.deepEqual(buildPagination(45, 2, 10), {
      page: 2,
      limit: 10,
      totalPages: 5,
      hasNextPage: true,
      hasPreviousPage: true,
    });
  });
 
  it('reports one page when there are no results', () => {
    const result = buildPagination(0, 1, 10);
    assert.equal(result.totalPages, 1);
    assert.equal(result.hasNextPage, false);
  });
});
