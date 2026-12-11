/** wrap async route handlers so rejections reach the error middleware */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Legacy-compatible response helpers. The old API answers HTTP 200 with
 * { status: "SUCCESS" | "FAILED", message, ...payload } for most cases;
 * keeping that contract exactly so the existing frontend keeps working.
 */
export const ok = (res, message, payload = {}) =>
  res.status(200).json({ status: "SUCCESS", message, ...payload });

export const fail = (res, message, httpStatus = 200, payload = {}) =>
  res.status(httpStatus).json({ status: "FAILED", message, ...payload });
