function buildTaskSearchWhere(query) {
  const normalized = query?.trim();

  if (!normalized) {
    return {};
  }

  return {
    OR: [
      { title: { contains: normalized, mode: 'insensitive' } },
      { description: { contains: normalized, mode: 'insensitive' } },
    ],
  };
}

module.exports = { buildTaskSearchWhere };
