/**
 * Pagination middleware - parses query params and attaches paginationOptions to req
 * Usage: add ?page=1&limit=20&sort=-createdAt
 */
const paginate = (req, res, next) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  // Sort: field prefix with - means descending
  let sort = {};
  if (req.query.sort) {
    const sortFields = req.query.sort.split(',');
    sortFields.forEach((field) => {
      if (field.startsWith('-')) {
        sort[field.substring(1)] = -1;
      } else {
        sort[field] = 1;
      }
    });
  } else {
    sort = { createdAt: -1 };
  }

  // Fields selection
  let select = null;
  if (req.query.fields) {
    select = req.query.fields.split(',').join(' ');
  }

  req.pagination = { page, limit, skip, sort, select };
  next();
};

/**
 * Build pagination metadata from total count
 */
const buildPaginationMeta = (total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

module.exports = { paginate, buildPaginationMeta };
