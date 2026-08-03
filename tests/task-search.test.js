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
