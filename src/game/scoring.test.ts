import { describe, expect, it } from 'vitest'
import { isFiveKind, scoreFor } from './scoring'

describe('bodovanie', () => {
  it('horná časť sčíta zvolenú hodnotu', () => {
    expect(scoreFor('ones', [1, 1, 2, 3, 1])).toBe(3)
    expect(scoreFor('sixes', [6, 6, 6, 2, 1])).toBe(18)
    expect(scoreFor('fours', [1, 2, 3, 5, 6])).toBe(0)
  })
  it('trojica a štvorica', () => {
    expect(scoreFor('threeKind', [3, 3, 3, 4, 5])).toBe(18)
    expect(scoreFor('threeKind', [3, 3, 2, 4, 5])).toBe(0)
    expect(scoreFor('fourKind', [2, 2, 2, 2, 6])).toBe(14)
    expect(scoreFor('fourKind', [2, 2, 2, 6, 6])).toBe(0)
    expect(scoreFor('threeKind', [5, 5, 5, 5, 5])).toBe(25)
  })
  it('full house', () => {
    expect(scoreFor('fullHouse', [3, 3, 3, 6, 6])).toBe(25)
    expect(scoreFor('fullHouse', [2, 5, 2, 5, 2])).toBe(25)
    expect(scoreFor('fullHouse', [2, 2, 5, 5, 6])).toBe(0)
    expect(scoreFor('fullHouse', [4, 4, 4, 4, 1])).toBe(0)
    expect(scoreFor('fullHouse', [4, 4, 4, 4, 4])).toBe(0)
  })
  it('postupky', () => {
    expect(scoreFor('smallStraight', [1, 2, 3, 4, 6])).toBe(30)
    expect(scoreFor('smallStraight', [3, 4, 5, 6, 6])).toBe(30)
    expect(scoreFor('smallStraight', [1, 2, 3, 5, 6])).toBe(0)
    expect(scoreFor('largeStraight', [5, 4, 3, 2, 1])).toBe(40)
    expect(scoreFor('largeStraight', [2, 3, 4, 5, 6])).toBe(40)
    expect(scoreFor('largeStraight', [1, 2, 3, 4, 6])).toBe(0)
    expect(scoreFor('smallStraight', [2, 3, 4, 5, 6])).toBe(30)
  })
  it('päť rovnakých a voľný súčet', () => {
    expect(scoreFor('fiveKind', [4, 4, 4, 4, 4])).toBe(50)
    expect(scoreFor('fiveKind', [4, 4, 4, 4, 3])).toBe(0)
    expect(isFiveKind([6, 6, 6, 6, 6])).toBe(true)
    expect(scoreFor('chance', [1, 2, 3, 4, 6])).toBe(16)
  })
  it('neúplný hod dáva 0', () => {
    expect(scoreFor('chance', [1, 2, 3])).toBe(0)
    expect(scoreFor('chance', [1, 2, 3, 4, 7])).toBe(0)
  })
})
