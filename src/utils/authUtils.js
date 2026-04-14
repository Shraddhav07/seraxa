/**
 * Maps Firebase Auth error codes to user-friendly messages.
 * @param {string} code - The Firebase error code.
 * @returns {string} - A human-readable error message.
 */
export const mapAuthErrorToMessage = (code) => {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'This email address is already in use. Please try logging in.';
    case 'auth/invalid-email':
      return 'The email address is not valid. Please check for typos.';
    case 'auth/user-not-found':
      return 'No account found with this email address.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please try again.';
    case 'auth/weak-password':
      return 'Password is too weak. Please include at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Connection error. Please check your internet and try again.';
    case 'auth/unverified-email': // Custom code we'll use in components
      return 'Please verify your email to access Seraxa. Check your inbox!';
    default:
      return 'An unexpected error occurred. Please try again.';
  }
};

/**
 * Validates a password against strong criteria.
 * @param {string} password 
 * @returns {object} - Validation results for each criterion.
 */
export const validatePassword = (password) => {
  return {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
    isBlacklisted: ['12345678', 'password', 'seraxa2026', 'admin123'].includes(password.toLowerCase())
  };
};

/**
 * Checks if a password is valid based on all requirements.
 * @param {string} password 
 * @returns {boolean}
 */
export const isPasswordStrong = (password) => {
  const v = validatePassword(password);
  return v.length && v.uppercase && v.lowercase && v.number && v.special && !v.isBlacklisted;
};

/**
 * Basic email format validation.
 * @param {string} email 
 * @returns {boolean}
 */
export const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};
