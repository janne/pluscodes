import {
  isValidCoordinates,
  isValidCode,
  isFullCode,
  isValidShortCode,
  digitToValue,
  valueToDigit,
  parseNum,
} from './utils'

describe('isValidCoordinates', () => {
  it('should return null if the input is undefined', () => {
    expect(isValidCoordinates(undefined as any)).toBe(false)
  })

  it('should return false if the input is not an object', () => {
    expect(isValidCoordinates('foo' as any)).toBe(false)
  })

  it("should return false if the input doesn't contain longitude and latitude", () => {
    expect(isValidCoordinates({} as any)).toBe(false)
    expect(isValidCoordinates({ longitude: '' } as any)).toBe(false)
    expect(isValidCoordinates({ latitude: '' } as any)).toBe(false)
  })

  it('should return false if latitude or longitude is not a finite number', () => {
    expect(isValidCoordinates({ latitude: 'abc', longitude: 1 })).toBe(false)
    expect(isValidCoordinates({ latitude: 1, longitude: NaN })).toBe(false)
    expect(isValidCoordinates({ latitude: Infinity, longitude: 1 })).toBe(false)
  })

  it('should return true for valid coordinates', () => {
    const latitude = 59.332438
    const longitude = 18.118813
    expect(isValidCoordinates({ latitude, longitude })).toBe(true)
  })
})

describe('isValidCode', () => {
  it('returns null for non-string input', () => {
    expect(isValidCode(undefined)).toBe(false)
    expect(isValidCode(42 as any)).toBe(false)
    expect(isValidCode({} as any)).toBe(false)
  })

  it('returns null for invalid length', () => {
    expect(isValidCode('')).toBe(false)
    expect(isValidCode('23')).toBe(false)
    expect(isValidCode('9FFW84J9+X')).toBe(false)
    expect(isValidCode('23456789CFGH')).toBe(false) // 12
    expect(isValidCode('9FFW84J9+XG234567')).toBe(false)
  })

  it('returns null for invalid digits', () => {
    expect(isValidCode('1AB')).toBe(false)
    expect(isValidCode('9FFW84J9-XG')).toBe(false)
    expect(isValidCode('  9FFW84J9+XG  ')).toBe(false)
  })

  it('returns false for invalid padding', () => {
    // Test cases from the Open Location Code reference implementation
    expect(isValidCode('8FWC2300+G6')).toBe(false)
    expect(isValidCode('WC2300+')).toBe(false)
    expect(isValidCode('84900000+')).toBe(false)
  })

  it('returns true for valid padding', () => {
    expect(isValidCode('8FWCX400+')).toBe(true)
    expect(isValidCode('84000000+')).toBe(true)
  })

  it('isValidCodes the plus code', () => {
    expect(isValidCode('9FFW84J9+XG')).toBe(true)
    expect(isValidCode('9FFW84J9+XG2')).toBe(true)
    expect(isValidCode('9FFW84J9+XG23')).toBe(true)
    expect(isValidCode('9FFW84J9+XG234')).toBe(true)
    expect(isValidCode('9FFW84J9+XG2345')).toBe(true)
    expect(isValidCode('9FFW84J9+XG23456')).toBe(true)
  })
})

describe('isFullCode', () => {
  it('returns true for full codes', () => {
    expect(isFullCode('9FFW84J9+XG')).toBe(true)
    expect(isFullCode('8FWCX400+')).toBe(true)
    expect(isFullCode('CVXXXXXX+XX')).toBe(true)
  })

  it('returns false for short and invalid codes', () => {
    expect(isFullCode(undefined)).toBe(false)
    expect(isFullCode('2345+G6')).toBe(false)
    expect(isFullCode('8FWC2300+G6')).toBe(false)
  })

  it('returns false when the first pair is outside the valid range', () => {
    expect(isFullCode('F2222222+22')).toBe(false)
    expect(isFullCode('2W222222+22')).toBe(false)
  })
})

describe('isValidShortCode', () => {
  it('returns true for short codes', () => {
    // Test cases from the Open Location Code reference implementation
    expect(isValidShortCode('WC2345+G6')).toBe(true)
    expect(isValidShortCode('2345+G6')).toBe(true)
    expect(isValidShortCode('45+G6')).toBe(true)
    expect(isValidShortCode('+G6')).toBe(true)
    expect(isValidShortCode('84J9+')).toBe(true)
  })

  it('returns false for full and invalid codes', () => {
    expect(isValidShortCode(undefined)).toBe(false)
    expect(isValidShortCode('8FWC2345+G6')).toBe(false)
    expect(isValidShortCode('+')).toBe(false)
    expect(isValidShortCode('+G')).toBe(false)
    expect(isValidShortCode('G+')).toBe(false)
    expect(isValidShortCode('WC2345+G')).toBe(false)
    expect(isValidShortCode('WC2300+G6')).toBe(false)
    expect(isValidShortCode('WC2300+')).toBe(false)
  })
})

describe('digitToValue', () => {
  it('converts digits to values', () => {
    expect(digitToValue('2')).toEqual(0)
    expect(digitToValue('9')).toEqual(7)
    expect(digitToValue('F')).toEqual(9)
    expect(digitToValue('W')).toEqual(18)
  })
})

describe('valueToDigit', () => {
  it('converts values to digits', () => {
    expect(valueToDigit(0)).toEqual('2')
    expect(valueToDigit(7)).toEqual('9')
    expect(valueToDigit(9)).toEqual('F')
    expect(valueToDigit(18)).toEqual('W')
  })
})

describe('parseNum', () => {
  it('passes through floats', () => {
    expect(parseNum(1.5)).toBe(1.5)
  })
  it('parses strings', () => {
    expect(parseNum('3.14')).toBe(3.14)
    expect(parseNum('-3')).toBe(-3)
    expect(parseNum(' .5 ')).toBe(0.5)
    expect(parseNum('1e2')).toBe(100)
  })
  it('returns NaN for strings that are not plain numbers', () => {
    expect(parseNum('')).toBeNaN()
    expect(parseNum('abc')).toBeNaN()
    expect(parseNum('59.33abc')).toBeNaN()
    expect(parseNum('0x1F')).toBeNaN()
  })
})
