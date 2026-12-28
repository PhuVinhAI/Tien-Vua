export const shuffle = <T>(items: T[]) => {
  const a = items.slice()
  for (let j = a.length - 1; j > 0; j--) {
    const k = Math.floor(Math.random() * (j + 1))
    ;[a[j], a[k]] = [a[k], a[j]]
  }
  return a
}
