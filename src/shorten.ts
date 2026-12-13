import decode from './decode'
import expand, { clipLatitude, normalizeLongitude } from './expand'
import { Coordinates, parseNum } from './utils'

const isValid = (subject: unknown) => typeof subject === 'string'

// Distance in degrees from the reference to the center of the code, on the axis where it is largest
const getRange = (code: string, ref: Coordinates) => {
  const center = decode(code)
  if (!center) return Infinity
  return Math.max(
    Math.abs(center.latitude - clipLatitude(parseNum(ref.latitude))),
    Math.abs(center.longitude - normalizeLongitude(parseNum(ref.longitude))),
  )
}

// As in the reference implementation, digits are only removed when the reference is closer to the
// code center than 0.3 times the size of the cell they encode. This leaves a margin, so the short
// code also expands to the full code from places near the reference
const shortenReducer =
  (fullCode: string, ref: Coordinates, range: number) => (code: string, prefixLength: number) => {
    const shortCode = fullCode.slice(prefixLength)
    const resolution = Math.pow(20, 2 - prefixLength / 2)
    return range < resolution * 0.3 && expand(shortCode, ref) === fullCode ? shortCode : code
  }

const shorten = (code: string, ref: Coordinates) => {
  // expand returns full codes as they are, and null for an invalid code or reference
  if (!isValid(code) || expand(code, ref) !== code) return null
  return [2, 4, 6, 8].reduce(shortenReducer(code, ref, getRange(code, ref)), code)
}

export default shorten
