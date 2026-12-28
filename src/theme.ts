try {
  document.documentElement.dataset.mode = localStorage.getItem('tv.theme') || 'dark'
} catch {
  document.documentElement.dataset.mode = 'auto'
}
