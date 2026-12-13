{
  const atlasDialog = document.querySelector('.atlas')
  if (atlasDialog) {
    const visitors = JSON.parse(document.querySelector('#visiteurs-iss').textContent)
    const countries = new Map()
    for (const visitor of visitors) {
      if (!countries.has(visitor.code)) {
        countries.set(visitor.code, { code: visitor.code, name: visitor.country, people: [] })
      }
      countries.get(visitor.code).people.push(visitor)
    }

    const launch = document.querySelector('.atlas-launch')
    const close = atlasDialog.querySelector('.atlas-close')
    const back = atlasDialog.querySelector('.atlas-back')
    const heading = atlasDialog.querySelector('h3')
    const title = atlasDialog.querySelector('.atlas-title')
    const flag = atlasDialog.querySelector('.atlas-flag')
    const count = atlasDialog.querySelector('.atlas-count')
    const countryPanel = atlasDialog.querySelector('.atlas-countries')
    const countryList = atlasDialog.querySelector('.country-flags')
    const portraitPanel = atlasDialog.querySelector('.atlas-portraits')
    const portraits = atlasDialog.querySelector('.crew-portraits')
    const pager = atlasDialog.querySelector('.crew-pages')
    const previousPage = pager.querySelector('.crew-prev')
    const nextPage = pager.querySelector('.crew-next')
    const range = pager.querySelector('output')
    const pageSize = 5
    let selectedCountry
    let selectedButton
    let page = 0

    function makeFlag(code) {
      const image = document.createElement('img')
      image.src = 'images/drapeaux/' + code + '.png'
      image.alt = ''
      return image
    }

    function makePortrait(visitor) {
      const card = document.createElement('li')
      const frame = document.createElement('div')
      frame.className = 'crew-photo'
      if (visitor.photo) {
        const image = document.createElement('img')
        image.src = visitor.photo
        image.alt = ''
        frame.append(image)
      } else {
        frame.textContent = 'Portrait indisponible'
      }

      const name = document.createElement('strong')
      name.textContent = visitor.name
      card.append(frame, name)
      return card
    }

    function renderPortraits() {
      const { people } = selectedCountry
      const start = page * pageSize
      const end = Math.min(start + pageSize, people.length)
      portraitPanel.classList.toggle('single-portrait', people.length === 1)
      pager.hidden = people.length <= pageSize
      previousPage.disabled = page === 0
      nextPage.disabled = end === people.length
      range.textContent = (start + 1) + '–' + end + ' / ' + people.length
      portraits.replaceChildren(...people.slice(start, end).map(makePortrait))
    }

    function showCountry(country, button) {
      selectedCountry = country
      selectedButton = button
      page = 0
      title.textContent = country.name
      flag.replaceChildren(makeFlag(country.code))
      const total = country.people.length
      count.textContent = total + (total === 1 ? ' personne a visité l’ISS' : ' personnes ont visité l’ISS')
      countryPanel.hidden = true
      portraitPanel.hidden = false
      back.hidden = false
      renderPortraits()
      heading.focus()
    }

    function showCountries() {
      title.textContent = 'Choisis un drapeau'
      flag.replaceChildren()
      count.textContent = countries.size + ' pays ont envoyé des visiteurs'
      countryPanel.hidden = false
      portraitPanel.hidden = true
      back.hidden = true
    }

    const sortedCountries = [...countries.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr'))
    for (const country of sortedCountries) {
      const slot = document.createElement('li')
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.country = country.code
      const label = document.createElement('span')
      label.textContent = country.name
      button.append(makeFlag(country.code), label)
      button.addEventListener('click', () => showCountry(country, button))
      slot.append(button)
      countryList.append(slot)
    }

    launch.addEventListener('click', () => {
      selectedButton = null
      showCountries()
      atlasDialog.showModal()
      heading.focus()
    })
    close.addEventListener('click', () => atlasDialog.close())
    atlasDialog.addEventListener('close', () => launch.focus())
    back.addEventListener('click', () => {
      showCountries()
      selectedButton?.focus()
    })
    previousPage.addEventListener('click', () => { page -= 1; renderPortraits() })
    nextPage.addEventListener('click', () => { page += 1; renderPortraits() })
  }
}
