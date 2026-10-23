import { describe, expect, it } from 'vitest'
import { activityWeekFilters, activityWeekOptions, currentActivityWeek, previousActivityWeek } from './activityWeek'

describe('weekly phytosanitary reporting calendar', () => {
  it('opens the current Ecuador week and includes it in the Spanish selector', () => {
    const current = currentActivityWeek(new Date('2026-10-23T16:30:00Z'))
    expect(current).toBe('2026-W43')
    const options = activityWeekOptions(current)
    expect(options[0]).toEqual({ label: 'Semana 43, 2026', value: '2026-W43' })
    expect(options[1]).toEqual({ label: 'Semana 42, 2026', value: '2026-W42' })
    expect(options.some(option => option.value === '2026-W44')).toBe(false)
    expect(options[options.length - 1]?.value).toBe('2020-W01')
  })

  it('selects the previous full week in Ecuador around the Monday boundary', () => {
    expect(previousActivityWeek(new Date('2026-10-19T04:30:00Z'))).toBe('2026-W41')
    expect(previousActivityWeek(new Date('2026-10-19T05:00:00Z'))).toBe('2026-W42')
    expect(previousActivityWeek(new Date('2026-10-22T15:00:00Z'))).toBe('2026-W42')
    expect(currentActivityWeek(new Date('2026-10-19T04:30:00Z'))).toBe('2026-W42')
    expect(currentActivityWeek(new Date('2026-10-19T05:00:00Z'))).toBe('2026-W43')
  })

  it('uses the ISO week year across calendar years', () => {
    expect(previousActivityWeek(new Date('2027-01-04T13:00:00Z'))).toBe('2026-W53')
    expect(activityWeekFilters('2026-W53')).toEqual({ year: 2026, week: 53 })
    expect(activityWeekFilters('2026-W01')).toEqual({ year: 2026, week: 1 })
    expect(currentActivityWeek(new Date('2027-01-01T13:00:00Z'))).toBe('2026-W53')
    expect(activityWeekOptions('2027-W01').slice(0, 3).map(option => option.value)).toEqual(['2027-W01', '2026-W53', '2026-W52'])
  })

  it('rejects empty and malformed browser week values', () => {
    for (const value of ['', '2026-42', '2026-W00', '2026-W54', '2019-W01']) {
      expect(() => activityWeekFilters(value)).toThrow('Seleccione una semana válida.')
    }
  })
})
