export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('7') || digits.startsWith('8')) {
    return digits.length >= 11
  }
  return digits.length >= 10
}
