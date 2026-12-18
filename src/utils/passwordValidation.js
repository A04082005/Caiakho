const SPECIAL_CHARACTER = /[\p{P}\p{S}]/u

export function getPasswordRequirementError(password) {
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.'
  }

  if (!/\d/.test(password)) {
    return 'Password must include at least one number.'
  }

  if (!SPECIAL_CHARACTER.test(password)) {
    return 'Password must include at least one special character.'
  }

  return ''
}
