const crypto = require("crypto");

const hashIp = (ip) => {
  return crypto.createHash("sha256").update(ip).digest("hex");
};

module.exports = hashIp;
