// Middleware to check if user is authenticated
exports.requireAuth = (req, res, next) => {
  if (req.session && req.session.userId) {
    next();
  } else {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }
};
