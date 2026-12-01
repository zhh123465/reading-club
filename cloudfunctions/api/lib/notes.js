const cloud = require('wx-server-sdk')
const { fail, pick } = require('./util')
const { __requireUser } = require('./user')
const { award, dailyDoc } = require('./points')

const BAD_WORDS = ['代写', '刷单', '加微信', '私聊购买']

async function checkText(openid, content) {
  if (!content) return 'pass'
  try {
    const r = await cloud.openapi.security.msgSecCheck({
      openid,
      scene: 2,
      version: 2,
      content: String(content).slice(0, 2500)
    })
    if (r && r.result && r.result.suggest) return r.result.suggest
    return 'pass'
  } catch (e) {
    if (e.errCode === 87014) return 'risky'
    // 接口未开通或频率受限时，退化为本地词表 + 人工审核
    for (const w of BAD_WORDS) if (content.indexOf(w) >= 0) return 'review'
    return 'pass'
  }
}

async function list(event, { db, _, openid }) {
  const user = await __requireUser(openid, db)
  let where = {
    status: 'published',
    visibility: _.in(['all', 'branch'])
  }
  if (event.tab === 'branch') {
    where.branch = user.branch
  }
  if (event.tab === 'featured') {
    where.featured = true
  }
  const res = await db
    .collection('notes')
    .where(where)
    .limit(50)
    .get()

  const sorted = res.data.sort((a, b) => {
    if (!!b.featured !== !!a.featured) return b.featured ? 1 : -1
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  })

  const ids = sorted.map((n) => n._id)
  let likedIds = []
  if (ids.length) {
    const likes = await db
      .collection('likes')
      .where({ openid, targetId: _.in(ids) })
      .get()
    likedIds = likes.data.map((l) => l.targetId)
  }
  return {
    list: sorted.map((n) => Object.assign({}, n, { liked: likedIds.indexOf(n._id) >= 0 })),
    total: sorted.length
  }
}

async function detail(event, { db, _, openid }) {
  const res = await db.collection('notes').doc(event.id).get().catch(() => null)
  const note = res && res.data
  if (!note || note.status === 'removed') fail('笔记不存在', 404)
  if (note.visibility === 'self' && note.openid !== openid) fail('没有权限', 403)

  const cmts = await db
    .collection('comments')
    .where({ noteId: event.id, status: 'published' })
    .limit(50)
    .get()

  const like = await db.collection('likes').doc(event.id + '_' + openid).get().catch(() => null)
  return {
    note: Object.assign({}, note, { liked: !!(like && like.data) }),
    comments: cmts.data
  }
}

async function create(event, { db, _, openid }) {
  const user = await __requireUser(openid, db)
  const thought = String(event.thought || '').trim()
  const quote = String(event.quote || '').trim()
  if (thought.length < 20) fail('至少写 20 个字')
  if (thought.length > 500) fail('最多 500 字')
  if (quote.length > 200) fail('摘录最多 200 字')
  if (['all', 'branch', 'self'].indexOf(event.visibility) < 0) fail('可见范围不合法')

  const suggest = await checkText(openid, quote + '\n' + thought)
  if (suggest === 'risky') fail('内容包含不适合发布的信息，请修改后再试')
  const status = suggest === 'review' ? 'pending' : 'published'

  const doc = {
    openid,
    userId: user._id,
    name: user.name,
    roleText: user.roleText,
    branch: user.branch,
    bookId: event.bookId || '',
    bookTitle: String(event.bookTitle || '自由笔记').slice(0, 60),
    chapterTitle: String(event.chapterTitle || '').slice(0, 60),
    quote,
    thought,
    images: Array.isArray(event.images) ? event.images.slice(0, 3) : [],
    visibility: event.visibility,
    status,
    likeCount: 0,
    commentCount: 0,
    featured: false,
    createdAt: new Date()
  }
  const add = await db.collection('notes').add({ data: doc })
  const daily = await dailyDoc(db, openid)
  await db.collection('dailyStats').doc(daily._id).update({ data: { notes: _.inc(1) } })
  if (event.bookId) {
    await db
      .collection('books')
      .doc(event.bookId)
      .update({ data: { noteCount: _.inc(1) } })
      .catch(() => {})
  }
  const points = status === 'published' ? await award(db, _, openid, 'note', add._id) : 0
  return { note: Object.assign({ _id: add._id }, doc), points, status }
}

async function like(event, { db, _, openid }) {
  await __requireUser(openid, db)
  const id = event.id + '_' + openid
  const exists = await db.collection('likes').doc(id).get().catch(() => null)
  if (exists && exists.data) {
    await db.collection('likes').doc(id).remove()
    await db.collection('notes').doc(event.id).update({ data: { likeCount: _.inc(-1) } })
    return { liked: false }
  }
  await db.collection('likes').add({
    data: { _id: id, openid, targetId: event.id, targetType: 'note', createdAt: new Date() }
  })
  await db.collection('notes').doc(event.id).update({ data: { likeCount: _.inc(1) } })
  return { liked: true }
}

async function comment(event, { db, _, openid }) {
  const user = await __requireUser(openid, db)
  const content = String(event.content || '').trim()
  if (!content) fail('评论不能为空')
  if (content.length > 200) fail('评论最多 200 字')

  const suggest = await checkText(openid, content)
  if (suggest === 'risky') fail('评论包含不适合发布的信息')

  const doc = {
    openid,
    userId: user._id,
    noteId: event.id,
    name: user.name,
    roleText: user.roleText,
    content,
    status: suggest === 'review' ? 'pending' : 'published',
    createdAt: new Date()
  }
  const add = await db.collection('comments').add({ data: doc })
  if (doc.status === 'published') {
    await db.collection('notes').doc(event.id).update({ data: { commentCount: _.inc(1) } })
    await award(db, _, openid, 'comment', add._id)
  }
  return { comment: Object.assign({ _id: add._id }, doc) }
}

module.exports = {
  'note.list': list,
  'note.detail': detail,
  'note.create': create,
  'note.like': like,
  'note.comment': comment,
  __checkText: checkText
}
