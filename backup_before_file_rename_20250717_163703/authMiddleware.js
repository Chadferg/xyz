// Simple auth middleware for testing
export const authenticate = (req, res, next) => {
  // In a real app, this would validate JWT tokens
  // For testing, we'll just add a mock user
  req.user = { id: 'test-user' };
  next();
};
