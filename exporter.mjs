import { spawnSync } from 'node:child_process'
import {
  copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync
} from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const marker = '.presentation-export'

function exportPresentation(name) {
  if (!name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || process.argv.length !== 3) {
    throw new Error('Utilisation : node exporter.mjs <nom-de-la-présentation>')
  }
  const generator = join(root, 'presentations', name, 'generer.mjs')
  if (!existsSync(generator)) throw new Error('Présentation introuvable : ' + name)

  const exportRoot = join(root, 'exports')
  mkdirSync(exportRoot, { recursive: true })
  if (realpathSync(exportRoot) !== join(realpathSync(root), 'exports')) {
    throw new Error('Le dossier exports doit se trouver dans le dépôt.')
  }
  const destination = join(exportRoot, name)
  let destinationExists = false
  try {
    const info = lstatSync(destination)
    if (!info.isDirectory() || info.isSymbolicLink() ||
        readFileSync(join(destination, marker), 'utf8') !== name) {
      throw new Error('Ce dossier existe déjà et ne provient pas de cet exporteur : ' + destination)
    }
    destinationExists = true
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    // Un dossier existant sans marqueur appartient à l’utilisateur.
    if (existsSync(destination)) throw new Error('Ce dossier existe déjà : ' + destination)
  }

  const temporary = mkdtempSync(join(exportRoot, '.' + name + '-'))
  const staged = join(temporary, 'nouvel-export')
  const previous = join(temporary, 'export-precedent')
  mkdirSync(staged)
  try {
    const build = spawnSync(process.execPath, [generator, staged], { stdio: 'inherit' })
    if (build.error) throw build.error
    if (build.status !== 0 || !existsSync(join(staged, 'index.html'))) {
      throw new Error('La présentation n’a pas généré son index.html.')
    }
    for (const notice of ['LICENCES.md', 'LICENSE-MIT.txt']) {
      copyFileSync(join(root, notice), join(staged, notice))
    }
    writeFileSync(join(staged, marker), name)

    if (destinationExists) renameSync(destination, previous)
    try {
      renameSync(staged, destination)
    } catch (error) {
      if (destinationExists) renameSync(previous, destination)
      throw error
    }
  } finally {
    // Le dossier est créé par cet export et se trouve sous exports/.
    // Si une restauration a échoué, conserver la copie précédente.
    if (dirname(realpathSync(temporary)) === realpathSync(exportRoot) &&
        (!existsSync(previous) || existsSync(destination))) {
      rmSync(temporary, { recursive: true, force: true })
    }
  }
  console.log(join(destination, 'index.html'))
}

try {
  exportPresentation(process.argv[2])
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
