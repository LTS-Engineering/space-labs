import { cpSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, resolve } from 'node:path'

const source = readFileSync(new URL('astronautes.md', import.meta.url), 'utf8')
const roster = JSON.parse(readFileSync(new URL('visiteurs-iss.json', import.meta.url), 'utf8'))
const escape = text => text.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character])

for (const [, markdownPath, htmlPath] of source.matchAll(/\]\((images\/[^)]+)\)|(?:src|poster)="((?:images|medias)\/[^"]+)"/g)) {
  const path = markdownPath ?? htmlPath
  if (!existsSync(new URL(path, import.meta.url))) {
    throw new Error('Fichier manquant : ' + path)
  }
}

const title = source.match(/^# (.+)$/m)?.[1] ?? 'Astronautes'
for (const person of roster) {
  for (const asset of [person.photo, 'images/drapeaux/' + person.code + '.png'].filter(Boolean)) {
    if (!existsSync(new URL(asset, import.meta.url))) throw new Error('Fichier manquant : ' + asset)
  }
}

const atlas = `
  <button type="button" class="atlas-launch" aria-haspopup="dialog">
    <span class="atlas-globe" aria-hidden="true"><img src="images/carte-monde.png" alt=""></span>
    <span>Les pays de l’ISS</span>
  </button>
  <dialog class="atlas" aria-labelledby="titre-atlas" aria-describedby="compte-atlas">
    <div class="atlas-layout">
      <header class="atlas-head">
        <div>
          <button type="button" class="atlas-back" hidden>← Tous les drapeaux</button>
          <h3 id="titre-atlas" tabindex="-1"><span class="atlas-flag"></span><span class="atlas-title"></span></h3>
          <p id="compte-atlas" class="atlas-count"></p>
        </div>
        <button type="button" class="atlas-close" aria-label="Fermer la carte">×</button>
      </header>
      <div class="atlas-countries">
        <ul class="country-flags" aria-label="Pays des visiteurs"></ul>
      </div>
      <div class="atlas-portraits" hidden>
        <ul class="crew-portraits" aria-label="Portraits des visiteurs"></ul>
        <div class="crew-pages" hidden>
          <button type="button" class="crew-prev" aria-label="Portraits précédents">←</button>
          <output aria-live="polite"></output>
          <button type="button" class="crew-next" aria-label="Portraits suivants">→</button>
        </div>
      </div>
    </div>
  </dialog>`
const moments = [
  ['départ', 'Départ'],
  ['matin', 'Matin'],
  ['midi', 'Midi'],
  ['après-midi', 'Après-midi'],
  ['soir', 'Soir']
]

function timeline(moment) {
  const active = moments.findIndex(([id]) => id === moment)
  const steps = moments.map(([id, label], index) =>
    '<li data-moment="' + id + '"' + (index === active ? ' aria-current="step"' : index < active ? ' class="past"' : '') + '>' +
    '<span class="time-icon" aria-hidden="true"><span></span></span>' +
    '<span class="time-label">' + label + '</span></li>'
  )
  return '<aside class="timeline" aria-label="Les moments de la journée"><ol>' +
    steps.join('') + '</ol></aside>'
}

const slides = source.split(/^## /m).slice(1).map((block, index) => {
  const [heading, ...lines] = block.trim().split(/\r?\n/)
  const media = []
  const paragraphs = []
  let audio = ''
  let notes = ''
  let moment = ''
  let hasPortraits = false
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) continue
    const image = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/)
    if (image) {
      media.push('<img src="' + escape(image[2]) + '" alt="' + escape(image[1]) + '">')
    } else if (line.startsWith('<video ')) {
      const poster = line.match(/poster="([^"]+)"/)?.[1]
      media.push(line + (poster ? '<img class="print-poster" src="' + escape(poster) + '" alt="">' : ''))
    } else if (line.startsWith('<audio ')) {
      audio = line
    } else if (line.startsWith('<!-- Notes:') || line.startsWith('<!-- Addendum:')) {
      notes = [notes, line.slice(line.indexOf(':') + 1, -3).trim()].filter(Boolean).join(' ')
    } else if (line.startsWith('<!-- Moment:')) {
      moment = line.slice('<!-- Moment:'.length, -3).trim()
    } else if (line === '<!-- Trombinoscope -->') {
      hasPortraits = true
    } else {
      paragraphs.push('<p>' + escape(line) + '</p>')
    }
  }
  const gallery = media.length ? '<div class="media">' + media.join('\n') + '</div>' : ''
  const body = paragraphs.length ? '<div class="caption">' + paragraphs.join('\n') + '</div>' : ''
  const aside = notes ? '<aside class="notes" hidden>' + escape(notes) + '</aside>' : ''
  return '<section id="diapo-' + (index + 1) + '" class="slide' + (!gallery ? ' cover' : '') +
    '" data-moment="' + escape(moment) + '">\n' + timeline(moment) +
    '<div class="page' + (hasPortraits ? ' crew-main' : '') + '"><h2>' + escape(heading) + '</h2>\n' +
    gallery + body + audio + (hasPortraits ? atlas : '') + aside + '</div>\n</section>'
})

const css = readFileSync(new URL('projection.css', import.meta.url), 'utf8')
const script = readFileSync(new URL('navigation.js', import.meta.url), 'utf8')
const rosterScript = readFileSync(new URL('trombinoscope.js', import.meta.url), 'utf8')
const codeLicense = readFileSync(new URL('../../LICENSE-MIT.txt', import.meta.url), 'utf8')
const html = [
  '<!doctype html><html lang="fr"><head><meta charset="utf-8">',
  '<!-- Contenu pédagogique original : CC BY 4.0, auteurs du dépôt Présentations.',
  'https://creativecommons.org/licenses/by/4.0/',
  'Les médias tiers conservent leurs conditions. Voir LICENCES.md et LISEZ-MOI.md.',
  'Le code intégré est distribué sous MIT.',
  codeLicense + '-->',
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src \'self\' file:; media-src \'self\' file:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'">',
  '<title>' + escape(title) + '</title><style>' + css + '</style></head><body>',
  '<main aria-label="' + escape(title) + '">' + slides.join('\n') + '</main>',
  '<nav aria-label="Diaporama">',
  '<button id="prev" title="Flèche gauche" aria-label="Diapositive précédente">←</button>',
  '<span id="position" aria-live="polite"></span>',
  '<button id="next" title="Flèche droite" aria-label="Diapositive suivante">→</button>',
  '<button id="notes" title="N" aria-pressed="false">Notes</button>',
  '<button id="fullscreen" title="F">Plein écran</button>',
  '</nav><script type="application/json" id="visiteurs-iss">' + JSON.stringify(roster).replaceAll('<', '\\u003c') + '</script>',
  '<script>' + script + '\n' + rosterScript + '</script></body></html>'
].join('\n')

if (!process.argv[2]) throw new Error('Depuis la racine du dépôt, lancer node exporter.mjs astronautes.')
const output = resolve(process.argv[2])
for (const asset of ['images', 'medias', 'LISEZ-MOI.md', 'visiteurs-iss.json']) {
  cpSync(fileURLToPath(new URL(asset, import.meta.url)), join(output, asset), { recursive: true })
}
writeFileSync(join(output, 'index.html'), html)
console.log(slides.length + ' diapositives exportées.')
