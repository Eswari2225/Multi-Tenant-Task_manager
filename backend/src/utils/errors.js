export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

export const handleError = (error, res) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  // Handle Prisma errors
  if (error.code === 'P2003') {
    console.error('Foreign key constraint error:', error);
    return res.status(400).json({
      success: false,
      message: 'Invalid reference: The referenced record does not exist',
      details: error.meta?.field_name,
    });
  }

  console.error('Unhandled error:', error);
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};
