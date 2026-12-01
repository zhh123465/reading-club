const { today } = require('./util')

/** 积分规则：每日上限 + 单日总分上限，防止刷分 */
const RULES = {
  note: { points: 5, cap: 20 },
  comment: { points: 1, cap: 5 },
  review: { points: 10, cap: 30 },
  checkin: { points: 2, cap: 2 },
  streak: { points: 10, cap: 10 },
  reading: { points: 1, cap: 12 } // 每 10 分钟 1 分
}

const DAILY_TOTAL_CAP = 60

async function dailyDoc(db, openid) {
  const id = openid + '_' + today()
  const res = await db.collection('dailyStats').doc(id).get().catch(() => null)
  if (res && res.data) return res.data
  const doc = {
    _id: id,
    openid,
    date: today(),
    seconds: 0,
    notes: 0,
    comments: 0,
    readingPoints: 0,
    points: 0,
    checkin: false,
    createdAt: new Date()
  }
  await db.collection('dailyStats').add({ data: doc }).catch(() => {})
  return doc
}

/**
 * 记分。reading 类型由调用方传 points（按 10 分钟档位差额）。
 * 返回实际增加的分数。
 */
async function award(db, _, openid, type, refId, explicitPoints) {
  const rule = RULES[type]
  if (!rule) return 0
  const daily = await dailyDoc(db, openid)
  const already = type === 'reading' ? daily.readingPoints || 0 : daily[type + 'Points'] || 0
  let points = explicitPoints === undefined ? rule.points : explicitPoints
  if (points <= 0) return 0

  const room = Math.max(0, rule.cap - already)
  points = Math.min(points, room)
  if (daily.points >= DAILY_TOTAL_CAP) return 0
  points = Math.min(points, DAILY_TOTAL_CAP - daily.points)
  if (points <= 0) return 0

  const field = type === 'reading' ? 'readingPoints' : type + 'Points'
  const inc = { points: _.inc(points) }
  inc[field] = _.inc(points)
  await db.collection('dailyStats').doc(daily._id).update({ data: inc })
  await db.collection('users').where({ openid }).update({ data: { points: _.inc(points) } })
  await db.collection('pointsLogs').add({
    data: { openid, type, points, refId: refId || '', date: today(), createdAt: new Date() }
  })
  return points
}

module.exports = { award, dailyDoc, RULES }
