const slides = [...document.querySelectorAll('.slide')]
const previous = document.querySelector('#prev')
const next = document.querySelector('#next')
const position = document.querySelector('#position')
const notes = document.querySelector('#notes')
const fullscreen = document.querySelector('#fullscreen')
let index = 0

function show(indexToShow) {
  index = Math.min(Math.max(0, indexToShow), slides.length - 1)
  slides.forEach((slide, slideIndex) => {
    slide.hidden = slideIndex !== index
    if (slide.hidden) slide.querySelectorAll('video, audio').forEach(player => player.pause())
    const aside = slide.querySelector('.notes')
    if (aside) aside.hidden = true
  })
  notes.setAttribute('aria-pressed', 'false')
  notes.disabled = !slides[index].querySelector('.notes')
  previous.disabled = index === 0
  next.disabled = index === slides.length - 1
  position.textContent = (index + 1) + ' / ' + slides.length
}

previous.addEventListener('click', () => show(index - 1))
next.addEventListener('click', () => show(index + 1))
notes.addEventListener('click', () => {
  const aside = slides[index].querySelector('.notes')
  if (aside) {
    aside.hidden = !aside.hidden
    notes.setAttribute('aria-pressed', String(!aside.hidden))
  }
})
fullscreen.addEventListener('click', async () => {
  if (document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
})
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || document.querySelector('.atlas[open]') ||
      event.target.closest?.('audio, video, input')) return
  if (event.key === 'ArrowLeft') show(index - 1)
  else if (event.key === 'ArrowRight') show(index + 1)
  else if (event.key === 'Home') show(0)
  else if (event.key === 'End') show(slides.length - 1)
  else if (event.key.toLowerCase() === 'n') notes.click()
  else if (event.key.toLowerCase() === 'f') fullscreen.click()
  else return
  event.preventDefault()
})
show(0)
