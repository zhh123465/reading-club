/** 静态自检：页面文件齐全、JSON 可解析、组件路径存在 */
const fs = require('fs')
const path = require('path')

const ROOT = 'D:/develop/reading-club'
const MP = path.join(ROOT, 'miniprogram')
let fail = 0

function must(p, label) {
  if (!fs.existsSync(p)) {
    console.log('MISSING', label || p)
    fail++
  }
}

function parseJson(p) {
  try {
    JSON.parse(fs.readFileSync(p, 'utf8'))
  } catch (e) {
    console.log('BAD JSON', p, e.message)
    fail++
  }
}

parseJson(path.join(ROOT, 'project.config.json'))
const app = JSON.parse(fs.readFileSync(path.join(MP, 'app.json'), 'utf8'))
parseJson(path.join(MP, 'sitemap.json'))

app.pages.forEach((p) => {
  ;['js', 'json', 'wxml', 'wxss'].forEach((ext) => must(path.join(MP, p + '.' + ext), p + '.' + ext))
  const j = path.join(MP, p + '.json')
  if (fs.existsSync(j)) {
    const cfg = JSON.parse(fs.readFileSync(j, 'utf8'))
    Object.entries(cfg.usingComponents || {}).forEach(([k, v]) => {
      const base = v.startsWith('/') ? path.join(MP, v) : path.join(MP, path.dirname(p), v)
      ;['js', 'json', 'wxml'].forEach((ext) => must(base + '.' + ext, k + ' -> ' + v + '.' + ext))
    })
  }
})

;(app.tabBar.list || []).forEach((t) => {
  must(path.join(MP, t.iconPath), t.iconPath)
  must(path.join(MP, t.selectedIconPath), t.selectedIconPath)
})

// 简单标签平衡检查（忽略自闭合与注释）
const SELF = new Set(['image', 'input', 'icon', 'progress', 'switch', 'slider', 'textarea', 'import', 'include'])
app.pages.forEach((p) => {
  const file = path.join(MP, p + '.wxml')
  if (!fs.existsSync(file)) return
  const src = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '')
  const stack = []
  const re = /<\/?([a-zA-Z-]+)[^>]*?>/g
  let m
  while ((m = re.exec(src))) {
    const tag = m[1]
    const closing = m[0][1] === '/'
    const selfClosed = /\/>$/.test(m[0]) || SELF.has(tag)
    if (closing) {
      const top = stack.pop()
      if (top !== tag) {
        console.log('TAG MISMATCH', p, 'expect </' + top + '> got </' + tag + '>')
        fail++
        break
      }
    } else if (!selfClosed) {
      stack.push(tag)
    }
  }
  if (stack.length) {
    console.log('UNCLOSED', p, stack.join(' > '))
    fail++
  }
})

console.log(fail === 0 ? 'CHECK_OK' : 'CHECK_FAIL ' + fail)
process.exit(fail ? 1 : 0)
