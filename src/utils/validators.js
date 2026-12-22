const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateLogin({ email, password }) {
  const errors = {}

  if (!email.trim()) {
    errors.email = 'Email is required.'
  } else if (!emailPattern.test(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!password) {
    errors.password = 'Password is required.'
  }

  return errors
}

export function validateSignup({ name, email, password, confirmPassword }) {
  const errors = validateLogin({ email, password })

  if (name.trim().length < 2) {
    errors.name = 'Enter your full name.'
  }

  if (password && password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}
// Demo checkout only: checks the card details look valid. No payment is taken.
export function validateCard({ name, number, expiry, cvc }) {
  const errors = {}
  const digits = number.replace(/\s/g, '')

  if (name.trim().length < 2) {
    errors.name = 'Enter the name on the card.'
  }

  if (!/^\d{16}$/.test(digits)) {
    errors.number = 'Card number must be 16 digits.'
  }

  const match = expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/)
  if (!match) {
    errors.expiry = 'Use the format MM/YY.'
  } else {
    const month = Number(match[1])
    const year = 2000 + Number(match[2])
    const now = new Date()
    if (month < 1 || month > 12) {
      errors.expiry = 'Month must be between 01 and 12.'
    } else if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
      errors.expiry = 'This card has expired.'
    }
  }

  if (!/^\d{3,4}$/.test(cvc)) {
    errors.cvc = 'CVC must be 3 or 4 digits.'
  }

  return errors
}

export function validateProfile({ name, email }) {
  const errors = {}
  if (name.trim().length < 2) errors.name = 'Enter your full name.'
  if (!email.trim()) errors.email = 'Email is required.'
  else if (!emailPattern.test(email)) errors.email = 'Enter a valid email address.'
  return errors
}

export function validatePasswordChange({ current, next, confirm }) {
  const errors = {}
  if (!current) errors.current = 'Enter your current password.'
  if (next.length < 8) errors.next = 'New password must be at least 8 characters.'
  else if (next === current) errors.next = 'New password must be different from the current one.'
  if (confirm !== next) errors.confirm = 'Passwords do not match.'
  return errors
}
