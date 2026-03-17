const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

export function normalizeLocalizedDigits(value: string): string {
  let output = value

  for (let i = 0; i < 10; i += 1) {
    output = output.replaceAll(PERSIAN_DIGITS.charAt(i), String(i))
    output = output.replaceAll(ARABIC_DIGITS.charAt(i), String(i))
  }

  return output
}

export function normalizeLocalizedDigitsAndTrim(value: string): string {
  return normalizeLocalizedDigits(value).trim()
}
