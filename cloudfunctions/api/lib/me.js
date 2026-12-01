const { __requireUser } = require('./user')

async function statsOf(db, _, openid) {
  const notes = await db.collection('notes').where({ openid, status: 'published' }).count()
  const reviews = await db.collection('notes').where({ openid, review: _.exists(true) }).count()
  const done = await db.collection('shelves').where({ openid, state: 'done' }).count()
  const signups = await db.collection('signups').where({ openid }).count()

  const userRes = await db.collection('users').where({ openid }).limit(1).get()
  const user = userRes.data[0] || {}

  const weekStart = new Date(Date.now() - 6 * 86400000)
  const recent = await db
    .collection('checkins')
    .where({ openid, createdAt: _.gte(weekStart) })
    .count()

  return {
    books: done.total,
    notes: notes.total,
    reviews: reviews.total,
    events: signups.total,
    seconds: user.totalSeconds || 0,
    days: recent.total,
    points: user.points || 0
  }
}

async function me(event, { db, _, openid }) {
  const user = await __requireUser(openid, db)
  const stats = await statsOf(db, _, openid)

  const shelfRes = await db.collection('shelves').where({ openid }).limit(20).get()
  const ids = shelfRes.data.map((s) => s.bookId)
  let map = {}
  if (ids.length) {
    const books = await db.collection('books').where({ _id: _.in(ids) }).get()
    books.data.forEach((b) => {
      map[b._id] = b
    })
  }

  const notes = await db
    .collection('notes')
    .where({ openid })
    .orderBy('createdAt', 'desc')
    .limit(5)
    .get()

  return {
    user,
    stats,
    shelf: shelfRes.data.map((s) => ({
      bookId: s.bookId,
      title: map[s.bookId] ? map[s.bookId].title : '未知书目',
      color: map[s.bookId] ? map[s.bookId].color : 'c1',
      state: s.state
    })),
    notes: notes.data
  }
}

async function archive(event, { db, _, openid }) {
  const user = await __requireUser(openid, db)
  const stats = await statsOf(db, _, openid)
  const notes = await db
    .collection('notes')
    .where({ openid, status: 'published' })
    .orderBy('createdAt', 'desc')
    .limit(10)
    .get()

  return {
    term: '2026 秋季学期',
    period: '2026.09 — 2027.01',
    user,
    stats,
    books: Array.from(new Set(notes.data.map((n) => n.bookTitle).filter(Boolean))),
    notes: notes.data.map((n) => ({
      title: (n.quote || n.thought || '').slice(0, 24),
      book: n.bookTitle,
      date: new Date(n.createdAt).toISOString().slice(0, 10)
    }))
  }
}

module.exports = {
  'me.get': me,
  'me.archive': archive
}
