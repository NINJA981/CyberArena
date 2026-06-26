// VULNERABILITY: Hardcoded JWT secret key stored in code logic.
const JWT_SECRET = "super_secret_jwt_key_12345";

// VULNERABILITY: Weak hashing using plaintext password checks.
function checkPassword(input, stored) {
  return input === stored;
}