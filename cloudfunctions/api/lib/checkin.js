const { today, fail } = require('./util')
const { __requireUser } = require('./user')
const { award, dailyDoc } = require('./points')

const DAILY_SECONDS_CAP = 4 * 3600
const CHECKIN_SECONDS = 600

async function streakOf(db, openid) {
  const res = await db.collection('checkins').where({ openid }).limit(100).get()
  const dates = res.data
    .map((d) => d.date)
    .sort()
    .reverse()
  let n = 0
  for (let i = 1; i <= 60; i++) {
    const d = today(-i)
    if (dates.indexOf(d) >= 0) n++
    else break
  }
  return n
}

async function status(event, { db, openid }) {
  const user = await __requireUser(openid, db)
  const daily = await dailyDoc(db, openid)
  const from = today(-6)
  const res = await db.collection('dailyStats').where({ openid }).limit(200).get()
  const map = {}
  res.data.forEach((d) => {
    if (d.date >= from) map[d.date] = d
  })

  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() + 8 * 3600 * 1000 - i * 86400000)
    const key = today(-i)
    days.push({
      date: key,
      label: ['日', '一', '二', '三', '四', '五', '六'][d.getUTCDay()],
      checked: !!(map[key] && map[key].checkin),
      today: i === 0
    })
  }

  return {
    checked: !!daily.checkin,
    seconds: daily.seconds || 0,
    streak: (await streakOf(db, openid)) + (daily.checkin ? 1 : 0),
    canCheckin: !daily.checkin && ((daily.seconds || 0) >= CHECKIN_SECONDS || (daily.notes || 0) >= 1),
    days,
    points: user.points || 0
  }
}

async function report(event, { db, _, openid }) {
  await __requireUser(openid, db)
  const seconds = Math.min(Math.max(0, Number(event.seconds) || 0), 120)
  if (!seconds) return { seconds: 0, points: 0 }

  const daily = await dailyDoc(db, openid)
  const remain = Math.max(0, DAILY_SECONDS_CAP - (daily.seconds || 0))
  const add = Math.min(seconds, remain)
  if (add > 0) {
    await db
      .collection('dailyStats')
      .doc(daily._id)
      .update({ data: { seconds: _.inc(add) } })
    await db
      .collection('users')
      .where({ openid })
      .update({ data: { totalSeconds: _.inc(add) } })
  }

  // 每满 10 分钟记 1 分，按差额补分，单日上限 12 分
  const target = Math.min(12, Math.floor((daily.seconds + add) / 600))
  const delta = target - (daily.readingPoints || 0)
  let points = 0
  if (delta > 0) points = await award(db, _, openid, 'reading', '', delta)

  return { seconds: daily.seconds + add, points }
}

async function doCheckin(event, { db, _, openid }) {
  const user = await __requireUser(openid, db)
  const daily = await dailyDoc(db, openid)
  if (daily.checkin) fail('今天已经签过了')
  if ((daily.seconds || 0) < CHECKIN_SECONDS && (daily.notes || 0) < 1) {
    fail('阅读满 10 分钟或写一篇笔记即可签到')
  }

  const id = openid + '_' + today()
  const exists = await db.collection('checkins').doc(id).get().catch(() => null)
  if (!exists || !exists.data) {
    await db.collection('checkins').add({
      data: { _id: id, openid, date: today(), seconds: daily.seconds || 0, createdAt: new Date() }
    })
  }
  await db.collection('dailyStats').doc(daily._id).update({ data: { checkin: true } })

  let points = await award(db, _, openid, 'checkin', id)
  const streak = (await streakOf(db, openid)) + 1
  if (streak > 0 && streak % 7 === 0) {
    points += await award(db, _, openid, 'streak', id)
  }
  return { ok: true, streak, points }
}

module.exports = {
  'checkin.status': status,
  'checkin.report': report,
  'checkin.do': doCheckin
}
