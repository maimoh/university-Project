export const asyncHandler = (fn) => {
  return async (req, res, next) => {
    await fn(req, res, next).catch((error) => {
      return res.status(500).json({
        error_message: error.message,
        error,
        stack: error.stack,
      });
    });
  };
}; 
export const succsesfulResopnse = (message="Done", data={}, res, status=201) =>{
    return res.status(status).json({
    message: "message",
    data: data,
  });
}





export const globalErrorHandeling = (error, req, res, next) =>
  res.status(error.cause||409).json({ message: error.message, stack: error.stack });
