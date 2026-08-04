const test = require('node:test');
const assert = require('node:assert/strict');
const { buildTaskSearchWhere } = require('../app/projects/[id]/task-search.js');

test('buildTaskSearchWhere searches both title and description case-insensitively', () => {
  const where = buildTaskSearchWhere('Review Docs');

  assert.deepEqual(where, {
    OR: [
      { title: { contains: 'Review Docs', mode: 'insensitive' } },
      { description: { contains: 'Review Docs', mode: 'insensitive' } },
    ],
  });
});

test('buildTaskSearchWhere splits repeated-whitespace terms for broader matching', () => {
  const where = buildTaskSearchWhere('Review  Docs');

  assert.deepEqual(where, {
    OR: [
      { title: { contains: 'Review', mode: 'insensitive' } },
      { description: { contains: 'Review', mode: 'insensitive' } },
      { title: { contains: 'Docs', mode: 'insensitive' } },
      { description: { contains: 'Docs', mode: 'insensitive' } },
    ],
  });
});
