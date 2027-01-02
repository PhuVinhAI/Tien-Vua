const files = import.meta.glob<string>('../assets/forms/*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
})

export const formArt = (id?: string) => (id ? files[`../assets/forms/${id}.svg`] : undefined)
