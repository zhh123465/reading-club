const { today, fail } = require('./util')
const { __requireUser, __ROLE_TEXT } = require('./user')
const { award } = require('./points')

async function stats(event, { db, _, openid }) {
  await __requireUser(openid, db, ['secretary', 'admin'])

  const pendingRes = await db.collection('notes').where({ status: 'pending' }).limit(100).get()
  const pending = pendingRes.data

  const dayStart = new Date()
  dayStart.setHours(0, 0, 0, 0)
  const todayRes = await db
    .collection('notes')
    .where({ createdAt: db.command.gte(dayStart) })
    .limit(1000)
    .get()
  const todayNotes = todayRes.data.filter((n) => n.status === 'published')

  const weekStart = new Date(Date.now() - 6 * 86400000)
  const week = await db
    .collection('notes')
    .where({ createdAt: _.gte(weekStart) })
    .limit(1000)
    .get()
  const writers = {}
  week.data.filter((n) => n.status === 'published').forEach((n) => (writers[n.openid] = 1))

  const users = await db.collection('users').where({ status: 'active' }).limit(1000).get()
  const total = users.data.length || 1
  const bmap = {}
  users.data.forEach((u) => {
    if (!bmap[u.branch]) bmap[u.branch] = { name: u.branch, total: 0 }
    bmap[u.branch].total += 1
  })
  const progress = await db.collection('campaignProgress').limit(1000).get()
  progress.data.forEach((p) => {
    const u = users.data.filter((x) => x.openid === p.openid)[0]
    if (u && bmap[u.branch]) bmap[u.branch].done = (bmap[u.branch].done || 0) + 1
  })
  const branches = Object.keys(bmap).map((k) => ({
    name: k,
    rate: Math.round(((bmap[k].done || 0) / bmap[k].total) * 100)
  }))
  const rate = Math.round(branches.reduce((s, b) => s + b.rate, 0) / (branches.length || 1))

  const queueRes = await db.collection('notes').where({ status: 'pending' }).limit(20).get()

  return {
    pending: pending.length,
    todayNotes: todayNotes.length,
    weekWriters: Object.keys(writers).length,
    branchRate: rate,
    branches,
    queue: queueRes.data.map((n) => ({
      _id: n._id,
      name: n.name,
      roleText: n.roleText,
      branch: n.branch,
      flag: '机审可疑',
      text: n.thought
    }))
  }
}

async function auditNote(event, { db, _, openid }) {
  const admin = await __requireUser(openid, db, ['secretary', 'admin'])
  const res = await db.collection('notes').doc(event.id).get().catch(() => null)
  const note = res && res.data
  if (!note) fail('笔记不存在', 404)

  const pass = !!event.pass
  await db
    .collection('notes')
    .doc(event.id)
    .update({
      data: {
        status: pass ? 'published' : 'rejected',
        rejectReason: pass ? '' : String(event.reason || '不符合社区规范').slice(0, 100),
        auditedBy: admin.name,
        auditedAt: new Date()
      }
    })
  await db.collection('auditLogs').add({
    data: {
      actorId: admin._id,
      actorName: admin.name,
      action: pass ? 'note.pass' : 'note.reject',
      targetType: 'note',
      targetId: event.id,
      detail: pass ? '' : String(event.reason || ''),
      createdAt: new Date()
    }
  })
  if (pass) await award(db, _, note.openid, 'note', event.id)
  return { ok: true, status: pass ? 'published' : 'rejected' }
}

async function importChapter(event, { db, _, openid }) {
  const admin = await __requireUser(openid, db, ['secretary', 'admin'])
  const bookId = String(event.bookId || '')
  const idx = Number(event.idx) || 0
  if (!bookId) fail('请选择书目')
  if (idx < 1) fail('章节号不合法')

  const content = String(event.content || '').trim()
  if (content.length < 100) fail('正文太短，至少 100 字')
  if (content.length > 200000) fail('单章正文过长')

  const paras = content
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
  const doc = {
    bookId,
    idx,
    title: String(event.title || '第 ' + idx + ' 章').slice(0, 60),
    minutes: Math.max(1, Math.round(content.length / 400)),
    paras,
    excerpt: !!event.excerpt,
    sourceNote: String(event.sourceNote || '').slice(0, 200),
    updatedAt: new Date()
  }

  const exists = await db.collection('chapters').where({ bookId, idx }).limit(1).get()
  if (exists.data.length) {
    await db.collection('chapters').doc(exists.data[0]._id).update({ data: doc })
  } else {
    await db.collection('chapters').add({ data: Object.assign({ createdAt: new Date() }, doc) })
  }

  await db
    .collection('books')
    .doc(bookId)
    .update({ data: { sourceType: 'full' } })
    .catch(() => {})

  await db.collection('auditLogs').add({
    data: {
      actorId: admin._id,
      actorName: admin.name,
      action: 'chapter.import',
      targetType: 'chapter',
      targetId: bookId + '#' + idx,
      detail: doc.title + ' · ' + paras.length + ' 段',
      createdAt: new Date()
    }
  })

  return { ok: true, paragraphs: paras.length, minutes: doc.minutes }
}

async function exportExcel(event, { db, _, openid, cloud }) {
  await __requireUser(openid, db, ['secretary', 'admin'])
  const ExcelJS = require('exceljs')

  const wb = new ExcelJS.Workbook()
  wb.creator = '丹书札记'
  wb.created = new Date()

  const ws = wb.addWorksheet('笔记明细')
  ws.columns = [
    { header: '日期', key: 'date', width: 14 },
    { header: '姓名', key: 'name', width: 12 },
    { header: '身份', key: 'roleText', width: 10 },
    { header: '支部', key: 'branch', width: 26 },
    { header: '书目', key: 'bookTitle', width: 22 },
    { header: '章节', key: 'chapterTitle', width: 18 },
    { header: '摘录', key: 'quote', width: 40 },
    { header: '想法', key: 'thought', width: 60 },
    { header: '点赞', key: 'likeCount', width: 8 },
    { header: '评论', key: 'commentCount', width: 8 }
  ]
  ws.getRow(1).font = { bold: true }

  const notes = await db.collection('notes').where({ status: 'published' }).limit(1000).get()
  notes.data
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .forEach((n) => {
      ws.addRow({
        date: new Date(n.createdAt).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }),
        name: n.name || '',
        roleText: n.roleText || '',
        branch: n.branch || '',
        bookTitle: n.bookTitle || '',
        chapterTitle: n.chapterTitle || '',
        quote: (n.quote || '').replace(/\n/g, ' '),
        thought: (n.thought || '').replace(/\n/g, ' '),
        likeCount: n.likeCount || 0,
        commentCount: n.commentCount || 0
      })
    })

  const ws2 = wb.addWorksheet('积分')
  ws2.columns = [
    { header: '姓名', key: 'name', width: 12 },
    { header: '学号', key: 'studentNo', width: 16 },
    { header: '支部', key: 'branch', width: 26 },
    { header: '身份', key: 'roleText', width: 10 },
    { header: '积分', key: 'points', width: 10 },
    { header: '累计阅读(秒)', key: 'totalSeconds', width: 16 }
  ]
  ws2.getRow(1).font = { bold: true }
  const users = await db.collection('users').where({ status: 'active' }).limit(1000).get()
  users.data
    .sort((a, b) => (b.points || 0) - (a.points || 0))
    .forEach((u) => {
      ws2.addRow({
        name: u.name || '',
        studentNo: u.studentNo || '',
        branch: u.branch || '',
        roleText: u.roleText || '',
        points: u.points || 0,
        totalSeconds: u.totalSeconds || 0
      })
    })

  const buffer = await wb.xlsx.writeBuffer()
  const res = await cloud.uploadFile({
    cloudPath: 'exports/notes-' + Date.now() + '.xlsx',
    fileContent: Buffer.from(buffer)
  })

  return { fileID: res.fileID, notes: notes.data.length, users: users.data.length }
}

async function reviewNote(event, { db, _, openid }) {
  const admin = await __requireUser(openid, db, ['secretary', 'admin'])
  const res = await db.collection('notes').doc(event.id).get().catch(() => null)
  const note = res && res.data
  if (!note) fail('笔记不存在', 404)
  const text = String(event.text || '').trim()
  if (text.length < 5) fail('点评太短')

  await db.collection('notes').doc(event.id).update({
    data: {
      review: { by: admin.name, role: admin.role === 'admin' ? '组织员' : '支部书记', text, at: new Date() },
      featured: !!event.featured
    }
  })
  await award(db, _, note.openid, 'review', event.id)
  return { ok: true }
}

module.exports = {
  'admin.stats': stats,
  'admin.auditNote': auditNote,
  'admin.reviewNote': reviewNote,
  'admin.importChapter': importChapter,
  'admin.export': exportExcel
}
