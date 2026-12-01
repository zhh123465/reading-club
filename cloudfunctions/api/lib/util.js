/** 通用工具：东八区日期、错误、去重 */

function today(offsetDays) {
  const d = new Date(Date.now() + 8 * 3600 * 1000 + (offsetDays || 0) * 86400000)
  const p = (n) => (n < 10 ? '0' + n : '' + n)
  return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate())
}

function fail(message, code) {
  const e = new Error(message)
  e.code = code || 400
  throw e
}

function pick(obj, keys) {
  const out = {}
  keys.forEach((k) => {
    if (obj[k] !== undefined) out[k] = obj[k]
  })
  return out
}

module.exports = { today, fail, pick }
