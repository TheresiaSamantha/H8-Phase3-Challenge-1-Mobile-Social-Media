const bcrypt = require("bcryptjs");
const salt = bcrypt.genSaltSync(Number(process.env.SALT_ROUNDS) || 10);

function hashPassword(input) {
  return bcrypt.hashSync(input, salt);
}

function comparePassword(input, data) {
  return bcrypt.compareSync(input, data);
}

module.exports = { hashPassword, comparePassword };
