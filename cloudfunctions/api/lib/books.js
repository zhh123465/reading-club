const { fail, pick } = require('./util')
const { __requireUser, __ROLE_TEXT } = require('./user')

async function list(event, { db, _ }) {
  const where = { status: 'online' }
  if (event.category && event.category !== '全部') where.category = event.category
  if (event.source) where.sourceType = event.source
  let q = db.collection('books').where(where)
  if (event.keyword) {
    q = db.collection('books').where(
      _.and([
        where,
        _.or([
          { title: db.RegExp({ regexp: event.keyword, options: 'i' }) },
          { author: db.RegExp({ regexp: event.keyword, options: 'i' }) }
        ])
      ])
    )
  }
  const res = await q.orderBy('weight', 'desc').limit(50).get()
  return { list: res.data, total: res.data.length }
}

async function detail(event, { db }) {
  const res = await db.collection('books').doc(event.id).get()
  const book = res.data
  if (!book) fail('书目不存在', 404)
  const notes = await db
    .collection('notes')
    .where({ bookId: event.id, status: 'published', visibility: 'all' })
    .limit(10)
    .get()
  const chapters = await db
    .collection('chapters')
    .where({ bookId: event.id })
    .limit(50)
    .get()
  const list = chapters.data
    .sort((a, b) => (a.idx || 0) - (b.idx || 0))
    .map((c) => ({ idx: c.idx, title: c.title, minutes: c.minutes }))
  return { book: Object.assign({}, book, { chapters: list }), notes: notes.data.slice(0, 3) }
}

async function chapter(event, { db }) {
  const b = await db.collection('books').doc(event.bookId).get()
  const book = b.data
  if (!book) fail('书目不存在', 404)
  if (book.sourceType !== 'full') fail('这本书不提供在线阅读')

  const chs = await db
    .collection('chapters')
    .where({ bookId: event.bookId })
    .orderBy('idx', 'asc')
    .get()
  const chapter = chs.data.filter((c) => c.idx === Number(event.idx))[0]
  if (!chapter) fail('章节不存在', 404)
  return {
    book: pick(book, ['_id', 'title', 'author']),
    chapter,
    chapterCount: chs.data.length
  }
}

async function shelf(event, { db, openid }) {
  const user = await __requireUser(openid, db)
  if (['want', 'reading', 'done', ''].indexOf(event.state) < 0) fail('状态不合法')
  const id = user._id + '_' + event.bookId
  const exists = await db.collection('shelves').doc(id).get().catch(() => null)
  if (!event.state) {
    if (exists && exists.data) await db.collection('shelves').doc(id).remove()
    return { shelf: '' }
  }
  if (exists && exists.data) {
    await db.collection('shelves').doc(id).update({ data: { state: event.state, updatedAt: new Date() } })
  } else {
    await db.collection('shelves').add({
      data: {
        _id: id,
        openid,
        bookId: event.bookId,
        state: event.state,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    })
  }
  return { shelf: event.state }
}

module.exports = {
  'book.list': list,
  'book.detail': detail,
  'book.chapter': chapter,
  'shelf.set': shelf
}
