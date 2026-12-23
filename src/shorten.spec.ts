import shorten from './shorten'

const ref = { latitude: 59.329394, longitude: 18.068712 }
const code = '9FFW84J9+XG'

it('shortens mixed-case codes to uppercase', () => {
  expect(shorten('9fFw84j9+xG', ref)).toBe('84J9+XG')
})

it('returns null for non-string input', () => {
  expect(shorten(undefined as any, ref)).toEqual(null)
  expect(shorten(42 as any, ref)).toEqual(null)
  expect(shorten({} as any, ref)).toEqual(null)
})

it('returns null on invalid code', () => {
  expect(shorten('invalid', ref)).toEqual(null)
})

it('returns null for codes outside the valid latitude and longitude range', () => {
  expect(shorten('F2222222+22', ref)).toEqual(null)
  expect(shorten('2W222222+22', ref)).toEqual(null)
})

it('returns null on invalid reference', () => {
  expect(shorten(code, {} as any)).toEqual(null)
})

it('returns shortest code if reference is same as code', () => {
  expect(shorten(code, { latitude: 59.332438, longitude: 18.118813 })).toEqual('+XG')
})

it('returns the shortened code on a local reference', () => {
  expect(shorten(code, ref)).toEqual('84J9+XG')
})

it('returns the shortened code on a national reference', () => {
  expect(shorten(code, { latitude: 62.248996, longitude: 15.32562 })).toEqual('FW84J9+XG')
})

it('returns the full code on a global reference', () => {
  expect(shorten(code, { latitude: 59.329394, longitude: -162.068712 })).toEqual(code)
})

it('removes up to 8 digits when the reference is close to the code', () => {
  // Test cases from the Open Location Code reference implementation
  const ref = { latitude: 51.3701125, longitude: -1.217765625 }
  expect(shorten('9C3W9QCJ+2VX', ref)).toEqual('+2VX')
})

it('only removes digits when the reference is within 0.3 cells of the code center', () => {
  // Test cases from the Open Location Code reference implementation
  const fullCode = '9C3W9QCJ+2VX'
  expect(shorten(fullCode, { latitude: 51.3708675, longitude: -1.217765625 })).toEqual('CJ+2VX')
  expect(shorten(fullCode, { latitude: 51.3693575, longitude: -1.217765625 })).toEqual('CJ+2VX')
  expect(shorten(fullCode, { latitude: 51.3701125, longitude: -1.218520625 })).toEqual('CJ+2VX')
  expect(shorten(fullCode, { latitude: 51.3701125, longitude: -1.217010625 })).toEqual('CJ+2VX')
  expect(shorten(fullCode, { latitude: 51.3852125, longitude: -1.217765625 })).toEqual('9QCJ+2VX')
  expect(shorten(fullCode, { latitude: 51.3550125, longitude: -1.217765625 })).toEqual('9QCJ+2VX')
  expect(shorten(fullCode, { latitude: 51.3701125, longitude: -1.232865625 })).toEqual('9QCJ+2VX')
  expect(shorten(fullCode, { latitude: 51.3701125, longitude: -1.202665625 })).toEqual('9QCJ+2VX')
})
