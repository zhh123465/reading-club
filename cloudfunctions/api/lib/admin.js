const { today, fail } = require('./util')
const { __requireUser, __ROLE_TEXT } = require('./user')
const { award } = require('./points')

async function stats(event, { db, _, openid }) {
  await __requireUser(openid, db, ['secretary', 'admin'])

  const pending = await db.collection('notes').where({ status: 'pending' }).count()
  const todayNotes = await db
    .collection('notes')
    .where({ status: 'published', createdAt: db.command.gte(new Date(new Date().setHours(0, 0, 0, 0))) })
    .count()

  const weekStart = new Date(Date.now() - 6 * 86400000)
  const week = await db
    .collection('notes')
    .where({ status: 'published', createdAt: _.gte(weekStart) })
    .limit(1000)
    .get()
  const writers = {}
  week.data.forEach((n) => (writers[n.openid] = 1))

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

  const queueRes = await db
    .collection('notes')
    .where({ status: 'pending' })
    .orderBy('createdAt', 'asc')
    .limit(20)
    .get()

  return {
    pending: pending.total,
    todayNotes: todayNotes.total,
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
  'admin.reviewNote': reviewNote
}
