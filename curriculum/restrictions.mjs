// Scope built-in restrictions to the submission and its test case.
const forbidden = {
  '25:5': ['Function.prototype.bind'],
  '26:5': ['Reflect.construct'],
  '46:1': ['Array.prototype.map'],
  '46:2': ['Array.prototype.filter'],
  '46:3': ['Array.prototype.reduce', 'Array.prototype.reduceRight'],
  '46:4': ['Function.prototype.bind'],
  '48:1': ['globalThis.structuredClone'],
}
export function restrictions(chapter, task) {
  if (chapter === 49) return ['Promise.all', 'Promise.allSettled', 'Promise.any', 'Promise.race']
  return forbidden[chapter + ':' + task] ?? []
}
