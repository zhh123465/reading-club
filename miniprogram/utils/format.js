function pad(n) {
  return n < 10 ? '0' + n : '' + n
}

function relTime(iso) {
  if (!iso) return ''
  const t = new Date(iso).getTime()
  const diff = Date.now() - t
  if (diff < 60 * 1000) return '刚刚'
  if (diff < 60 * 60 * 1000) return Math.floor(diff / 60000) + ' 分钟前'
  if (diff < 24 * 60 * 60 * 1000) return Math.floor(diff / 3600000) + ' 小时前'
  const d = new Date(t)
  const today = new Date()
  const isThisYear = d.getFullYear() === today.getFullYear()
  return (isThisYear ? '' : d.getFullYear() + '年') + (d.getMonth() + 1) + '月' + d.getDate() + '日'
}

function fmtDuration(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0))
  if (s < 60) return s + ' 秒'
  if (s < 3600) return Math.floor(s / 60) + ' 分钟'
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return m ? h + ' 小时 ' + m + ' 分' : h + ' 小时'
}

function todayStr(d) {
  const dt = d || new Date()
  return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate())
}

function fmtDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate())
}

function fmtClock(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return pad(d.getHours()) + ':' + pad(d.getMinutes())
}

function initials(name) {
  return (name || '读').slice(0, 1)
}

module.exports = { relTime, fmtDuration, todayStr, fmtDate, fmtClock, initials, pad }
