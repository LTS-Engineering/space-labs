import { readdirSync, readFileSync, existsSync, cpSync, copyFileSync, writeFileSync } from 'node:fs'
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
  cards.push(`<article>
    <div class="photo"><img src="${slug}/${image}" alt="${escape(alt)}"></div>
    <div class="copy">
      <div class="meta"><strong>${escape(niveau)}</strong>${count ? count + ' diapositives' : ''}</div>
      <h3>${escape(titre)}</h3>
      <p>${escape(resume)}</p>
      <a class="button" href="${slug}/index.html"><span aria-hidden="true">▶</span> Lancer la présentation</a>
    </div>
  </article>`)
}
if (!cards.length) throw Error('Aucune fiche de présentation')
cpSync('website/site', 'exports/site', {recursive:true, filter: path => !path.endsWith('.html') && !path.endsWith('.md')})
for (const file of ['LICENCES.md', 'LICENSE-MIT.txt']) copyFileSync(file, 'exports/' + file)
writeFileSync('exports/index.html', read('website/site/index.html').replace('<!-- catalogue -->', () => cards.join('\n')))
console.log('Space Labs → exports/index.html')
