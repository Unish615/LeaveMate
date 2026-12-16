export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
export const isStrongEnoughPassword = (value) => value.length >= 8 && /\d/.test(value)
