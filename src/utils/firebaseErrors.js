const ERROR_MAP = {
  // Email / password
  'auth/email-already-in-use':                    'An account with this email already exists. Try signing in.',
  'auth/invalid-email':                           'Please enter a valid email address.',
  'auth/weak-password':                           'Password must be at least 6 characters.',
  'auth/wrong-password':                          'Incorrect password. Please try again.',
  'auth/user-not-found':                          'No account found with this email. Try signing up.',
  'auth/invalid-credential':                      'Invalid email or password. Please try again.',
  'auth/too-many-requests':                       'Too many attempts. Wait a moment and try again.',
  'auth/user-disabled':                           'This account has been disabled. Contact support.',

  // OAuth popups
  'auth/popup-closed-by-user':                    'Sign-in window was closed. Please try again.',
  'auth/popup-blocked':                           'Your browser blocked the sign-in window. Allow pop-ups and retry.',
  'auth/cancelled-popup-request':                 'Sign-in was cancelled.',
  'auth/account-exists-with-different-credential':'An account with this email already exists using a different sign-in method.',

  // Network
  'auth/network-request-failed':                  'Network error. Check your connection and try again.',
}

export function mapFirebaseError(code) {
  return ERROR_MAP[code] ?? 'Something went wrong. Please try again.'
}
