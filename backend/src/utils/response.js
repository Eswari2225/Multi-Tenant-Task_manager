export const sendResponse = (res, statusCode, message, data = null) => {
  res.status(statusCode).json({
    success: statusCode < 400,
    message,
    data,
  });
};

export const sendPaginatedResponse = (
  res,
  statusCode,
  message,
  data,
  pagination
) => {
  res.status(statusCode).json({
    success: statusCode < 400,
    message,
    data,
    pagination,
  });
};
