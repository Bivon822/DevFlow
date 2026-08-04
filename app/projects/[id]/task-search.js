function buildTaskSearchWhere(query) {
  const normalized = query?.trim();

  if (!normalized) {
    return {};
  }

  const terms = normalized.split(/\s{2,}/).filter(Boolean);

  if (terms.length === 0) {
    return {};
  }

  if (terms.length === 1) {
    return {
      OR: [
        { title: { contains: normalized, mode: 'insensitive' } },
        { description: { contains: normalized, mode: 'insensitive' } },
      ],
    };
  }

  const clauses = terms.flatMap((term) => [
    { title: { contains: term, mode: 'insensitive' } },
    { description: { contains: term, mode: 'insensitive' } },
  ]);

  return { OR: clauses };
}

module.exports = { buildTaskSearchWhere };
