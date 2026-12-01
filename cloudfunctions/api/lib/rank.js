const { today } = require('./util')
const { __requireUser, __ROLE_TEXT } = require('./user')

async function list(event, { db, _, openid }) {
  await __requireUser(openid, db)
  const range = event.range || 'week'
  const start = range === 'week' ? today(-6) : range === 'month' ? today(-29) : ''
  let list = []

  if (!start) {
    const res = await db.collection('users').where({ status: 'active' }).limit(1000).get()
    list = res.data
      .sort((a, b) => (b.points || 0) - (a.points || 0))
      .slice(0, 50)
      .map((u) => ({
      name: u.name,
      branch: u.branch,
      roleText: __ROLE_TEXT[u.role] || '群众',
      points: u.points || 0,
      seconds: u.totalSeconds || 0,
      notes: u.noteCount || 0,
      isMe: u.openid === openid
    }))
  } else {
    const res = await db
      .collection('dailyStats')
      .where({ date: _.gte(start) })
      .limit(1000)
      .get()
    const agg = {}
    res.data.forEach((d) => {
      if (!agg[d.openid]) agg[d.openid] = { points: 0, seconds: 0, notes: 0 }
      agg[d.openid].points += d.points || 0
      agg[d.openid].seconds += d.seconds || 0
      agg[d.openid].notes += d.notes || 0
    })
    const ids = Object.keys(agg)
    if (ids.length) {
      const users = await db
        .collection('users')
        .where({ openid: _.in(ids.slice(0, 100)) })
        .get()
      list = users.data.map((u) => ({
        name: u.name,
        branch: u.branch,
        roleText: __ROLE_TEXT[u.role] || '群众',
        points: agg[u.openid].points,
        seconds: agg[u.openid].seconds,
        notes: agg[u.openid].notes,
        isMe: u.openid === openid
      }))
    }
  }

  list.sort((a, b) => b.points - a.points)
  list = list.slice(0, 30).map((x, i) => Object.assign({}, x, { rank: i + 1 }))

  const bmap = {}
  list.forEach((x) => {
    if (!bmap[x.branch]) bmap[x.branch] = { name: x.branch, points: 0, people: 0 }
    bmap[x.branch].points += x.points
    bmap[x.branch].people += 1
  })
  const branches = Object.keys(bmap)
    .map((k) => ({ name: k, points: Math.round(bmap[k].points / bmap[k].people) }))
    .sort((a, b) => b.points - a.points)

  let books = []
  try {
    const $ = db.command.aggregate
    const ag = await db
      .collection('notes')
      .aggregate()
      .match({ status: 'published' })
      .group({ _id: '$bookTitle', count: $.sum(1) })
      .sort({ count: -1 })
      .limit(5)
      .end()
    books = ag.list.map((x) => ({ title: x._id || '自由笔记', count: x.count }))
  } catch (e) {}

  return { list, branches, books }
}

module.exports = { 'rank.list': list }
