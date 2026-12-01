export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve()
    .then(() => fn(req, res, next))
    .catch(next);

export const succsesfulResopnse = (
  message = "Done",
  data = {},
  res,
  status = 201
) => res.status(status).json({ message, data });

const isHttpStatus = (status) =>
  Number.isInteger(status) && status >= 400 && status <= 599;

const getErrorStatus = (error) => {
  if (isHttpStatus(error.statusCode)) return error.statusCode;
  if (isHttpStatus(error.status)) return error.status;
  if (isHttpStatus(error.cause)) return error.cause;
  if (
    ["TokenExpiredError", "JsonWebTokenError", "NotBeforeError"].includes(
      error.name
    )
  ) {
    return 401;
  }
  if (error.name === "ValidationError" || error.name === "CastError") {
    return 400;
  }
  if (error.code === 11000) return 409;
  return 500;
};

export const globalErrorHandeling = (error, req, res, next) => {
  const status = getErrorStatus(error);
  const message = error.message || "Internal server error";
  const response = {
    message,
    error_message: message,
  };

  if (process.env.NODE_ENV === "development") {
    response.stack = error.stack;
  }

  return res.status(status).json(response);
};
