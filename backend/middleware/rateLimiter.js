const rateLimit = require("express-rate-limit");

exports.voteLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 mins
  max: 5,
  message: "Too many vote attempts. Please try later."
});

exports.createLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many polls created. Try later."
});
