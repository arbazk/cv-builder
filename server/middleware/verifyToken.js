const jwt = require("jsonwebtoken");

// Reads "Authorization: Bearer <token>" and puts the signed-in user's id on the request.
module.exports = function verifyToken(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET_KEY).id;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};
