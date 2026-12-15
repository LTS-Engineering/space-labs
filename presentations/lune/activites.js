const power = document.querySelector('#power')
const orbit = document.querySelector('#selectedPath')
const transfer = document.querySelector('#transfer')
const traveller = document.querySelector('#traveller')
const explanation = document.querySelector('output[for=power]')
const flights = new WeakMap()

function updateTrajectory(animate = false) {
  const n = power.valueAsNumber
  // The guided ascent starts on the surface and ends tangent to the orbit.
  const ascent = 'M106.16 237.84 C74 270 52 231 52 194'
  const radius = 62
  const far = 98
  // In the coast phase, Earth is at a focus of the ellipse. Stop at
  // the first surface intersection when the low point is underground.
  const near = n <= 40 ? 10 + 52 * n / 40 : Math.min(far, radius + 1.8 * (n - 40))
  const a = (far + near) / 2
  const b = Math.sqrt(far * near)
  let path, title, detail
  if (near <= radius) {
    const cos = (a - radius) / (far - a)
    const x = 52 + a * (1 + cos)
    const y = 194 - b * Math.sqrt(1 - cos * cos)
    path = ` A${a} ${b} 0 0 1 ${x} ${y}`
    title = 'Vol balistique'
    detail = 'Après le décollage, le vaisseau manque de vitesse sur le côté. Il retombe sur Terre.'
  } else {
    path = ` A${a} ${b} 0 1 1 ${52 + 2*a} 194 A${a} ${b} 0 1 1 52 194`
    title = 'Orbite terrestre'
    detail = 'Le vaisseau avance assez vite pour faire le tour de la Terre sans toucher le sol.'
  }
  orbit.setAttribute('d', ascent)
  const climb = orbit.getTotalLength()
  orbit.setAttribute('d', ascent + path)
  transfer.removeAttribute('d')
  if (n > 60) {
    // A second forward burn at the end of one revolution raises apogee.
    const high = far + (320 - far) * (n - 60) / 40
    const width = (far + high) / 2
    transfer.setAttribute('d', `M52 194 A${width} ${Math.sqrt(far * high)} 0 0 1 ${150 + high} 194`)
    title = 'Orbite de transfert'
    detail = n === 100 ? 'Après un tour, une nouvelle poussée accélère Orion. Il atteint le voisinage de la Lune !' :
      'Après un tour, on rallume le moteur. La nouvelle poussée allonge le trajet. Augmente-la pour rejoindre la Lune.'
  }
  explanation.textContent = title + '. ' + detail
  power.setAttribute('aria-valuetext', n + ' sur 100, ' + title)
  traceFlight(traveller, orbit, n > 60 ? transfer : null, animate, climb)
}

function traceFlight(ship, arrival, onward, animate, climb = 0) {
  cancelAnimationFrame(flights.get(ship))
  const lunar = climb === 0
  const reverse = lunar && brake.valueAsNumber > 0
  const first = arrival.getTotalLength()
  const second = onward?.getTotalLength() || 0
  const status = document.getElementById(ship.id + 'Status')
  const burn = reverse || (!lunar && onward)
  const approachTime = lunar ? 1750 : 1550 + (first - climb) * 4
  const burnTime = burn ? 1600 : 0
  const end = approachTime + burnTime + second * 4
  const start = performance.now()
  const play = animate === 'replay' || (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)

  function draw(elapsed) {
    const departing = elapsed >= approachTime
    const path = departing && onward ? onward : arrival
    const length = path === arrival ? first : second
    const launching = !lunar && elapsed < 1550
    const firing = departing && elapsed < approachTime + burnTime
    let distance
    if (launching) distance = climb * elapsed / 1550
    else if (!departing) distance = lunar ? first * elapsed / approachTime : climb + (elapsed - 1550) / 4
    else distance = onward ? Math.max(0, (elapsed - approachTime - burnTime) / 4) : first

    // The capsule points along the tangent during acceleration and
    // against it when the engine is facing into the direction of travel.
    const point = path.getPointAtLength(distance)
    const before = path.getPointAtLength(Math.max(0, distance - 1))
    const after = path.getPointAtLength(Math.min(length, distance + 1))
    const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI
    ship.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle + (reverse ? 180 : 0)})`)
    ship.classList.toggle('ascending', launching)
    ship.classList.toggle('firing', launching || firing)
    status.nextElementSibling.textContent = launching || firing ?
      'La flèche orange indique la poussée.' : 'Sans poussée, la gravité courbe le trajet.'
    const label = launching ? 'Décollage · La fusée accélère' :
      firing ? (reverse ? 'Freinage · La poussée s’oppose au mouvement' : 'Transfert · La poussée accélère le module') :
      reverse && !departing ? 'Le moteur est tourné vers l’avant' : 'Moteur coupé · Le module poursuit son vol'
    if (status.textContent !== label) status.textContent = label
  }
  // Keep the key manoeuvre visible during slider adjustments.
  if (!play) return draw(lunar || onward ? approachTime : 1050)
  function tick(now) {
    const elapsed = Math.min(end, Math.max(0, now - start))
    draw(elapsed)
    if (elapsed < end) flights.set(ship, requestAnimationFrame(tick))
  }
  tick(start)
}
power.oninput = () => updateTrajectory()
power.onchange = () => updateTrajectory(true)
document.querySelector('#replayLaunch').onclick = () => updateTrajectory('replay')
updateTrajectory()

const brake = document.querySelector('#brake')
const approach = document.querySelector('#approach')
const departure = document.querySelector('#departure')
const lunarShip = document.querySelector('#lunarShip')

// Sample an incoming or outgoing conic with the Moon at the focus.
// All paths meet at the same closest approach, tangent to the burn.
function flyby(e, incoming) {
  const points = []
  for (let i = 0; i <= 180; i++) {
    const angle = i * Math.PI / 180
    const r = 78 * (1 + e) / (1 + e * Math.cos(angle))
    const y = r * Math.sin(angle)
    if (y > 181) break
    points.push([330 + r * Math.cos(angle), 195 + (incoming ? y : -y)])
  }
  return 'M' + (incoming ? points.reverse() : points).join(' L')
}
approach.setAttribute('d', flyby(1.5, true))
function updateCapture(animate = false) {
  // Illustrative settings, from an open flyby to a circular orbit.
  const e = [1.5, 1.3, 1.15, 1, .6, .47, .35, .23, .12, .06, 0][brake.valueAsNumber]
  let message
  if (e >= 1) {
    departure.setAttribute('d', flyby(e, false))
    message = 'Survol. La Lune attire le vaisseau, mais il va trop vite pour rester. Freine davantage.'
  } else {
    const a = 78 / (1 - e)
    const b = a * Math.sqrt(1 - e * e)
    departure.setAttribute('d', `M408 195 A${a} ${b} 0 1 0 ${408 - 2*a} 195 A${a} ${b} 0 1 0 408 195`)
    message = e === 0 ? 'Orbite circulaire. Le vaisseau reste à la même distance du sol lunaire.' :
      'Capture ! Le vaisseau a assez ralenti. Il tourne autour de la Lune sur une orbite ovale.'
  }
  document.querySelector('output[for=brake]').textContent = message
  brake.setAttribute('aria-valuetext', brake.value + ' sur 10. ' + message)
  traceFlight(lunarShip, approach, departure, animate)
}
brake.oninput = () => updateCapture()
brake.onchange = () => updateCapture(true)
document.querySelector('#replayCapture').onclick = () => updateCapture('replay')
updateCapture()

const crewPanel = document.querySelector('#crew')
crewPanel.onclick = event => {
  const button = event.target.closest('button')
  if (!button) return
  for (const item of crewPanel.querySelectorAll('button')) item.setAttribute('aria-pressed', item === button)
  const ring = document.querySelector('.portrait span')
  const locations = [[49,47],[52,14],[27,27],[76,29]]
  const [x,y] = locations[[...crewPanel.querySelectorAll('button')].indexOf(button)]
  ring.style.left = x + '%'
  ring.style.top = y + '%'
  ring.hidden = false
  crewPanel.querySelector('output').textContent = button.dataset.role
}

const force = document.querySelector('#force')
const launchVideo = force.closest('.page').querySelector('video')
function updateForce() {
  const n = force.valueAsNumber
  const result = n < 100 ? 'Le poids est plus fort. La fusée reste au sol.' :
    n === 100 ? 'Les forces se compensent. La fusée reste immobile.' :
    'Décollage ! La poussée dépasse le poids.'
  document.querySelector('output[for=force]').textContent = n + ' % du poids. ' + result
  if (n > 100 && !force.closest('.slide').hidden && !force.closest('.page').classList.contains('launch')) playFilm(launchVideo)
  if (n <= 100) {
    launchVideo.pause()
    launchVideo.currentTime = 0
  }
  force.closest('.page').classList.toggle('launch', n > 100)
}
force.oninput = updateForce
updateForce()

const trip = document.querySelector('#trip')
const route = document.querySelector('#route')
const done = document.querySelector('#done')
const ship = document.querySelector('#ship')
const beam = document.querySelector('#beam')
done.setAttribute('d', route.getAttribute('d'))
function updateMap() {
  const t = trip.valueAsNumber / 100
  const length = route.getTotalLength()
  const {x,y} = route.getPointAtLength(length * t)
  ship.setAttribute('cx', x)
  ship.setAttribute('cy', y)
  done.setAttribute('stroke-dasharray', (length * t) + ' ' + length)
  // Closest point to the Moon on the segment from Earth to Orion.
  const dx = x - 75, dy = y - 190
  const k = Math.max(0, Math.min(1, 323 * dx / (dx * dx + dy * dy)))
  const blocked = Math.hypot(323 - k * dx, k * dy) < 31
  beam.setAttribute('x2', x)
  beam.setAttribute('y2', y)
  beam.setAttribute('visibility', blocked ? 'hidden' : 'visible')
  document.querySelector('output[for=trip]').textContent = blocked ? 'Silence radio. Orion est derrière la Lune.' :
    t === 1 ? 'Retour sur Terre !' : t > .5 ? 'Contact rétabli. La gravité ramène Orion vers la Terre.' : 'Radio en contact. Orion se dirige vers la Lune.'
}
trip.oninput = updateMap
updateMap()


function playFilm(video) {
  video.play().catch(() => { /* Les commandes natives restent accessibles. */ })
}
for (const cinema of document.querySelectorAll('.cinema')) {
  const film = cinema.querySelector('video')
  const buttons = [...cinema.querySelectorAll('button')]
  buttons[0].setAttribute('aria-pressed', 'true')
  for (const button of buttons) button.onclick = () => {
    for (const item of buttons) item.setAttribute('aria-pressed', item === button)
    film.src = 'medias/' + button.dataset.clip + '.mp4'
    film.setAttribute('aria-label', button.textContent)
    playFilm(film)
  }
  if (film.loop) {
    const slide = cinema.closest('.slide')
    new MutationObserver(() => {
      if (!slide.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) playFilm(film)
    }).observe(slide, {attributes:true, attributeFilter:['hidden']})
  }
}
const lander = document.querySelector('#esa')
const scene = lander.querySelector('img')
const sceneAlt = scene.alt
lander.querySelector('button').onclick = event => {
  const concept = scene.src.endsWith('exploration.jpg')
  scene.src = concept ? 'images/argonaut.jpg' : 'images/exploration.jpg'
  scene.alt = concept ? 'Argonaut posé sur la Lune, concept de 2025' : sceneAlt
  lander.querySelector('figcaption').textContent = concept ? 'Argonaut, 2025 © ESA – P. Carril' : 'Vue d’artiste de l’ESA, 2022 © ESA–ATG'
  event.target.textContent = concept ? 'Revoir les astronautes' : 'Voir Argonaut en 2025'
}

const radio = document.querySelector('#radio')
const topics = radio.querySelectorAll('[data-question]')
const speak = radio.querySelector('#speak')
const seconds = radio.querySelector('#seconds')
const remaining = radio.querySelector('progress')
let timer
function stopRadio() {
  clearInterval(timer)
  timer = null
  seconds.textContent = '20 s'
  remaining.value = 20
  speak.textContent = 'Lancer le chrono'
}
for (const topic of topics) topic.onclick = () => {
  stopRadio()
  for (const item of topics) item.setAttribute('aria-pressed', item === topic)
  radio.querySelector('output').textContent = topic.dataset.question
}
topics[0].click()
speak.onclick = () => {
  if (timer) return stopRadio()
  const end = performance.now() + 20000
  speak.textContent = 'Remettre à zéro'
  seconds.textContent = '20 s'
  remaining.value = 20
  timer = setInterval(() => {
    const left = Math.max(0, Math.ceil((end - performance.now()) / 1000))
    remaining.value = left
    seconds.textContent = left + ' s'
    if (!left) {
      clearInterval(timer)
      timer = null
      speak.textContent = 'Relancer le chrono'
      seconds.textContent = 'Bien reçu, Orion !'
    }
  }, 200)
}
new MutationObserver(stopRadio).observe(radio.closest('.slide'), {attributes:true, attributeFilter:['hidden']})
