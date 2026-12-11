/** shared pagination + filter builder for complaint list endpoints */
export function paging(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(query.limit) || 10));
  return { page, limit, skip: (page - 1) * limit };
}

export function dateRange({ startDate, endDate } = {}) {
  const range = {};
  if (startDate) range.$gte = new Date(startDate);
  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    range.$lte = end;
  }
  return Object.keys(range).length ? range : null;
}

/** text search across the fields the legacy search endpoints used */
export function searchFilter(searchString) {
  if (!searchString) return null;
  const rx = { $regex: String(searchString).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  return {
    $or: [
      { complaintId: rx },
      { "personalDetail.applicantName": rx },
      { "complaintData.complaintTitle": rx },
      { "complaintData.village": rx },
      { "personalDetail.village": rx },
      { mobileNumber: rx },
    ],
  };
}

/** paginated find with legacy response contract */
export async function pagedResult(Model, filter, projection, { page, limit, skip }, sort = { createdAt: -1 }) {
  const [items, total] = await Promise.all([
    Model.find(filter, projection).sort(sort).skip(skip).limit(limit).lean(),
    Model.countDocuments(filter),
  ]);
  return { items, totalPages: Math.max(1, Math.ceil(total / limit)), total };
}
