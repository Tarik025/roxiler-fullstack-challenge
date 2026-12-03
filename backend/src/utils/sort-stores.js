const sortStores = (stores, sortBy, order) => {
  return stores.sort((left, right) => {
    if (sortBy === "rating") {
      if (left.rating === null && right.rating !== null) return 1;
      if (right.rating === null && left.rating !== null) return -1;
      if (left.rating !== right.rating) {
        return (left.rating - right.rating) * (order === "asc" ? 1 : -1);
      }
      return left.name.localeCompare(right.name, undefined, { sensitivity: "base" });
    }

    const comparison = String(left[sortBy]).localeCompare(String(right[sortBy]), undefined, {
      sensitivity: "base",
    });
    return comparison * (order === "asc" ? 1 : -1);
  });
};

export { sortStores };
