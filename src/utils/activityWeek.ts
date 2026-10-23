import { addWeeks, getISOWeek, getISOWeekYear, startOfISOWeek, subWeeks } from 'date-fns'

/** The report follows Ecuador's calendar regardless of the browser's timezone. */
export function currentActivityWeek(now = new Date()): string {
  const localDay = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Guayaquil', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now)
  const part = (name: string) => Number(localDay.find(p => p.type === name)!.value)
  const monday = startOfISOWeek(new Date(part('year'), part('month') - 1, part('day'), 12))
  return `${getISOWeekYear(monday)}-W${String(getISOWeek(monday)).padStart(2, '0')}`
}

export function previousActivityWeek(now = new Date()): string {
  const { year, week } = activityWeekFilters(currentActivityWeek(now))
  const monday = subWeeks(addWeeks(startOfISOWeek(new Date(year, 0, 4, 12)), week - 1), 1)
  return `${getISOWeekYear(monday)}-W${String(getISOWeek(monday)).padStart(2, '0')}`
}

export function activityWeekFilters(week: string) {
  const match = /^(\d{4})-W(\d{2})$/.exec(week)
  if (!match) throw new Error('Seleccione una semana válida.')
  const year = Number(match[1])
  const number = Number(match[2])
  if (year < 2020 || year > 2100 || number < 1 || number > 53) throw new Error('Seleccione una semana válida.')
  return { year, week: number }
}

export function activityWeekOptions(latestWeek: string) {
  const { year, week } = activityWeekFilters(latestWeek)
  let monday = addWeeks(startOfISOWeek(new Date(year, 0, 4, 12)), week - 1)
  const options: { label: string; value: string }[] = []
  while (getISOWeekYear(monday) >= 2020) {
    const isoYear = getISOWeekYear(monday)
    const isoWeek = getISOWeek(monday)
    options.push({
      label: `Semana ${isoWeek}, ${isoYear}`,
      value: `${isoYear}-W${String(isoWeek).padStart(2, '0')}`,
    })
    monday = subWeeks(monday, 1)
  }
  return options
}
