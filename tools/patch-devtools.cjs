/**
 * 打开微信开发者工具的「服务端口」（自动化必需）。
 * 用法：node tools/patch-devtools.cjs
 * 前提：先退出微信开发者工具，否则配置会被回写覆盖。
 */
const fs = require('fs')
const path = require('path')

const dir = path.join(
  process.env.LOCALAPPDATA,
  '微信开发者工具',
  'User Data'
)

function findSettings() {
  const users = fs.readdirSync(dir).filter((d) => d !== 'Default' && fs.statSync(path.join(dir, d)).isDirectory())
  for (const u of users) {
    const p = path.join(dir, u, 'WeappLocalData')
    if (!fs.existsSync(p)) continue
    for (const f of fs.readdirSync(p)) {
      if (!f.startsWith('localstorage_') || !f.endsWith('.json')) continue
      const fp = path.join(p, f)
      const raw = fs.readFileSync(fp, 'utf8')
      if (raw.indexOf('"security"') >= 0 && raw.indexOf('enableServicePort') >= 0) return fp
    }
  }
  return null
}

const file = findSettings()
if (!file) {
  console.log('NOT_FOUND')
  process.exit(1)
}

const raw = fs.readFileSync(file, 'utf8')
const json = JSON.parse(raw)
json.security = Object.assign({}, json.security, {
  enableServicePort: true,
  port: 9420,
  allowGetTicket: true,
  trustWhenAuto: true
})
fs.writeFileSync(file, JSON.stringify(json), 'utf8')
console.log('PATCHED', file)
console.log(JSON.stringify(json.security))
