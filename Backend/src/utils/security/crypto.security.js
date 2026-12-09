import CryptoJS from "crypto-js";

// Get Encryption Key
const getSecretKey = () => {

  const SECRET_KEY = process.env.ENCRYPTION_KEY;

  if (!SECRET_KEY) {
    throw new Error("ENCRYPTION_KEY is missing from environment variables");
  }

  return SECRET_KEY;
};


// AES Encrypt
export const aesEncrypt = (plainText = "") => {

  if (!plainText) {
    return "";
  }

  return CryptoJS.AES
    .encrypt(String(plainText), getSecretKey())
    .toString();
};


// AES Decrypt
export const aesDecrypt = (ciphertext = "") => {

  if (!ciphertext) {
    return "";
  }

  const bytes = CryptoJS.AES.decrypt(
    ciphertext,
    getSecretKey()
  );

  return bytes.toString(CryptoJS.enc.Utf8);
};