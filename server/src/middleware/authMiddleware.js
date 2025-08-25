// Simple auth middleware for testing
export const authenticate = (req, res, next) => {
  // Check for user ID in header (for guest users)
  const userId = req.headers['x-user-id'];
  
  if (userId) {
    // Use the user ID from header
    req.user = { id: userId };
  } else {
    // In a real app, this would validate JWT tokens
    // For testing, we'll just add a mock user
    req.user = { id: 'test-user' };
  }
  
  next();
};
