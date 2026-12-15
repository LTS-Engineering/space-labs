import { readdirSync, readFileSync, existsSync, cpSync, copyFileSync, writeFileSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const read = path => readFileSync(path, 'utf8')
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const cards = []
for (const slug of readdirSync('presentations').sort()) {
  const file = 'presentations/' + slug + '/fiche.json'
  if (!existsSync(file)) continue
  const { titre, niveau, resume, image, alt } = JSON.parse(read(file))
  execFileSync(process.execPath, ['exporter.mjs', slug], { stdio: 'inherit' })
  const folder = 'exports/' + slug + '/'
  if (!/^images\/[\w.-]+$/.test(image) || !existsSync(folder + image)) throw Error('Image manquante dans ' + file)
  const count = read(folder + 'index.html').match(/class="slide(?:\s[^"]*)?"/g)?.length
  if (!count) throw Error('Aucune diapositive dans ' + folder)
  execFileSync(process.platform === 'win32' ? 'python' : 'python3', ['website/archive.py', folder], { stdio: 'inherit' })
  const zip = `space-labs-${slug}.zip`
  const size = Math.ceil(statSync(folder + zip).size / 1e6)
  cards.push(`<article>
    <div class="photo"><img src="${slug}/${image}" alt="${escape(alt)}"></div>
    <div class="copy">
      <div class="meta"><strong>${escape(niveau)}</strong>${count ? count + ' diapositives' : ''}</div>
      <h3>${escape(titre)}</h3>
      <p>${escape(resume)}</p>
      <div class="actions">
        <a class="button" href="${slug}/index.html"><span aria-hidden="true">▶</span> Lancer la présentation</a>
        <a class="button export" href="${slug}/${zip}" download="${zip}" aria-label="Exporter ${escape(titre)} en ZIP, ${size} Mo">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>
          Exporter <small>ZIP · ${size} Mo</small>
        </a>
      </div>
    </div>
  </article>`)
}
if (!cards.length) throw Error('Aucune fiche de présentation')
cpSync('website/site', 'exports/site', {recursive:true, filter: path => !path.endsWith('.html') && !path.endsWith('.md')})
for (const file of ['LICENCES.md', 'LICENSE-MIT.txt']) copyFileSync(file, 'exports/' + file)
writeFileSync('exports/index.html', read('website/site/index.html').replace('<!-- catalogue -->', () => cards.join('\n')))
console.log('Space Labs → exports/index.html')
