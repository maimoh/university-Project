const EGYPTIAN_MOBILE_PATTERN = /^01[0125]\d{8}$/;

export default function isValidPhoneNumber(phone) {
  return typeof phone === "string" &&
    EGYPTIAN_MOBILE_PATTERN.test(phone.trim());
}
