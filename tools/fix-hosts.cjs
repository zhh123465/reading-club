/** 清理被 ssh-keyscan 写坏的 known_hosts，并重新写入 github.com 的主机密钥 */
const fs = require('fs')
const os = require('os')
const path = require('path')
const { execSync } = require('child_process')

const file = path.join(os.homedir(), '.ssh', 'known_hosts')
const raw = fs.readFileSync(file, 'utf8')
const lines = raw.split(/\r?\n/)

const valid = lines.filter((l) => {
  if (!l.trim()) return false
  if (l.startsWith('#')) return false
  if (l.includes('choose_kex')) return false
  if (l.startsWith('|1|')) return true
  return /^[A-Za-z0-9._,:-]+\s+(ssh-|ecdsa-|sk-)/.test(l)
})

const kept = valid.filter((l) => !l.startsWith('github.com'))
const dropped = lines.length - 1 - kept.length

let scanned = ''
try {
  scanned = execSync('ssh-keyscan -t rsa,ecdsa,ed25519 github.com', {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore']
  })
} catch (e) {
  scanned = ''
}

const scannedLines = scanned
  .split(/\r?\n/)
  .filter((l) => /^[A-Za-z0-9._,:-]+\s+(ssh-|ecdsa-|sk-)/.test(l))

fs.writeFileSync(file, kept.concat(scannedLines).join('\n') + '\n', 'utf8')
console.log('kept', kept.length, 'dropped', dropped, 'github', scannedLines.length)
