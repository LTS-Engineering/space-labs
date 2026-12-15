const crew = {
  'Reid Wiseman': 'Au premier plan, le commandant coordonne le travail de l’équipage et prend les décisions à bord.',
  'Victor Glover': 'Au centre, derrière Reid, le pilote teste les commandes d’Orion en manœuvrant près de l’étage supérieur de la fusée.',
  'Christina Koch': 'À gauche, cette spécialiste de mission observe la Lune et décrit les reliefs aux scientifiques.',
  'Jeremy Hansen': 'À droite, cet astronaute canadien participe aux observations et photographie la Lune.'
}

function vehicle(id) {
  return `<g id="${id}" stroke="#100f22" stroke-width="1.2" stroke-linejoin="round">
    <g class="jet">
      <path d="M-14 -4 Q-25 -7 -37 0 Q-25 7 -14 4Z" fill="#ff803b"/>
      <path d="M-14 -2.6 L-29 0 -14 2.6Z" fill="#fff49e" stroke="none"/>
    </g>
    <path d="M-10 -3 L-16 -5 V5 L-10 3Z" fill="#a9b5d5"/>
    <g class="launcher">
      <path d="M-12 -5 H9 L21 0 9 5 H-12Z" fill="#fff"/>
      <path d="M-11 -5 H4 V5 H-11Z" fill="#f69747"/>
      <path d="M-14 -9 H0 L6 -5 H-14Z M-14 9 H0 L6 5 H-14Z" fill="#fff"/>
      <path d="M8 -3 V3" stroke="#24456b" stroke-width="3"/>
    </g>
    <g class="module">
      <path d="M-4 -16 V16" stroke="#d7ddf6" stroke-width="3"/>
      <path d="M-11 -17 H4 V-10 H-11Z M-11 17 H4 V10 H-11Z" fill="#5389ea" stroke="#deecff"/>
      <path d="M-6 -17 V-10 M-1 -17 V-10 M-6 17 V10 M-1 17 V10" stroke="#baddff"/>
      <rect x="-11" y="-7" width="14" height="14" rx="2" fill="#f5ac51"/>
      <path d="M2 -9 L15 -3 V3 L2 9Z" fill="white"/>
      <path d="M8 -3 V3" stroke="#24456b" stroke-width="3"/>
    </g>
    <path class="thrust" d="M24 -2 H43 V-7 L54 0 43 7 V2 H24Z" fill="#ff9e50"/>
  </g>`
}

function flightCaption(id) {
  return `<g text-anchor="middle" font-size="19">
    <text id="${id}Status" x="265" y="416" fill="#fff" font-weight="bold"></text>
    <text x="265" y="446" fill="#ffb372" font-size="17">La flèche orange indique la poussée.</text>
  </g>`
}

export const trajectories = `<svg id="paths" viewBox="0 0 530 465" role="img" aria-label="La fusée puis le module avancent sur la courbe. Pendant une accélération, les gaz sortent vers l’arrière et la poussée agit vers l’avant.">
  <defs>
    <radialGradient id="bluePlanet" cx=".28" cy=".27" r=".75"><stop stop-color="#7ae9fa"/><stop offset="1" stop-color="#2351a0"/></radialGradient>
    <radialGradient id="greyMoon" cx=".28" cy=".27" r=".76"><stop stop-color="#f8f6df"/><stop offset="1" stop-color="#797c9e"/></radialGradient>
  </defs>
  <circle cx="150" cy="194" r="62" fill="url(#bluePlanet)"/>
  <circle cx="502" cy="194" r="20" fill="url(#greyMoon)"/>
  <g fill="white" text-anchor="middle" font-size="21">
    <text x="150" y="201">Terre</text><text x="496" y="238">Lune</text>
    <text x="106" y="338" font-size="18">Décollage</text>
  </g>
  <path d="M106 312 V247" stroke="white" stroke-dasharray="3 5"/>
  <path id="selectedPath" fill="none" stroke="#ffce69" stroke-width="4" stroke-linecap="round"/>
  <path id="transfer" fill="none" stroke="#72e8d1" stroke-width="5" stroke-linecap="round"/>
  <circle cx="106.16" cy="237.84" r="7" fill="white"/>
  ${vehicle('traveller')}
  ${flightCaption('traveller')}
</svg>`
export const capture = `<svg id="capture" viewBox="0 0 530 465" role="img" aria-label="Le module arrive par le bas. Pour freiner, il oriente son moteur vers l’avant et la poussée agit en sens inverse du mouvement.">
  <defs>
    <radialGradient id="lunarDisc" cx=".28" cy=".27" r=".76"><stop stop-color="#f8f6df"/><stop offset="1" stop-color="#797c9e"/></radialGradient>
  </defs>
  <circle cx="330" cy="195" r="48" fill="url(#lunarDisc)"/>
  <text x="330" y="202" fill="#191933" text-anchor="middle" font-size="21">Lune</text>
  <path id="approach" fill="none" stroke="#ffce69" stroke-width="4" stroke-linecap="round"/>
  <path id="departure" fill="none" stroke="#72e8d1" stroke-width="5" stroke-linecap="round"/>
  <text x="466" y="158" fill="white" text-anchor="middle" font-size="18">Freinage</text>
  <path d="M466 166 V195 H418" stroke="white" fill="none" stroke-dasharray="3 5"/>
  <circle cx="408" cy="195" r="5" fill="white"/>
  ${vehicle('lunarShip')}
  ${flightCaption('lunarShip')}
</svg>`
export const activities = {
  capture: `<div class="controls">
    <label for="brake">Freinage du vaisseau</label>
    <input id="brake" type="range" min="0" max="10" step="1" value="0">
    <div class="scale"><span>Aucun</span><span>Fort</span></div>
    <output for="brake"></output><button id="replayCapture">Rejouer le vol</button></div>`,
  trajectoires: `<div id="compare" class="controls">
    <label for="power">Puissance des moteurs</label>
    <input id="power" type="range" min="0" max="100" value="18">
    <div class="scale"><span>Faible</span><span>Forte</span></div>
    <output for="power"></output><button id="replayLaunch">Rejouer le vol</button></div>`,

  equipage: `<div id="crew" class="actions">${Object.entries(crew).map(([name, role]) =>
    `<button aria-pressed="false" data-role="${role}">${name}</button>`).join('')}<output></output></div>`,
  poussee: `<div class="controls"><label for="force">Poussée par rapport au poids</label>
    <input id="force" type="range" min="0" max="200" step="10" value="60">
    <div class="scale"><span>0 %</span><span>100 %</span><span>200 %</span></div>
    <output for="force"></output></div>`,
  carte: `<div class="controls"><label for="trip">Position d’Orion</label>
    <input id="trip" type="range" min="0" max="100" value="0">
    <div class="scale"><span>Départ</span><span>Survol</span><span>Retour</span></div>
    <output for="trip"></output></div>`,
  argonaut: '',
  radio: `<div id="radio" class="actions">
    <button data-question="Comment les moteurs vous ont-ils soulevés du sol ?">Le décollage</button>
    <button data-question="Pourquoi avons-nous perdu le contact derrière la Lune ?">Le silence radio</button>
    <button data-question="Comment avez-vous ralenti avant de toucher l’eau ?">L’amerrissage</button>
    <output></output>
    <button id="speak">Lancer le chrono</button><strong id="seconds">20 s</strong>
    <progress max="20" value="20" aria-label="Temps de parole restant"></progress>
  </div>`
}
export const map = `<svg viewBox="0 0 500 390" role="img" aria-label="Trajectoire schématique d’Orion entre la Terre et la Lune">
  <defs><radialGradient id="ocean" cx=".28" cy=".27" r=".75"><stop stop-color="#7ae9fa"/><stop offset="1" stop-color="#2351a0"/></radialGradient>
  <radialGradient id="rock" cx=".28" cy=".27" r=".76"><stop stop-color="#f8f6df"/><stop offset="1" stop-color="#797c9e"/></radialGradient></defs>
  <path id="route" d="M75 143 C166 -40 307 368 434 257 C490 211 490 169 434 123 C307 12 166 420 75 237" fill="none" stroke="#a19cce" stroke-width="3" stroke-dasharray="7 6"/>
  <path id="done" fill="none" stroke="#ffd681" stroke-width="4"/>
  <line id="beam" x1="75" y1="190" stroke="#70f9c5" stroke-dasharray="4 5" stroke-width="3"/>
  <circle cx="75" cy="190" r="44" fill="url(#ocean)"/>
  <circle cx="398" cy="190" r="31" fill="url(#rock)"/>
  <g fill="#e9ebff" text-anchor="middle" font-size="21">
    <text x="75" y="308">Terre</text><text x="398" y="308">Lune</text>
    <text x="250" y="42" fill="#ffd681" font-weight="bold">Orion</text>
  </g>
  <circle id="ship" r="10" fill="#ffd681" stroke="#fff" stroke-width="3"/>
</svg>`
