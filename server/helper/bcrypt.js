const bcrypt = require("bcryptjs");
const salt = bcrypt.genSaltSync(8);

function hashPassword(input) {
  return bcrypt.hashSync(input, salt);
}

function comparePassword(input, data) {
  const check = HashSamar(input);
  return bcrypt.compareSync(check, data);
}

module.exports = { hashPassword, comparePassword };
