export type Coordinates = {
  latitude: number | string
  longitude: number | string
}

const digits = '23456789CFGHJMPQRVWX'
const pair = `[${digits}]{2}`
// Padding is only allowed in full codes: an even number of zeros right before the separator,
// after at least 2 digits, with nothing after the separator
const padded = `(${pair}000000|(${pair}){2}0000|(${pair}){3}00)[+]`
const regexp = `^((${pair}){1,4}[+]([${digits}]{2,7})?|${padded})$`
// Short codes have 0, 2, 4 or 6 digits before the separator and no padding. With no digits
// before it, like '+2VX', they need at least 2 after it
const shortRegexp = `^((${pair}){1,3}[+]([${digits}]{2,7})?|[+][${digits}]{2,7})$`
const numberRegexp = /^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?\s*$/

export const isValidCoordinates = (subject: object): subject is Coordinates => {
  if (subject == null || typeof subject !== 'object') return false
  if (!('longitude' in subject!) || !('latitude' in subject!)) return false
  const { latitude, longitude } = subject as Coordinates
  return Number.isFinite(parseNum(latitude)) && Number.isFinite(parseNum(longitude))
}

export const normalizeCode = (code: unknown) => (typeof code === 'string' ? code.toUpperCase() : '')

export const isValidCode = (subject: unknown): subject is string =>
  typeof subject === 'string' && Boolean(subject.match(regexp))

export const isValidShortCode = (subject: unknown): subject is string =>
  typeof subject === 'string' && Boolean(subject.match(shortRegexp))

export const digitToValue = (x: string) => digits.indexOf(x)

export const valueToDigit = (x: number) => digits.charAt(x)

// Strings must be a plain decimal number, so e.g. '59.33abc' or '0x1F' give NaN
export const parseNum = (value: number | string): number =>
  typeof value === 'string' ? (numberRegexp.test(value) ? Number(value) : NaN) : value
