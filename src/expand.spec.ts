import expand from './expand'

const coords = { latitude: 59.33125, longitude: 18.11875 }

const code = '9FFW84J9+XG'

it('expands full and short codes regardless of case', () => {
  const ref = { latitude: 46.526, longitude: 7.976 }
  expect(expand('8frCG2GG+gG', ref)).toBe('8FRCG2GG+GG')
  expect(expand('8frcg2gg+gg', ref)).toBe('8FRCG2GG+GG')
  expect(expand('g2gg+gg', ref)).toBe('8FRCG2GG+GG')
})

it('returns null for invalid codes', () => {
  expect(expand(undefined as any, coords)).toEqual(null)
  expect(expand(null as any, coords)).toEqual(null)
  expect(expand('xyz', coords)).toEqual(null)
})

it('returns null for full codes outside the valid latitude and longitude range', () => {
  expect(expand('F2222222+22', coords)).toEqual(null)
  expect(expand('2W222222+22', coords)).toEqual(null)
})

it('expands short codes starting with digits that a full code cannot start with', () => {
  expect(expand('XX2222+22', { latitude: 59.5, longitude: 19.5 })).toEqual('9FXX2222+22')
})

it('returns null for invalid reference', () => {
  expect(expand(code, {} as any)).toEqual(null)
})

it('returns the code for full codes', () => {
  expect(expand(code, coords)).toEqual(code)
})

it('expands the codes', () => {
  const refCoords = { latitude: 59.329394, longitude: 18.068712 }
  expect(expand('FW84J9+XG', refCoords)).toEqual(code)
  expect(expand('84J9+XG', refCoords)).toEqual(code)
  expect(expand('J9+XG', refCoords)).toEqual('9FFW83J9+XG') // westward
})

it('returns the code for full codes with more than 10 digits', () => {
  expect(expand('9FFW84J9+XGG', coords)).toEqual('9FFW84J9+XGG')
})

it('expands codes with more than 10 digits', () => {
  const refCoords = { latitude: 59.329394, longitude: 18.068712 }
  expect(expand('FW84J9+XGG', refCoords)).toEqual('9FFW84J9+XGG')
  expect(expand('84J9+XGG', refCoords)).toEqual('9FFW84J9+XGG')
  expect(expand('J9+XGG', refCoords)).toEqual('9FFW83J9+XGG') // westward
  expect(expand('84J9+XGGC', refCoords)).toEqual('9FFW84J9+XGGC')
})

it('expands codes with 13 to 15 digits', () => {
  const refCoords = { latitude: 59.329394, longitude: 18.068712 }
  expect(expand('83JC+22XXQ', refCoords)).toEqual('9FFW83JC+22XXQ')
  expect(expand('83JC+22XXQC', refCoords)).toEqual('9FFW83JC+22XXQC')
  expect(expand('83JC+22XXQC4', refCoords)).toEqual('9FFW83JC+22XXQC4')
})

it('expands short codes with no digits before the separator', () => {
  // Test case from the Open Location Code reference implementation
  expect(expand('+2VX', { latitude: 51.3701125, longitude: -1.217765625 })).toEqual('9C3W9QCJ+2VX')
  expect(expand('+XG', coords)).toEqual(code)
  expect(expand('+XG', { latitude: 59.333, longitude: 18.118813 })).toEqual(code) // southward
  expect(expand('+XGR7', coords)).toEqual('9FFW84J9+XGR7')
})

it('returns null for short codes with less than 2 digits after the separator', () => {
  expect(expand('+', coords)).toEqual(null)
  expect(expand('+X', coords)).toEqual(null)
})

it('returns null for short codes with padding', () => {
  expect(expand('8400+', coords)).toEqual(null)
  expect(expand('W800+', coords)).toEqual(null)
})

it('returns the code for full codes with padding', () => {
  expect(expand('9FFW8400+', coords)).toEqual('9FFW8400+')
})

it('does not move the code past the poles', () => {
  // Test cases from the Open Location Code reference implementation
  expect(expand('2222+22', { latitude: 89.6, longitude: 0 })).toEqual('CFX22222+22')
  expect(expand('XXXXXX+XX', { latitude: -81, longitude: 0 })).toEqual('2CXXXXXX+XX')
  expect(expand('FRFH3P+3MP', { latitude: 90, longitude: -63.593481 })).toEqual('C7FRFH3P+3MP')
  expect(expand('M7JP+QG', { latitude: -90, longitude: -117.735155 })).toEqual('2524M7JP+QG')
})

it('normalizes the reference longitude', () => {
  expect(expand('W5H36M+9VGM', { latitude: 28.705625, longitude: 180 })).toEqual('72W5H36M+9VGM')
  expect(expand('W5H36M+9VGM', { latitude: 28.705625, longitude: -540 })).toEqual('72W5H36M+9VGM')
  expect(expand('84J9+XG', { latitude: 59.329394, longitude: 378.068712 })).toEqual('9FFW84J9+XG')
})

it('keeps the code when the reference is exactly half a cell away', () => {
  // As in the reference implementation, a code is only moved when it is more than half a cell away
  const latitude = 59.332438 // center of 9FFW84J9+XG
  const longitude = 18.118813
  expect(expand('84J9+XG', { latitude: latitude + 0.5, longitude })).toEqual('9FFW84J9+XG')
  expect(expand('84J9+XG', { latitude: latitude - 0.5, longitude })).toEqual('9FCW84J9+XG')
})
