const { REGEX } = require("../config/constants");

/**
 * Validate email
 */
const isValidEmail = (email) => {
  return REGEX.EMAIL.test(email);
};

/**
 * Validate phone number
 */
const isValidPhone = (phone) => {
  return REGEX.PHONE.test(phone);
};

/**
 * Validate username
 */
const isValidUsername = (username) => {
  return REGEX.USERNAME.test(username);
};

/**
 * Validate password strength
 */
const isStrongPassword = (password) => {
  return REGEX.PASSWORD.test(password);
};

/**
 * Validate UUID
 */
const isValidUUID = (uuid) => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

/**
 * Validate coordinates
 */
const isValidCoordinates = (latitude, longitude) => {
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);

  return (
    !isNaN(lat) &&
    !isNaN(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
};

/**
 * Validate date
 */
const isValidDate = (date) => {
  const d = new Date(date);
  return d instanceof Date && !isNaN(d);
};

/**
 * Sanitize input
 */
const sanitizeInput = (input) => {
  if (typeof input !== "string") return input;

  return input
    .trim()
    .replace(/[<>]/g, "") // Remove < and >
    .replace(/javascript:/gi, "") // Remove javascript: protocol
    .replace(/on\w+=/gi, ""); // Remove event handlers
};

/**
 * Validate file type
 */
const isValidImageType = (mimetype) => {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
  return allowedTypes.includes(mimetype);
};

/**
 * Validate file size
 */
const isValidFileSize = (size, maxSize = 5 * 1024 * 1024) => {
  return size <= maxSize;
};

module.exports = {
  isValidEmail,
  isValidPhone,
  isValidUsername,
  isStrongPassword,
  isValidUUID,
  isValidCoordinates,
  isValidDate,
  sanitizeInput,
  isValidImageType,
  isValidFileSize,
};
