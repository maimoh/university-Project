import bcrypt from "bcryptjs";


// Generate Hash
export const generateHash = async ({
  plainText = "",
  saltRounds = Number(process.env.SALT) || 12
} = {}) => {

  return await bcrypt.hash(
    plainText,
    Number(saltRounds)
  );
};


// Compare Hash
export const compareHash = async ({
  plainText = "",
  hashPassword = ""
} = {}) => {

  return await bcrypt.compare(
    plainText,
    hashPassword
  );
};