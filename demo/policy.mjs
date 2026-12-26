export const policy = Object.freeze({minimumGroup:5, breakMinutes:30, leaveDays:12})
export function route(issue) {
  return new Map([['match','HR'],['punch','Employee'],['absence','Delegate'],
    ['difference','Payroll'],['access','Security']]).get(issue) ?? 'Hold'
}
