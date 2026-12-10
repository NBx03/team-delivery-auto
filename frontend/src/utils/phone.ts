export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('7') || digits.startsWith('8')) {
    return digits.length >= 11
  }
  return digits.length >= 10
}

export function phoneToHref(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 11 && digits.startsWith('8')) {
    return `tel:+7${digits.slice(1)}`
  }
  if (digits.length >= 10) {
    return `tel:+${digits}`
  }
  return 'tel:'
}
