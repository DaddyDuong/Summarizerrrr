import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const path = '.output/firefox-mv2/manifest.json'
const manifest = JSON.parse(readFileSync(path))
const repo = 'https://github.com/DaddyDuong/Summarizerrrr'
const id = 'summarizerrrr-go@daddyduong.github.io'
const [run, file] = process.argv.slice(2)
if (!/^[1-9]\d{0,4}$/.test(run) || Number(run) > 65535) throw Error('Invalid build number')
const version = JSON.parse(readFileSync('package.json')).version + '.' + run
if (file) {
  if (manifest.version !== version || manifest.browser_specific_settings.gecko.id !== id)
    throw Error('Unexpected release manifest')
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex')
  const update = {
    version,
    update_link: repo + '/releases/download/firefox-' + version + '/Summarizerrrr-Go.xpi',
    update_hash: 'sha256:' + hash,
  }
  writeFileSync('updates.json', JSON.stringify({ addons: { [id]: { updates: [update] } } }, null, 2))
} else {
  manifest.name = 'Summarizerrrr Go'
  manifest.version = version
  Object.assign(manifest.browser_specific_settings.gecko, {
    id,
    strict_min_version: '140.0',
    update_url: repo + '/releases/latest/download/updates.json',
    data_collection_permissions: {
      required: ['websiteContent', 'browsingActivity', 'authenticationInfo', 'personalCommunications'],
    },
  })
  writeFileSync(path, JSON.stringify(manifest, null, 2))
}
console.log(version)
