import { cpSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { activities, map, trajectories, capture } from './activites.mjs'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const films = {
  aldrin: 'Apollo 11 · Les pas', pas: 'Apollo 17 · Les bonds', rover: 'Apollo 16 · Le rover', decollage: 'Décollage de SLS au ralenti',
  separation: 'Séparation des propulseurs en vol', retour: 'Vue extérieure', hublot: 'À bord d’Orion'
}
const output = process.argv[2]
const phases = ['Mission', 'Décollage', 'Trajet', 'Lune', 'Retour']
const diagrams = { carte: map, trajectoires: trajectories, capture }
const [title, ...pages] = read('lune.md').trim().split(/^## /m)
const slides = pages.map((page, i) => {
  const [heading, ...lines] = page.trim().split(/\r?\n/)
  const field = prefix => lines.find(line => line.startsWith(prefix))?.slice(prefix.length).replace(/ -->$/, '')
  const phase = phases.indexOf(field('<!-- Étape: '))
  const notes = field('<!-- Notes: ')
  const [,alt,photo] = field('![')?.match(/^(.+)\]\((images\/[a-z]+\.jpg)\)$/) || []
  const text = lines.filter(line => line && !/^[<!?]/.test(line)).join(' ')
  const activity = field('<!-- Activité: ')
  const diagram = diagrams[activity]
  if (phase < 0 || !notes || (!diagram && !photo) || !text) throw Error('Diapositive incomplète : ' + heading)
  if (activity && !Object.hasOwn(activities, activity)) throw Error('Activité inconnue : ' + activity)
  if (!diagram) cpSync(new URL(photo, import.meta.url), join(output, photo))
  let visual = diagram || `<img src="${photo}" alt="${escape(alt)}">`
  const clips = field('<!-- Films: ')?.split(' | ')
  if (clips) {
    for (const clip of clips) {
      if (!Object.hasOwn(films, clip)) throw Error('Film inconnu : ' + clip)
      cpSync(new URL('medias/' + clip + '.mp4', import.meta.url), join(output, 'medias', clip + '.mp4'))
    }
    const labels = clips.map(c => `<button data-clip="${c}">${films[c]}</button>`).join('')
    visual = `<div class="cinema">
      <video controls muted playsinline preload="metadata" ${clips[0] === 'aldrin' ? 'loop' : ''} poster="${photo}" src="medias/${clips[0]}.mp4" aria-label="${films[clips[0]]}"></video>
      <div>${labels}</div></div>`
  } else if (activity === 'equipage') {
    visual = `<div class="portrait"><div>${visual}<span hidden></span></div></div>`
  } else if (activity === 'argonaut') {
    cpSync(new URL('images/argonaut.jpg', import.meta.url), join(output,'images/argonaut.jpg'))
    visual = `<figure id="esa">${visual}<figcaption>Vue d’artiste de l’ESA, 2022 © ESA–ATG</figcaption><button>Voir Argonaut en 2025</button></figure>`
  }
  const steps = phases.map((name, j) => `<li ${phase === j ? 'aria-current="step"' : ''}><b>0${j+1}</b>${name}</li>`).join('')
  const choices = field('? ')?.split(' | ')
  let quiz = ''
  if (choices) {
    const [answer, reason] = field('! ').split(' | ')
    if (!choices.includes(answer) || !reason) throw Error('Corrigé incomplet : ' + heading)
    quiz = `<div class="quiz">${choices.map(choice =>
      `<button aria-pressed="false" data-ok="${choice === answer}">${escape(choice)}</button>`).join('')}
      <div role="status"><span></span><span hidden>${escape(reason)}</span></div></div>`
  }
  return `<section class="slide${i ? '' : ' cover'}" data-phase="${phase}">
    <ol aria-label="Étapes du vol">${steps}</ol>
    <div class="page">
      ${visual}
      <div class="copy"><h2>${escape(heading)}</h2><p>${escape(text)}</p>${quiz}${activities[activity] || ''}</div>
      <aside class="notes" hidden>${escape(notes)}</aside>
    </div>
  </section>`
})
const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' file:; media-src 'self' file:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>${escape(title.slice(2).trim())}</title><style>${read('projection.css')}</style></head>
<body><main>${slides.join('\n')}</main>
<nav aria-label="Diaporama">
<button id="prev" aria-label="Diapositive précédente">←</button>
<span id="position" aria-live="polite"></span>
<button id="next" aria-label="Diapositive suivante">→</button>
<button id="notes" aria-pressed="false" title="N">Notes</button>
<button id="fullscreen" title="F">Plein écran</button>
</nav>
<script>${read('../astronautes/navigation.js')}
${read('activites.js')}
for (const quiz of document.querySelectorAll('.quiz')) {
  const [feedback, reason] = quiz.querySelectorAll('span')
  quiz.addEventListener('click', event => {
    const choice = event.target.closest('button')
    if (!choice) return
    const reset = choice.getAttribute('aria-pressed') === 'true'
    for (const button of quiz.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(!reset && button === choice))
    }
    reason.hidden = reset || choice.dataset.ok !== 'true'
    feedback.textContent = reset ? '' : reason.hidden ? 'Essaie encore. Quel indice donne la question ?' : ''
  })
}
</script></body></html>`
cpSync(new URL('LISEZ-MOI.md', import.meta.url), join(output, 'LISEZ-MOI.md'))
writeFileSync(join(output, 'index.html'), html)
console.log(slides.length + ' diapositives pour Artemis II.')
