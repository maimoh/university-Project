const allowedDomains = [
  "std.sci.cu.edu.eg",
  "cu.edu.eg",
  "eng.cu.edu.eg",
  "alexu.edu.eg",
  "mans.edu.eg"
];

const isUniversityEmail = (email) => {

  if (!email || typeof email !== "string") {
    return false;
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Check Email Format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(normalizedEmail)) {
    return false;
  }

  // Extract Domain
  const domain = normalizedEmail.split("@")[1];

  // Check Allowed University Domains
  return allowedDomains.includes(domain);
};

export default isUniversityEmail;