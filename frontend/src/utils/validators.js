export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
export const isStrongEnoughPassword = (value) => value.length >= 6
