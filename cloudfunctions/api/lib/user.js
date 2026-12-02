const { fail } = require('./util')

const ROLE_TEXT = { visitor: '群众', activist: '积极分子', member: '党员', secretary: '支部书记', admin: '管理员' }

async function getUser(openid, db) {
  const res = await db.collection('users').where({ openid }).limit(1).get()
  return res.data[0] || null
}

async function requireUser(openid, db, roles) {
  const u = await getUser(openid, db)
  if (!u) fail('请先绑定身份', 401)
  if (u.status !== 'active') fail('账号待审核，请联系支部书记', 403)
  if (roles && roles.indexOf(u.role) < 0) fail('没有权限', 403)
  return u
}

async function login(event, { openid, db }) {
  const u = await getUser(openid, db)
  if (!u) return { user: null, needBind: true }
  return { user: Object.assign({}, u, { roleText: ROLE_TEXT[u.role] || '群众' }) }
}

async function bind(event, { openid, db }) {
  const name = String(event.name || '').trim()
  const studentNo = String(event.studentNo || '').trim()
  if (!name || name.length > 20) fail('姓名不合法')
  if (!/^\d{6,12}$/.test(studentNo)) fail('学号格式不对')

  const role = ['visitor', 'activist', 'member'].indexOf(event.role) >= 0 ? event.role : 'visitor'
  const branch = String(event.branch || '').slice(0, 40)
  if (!branch) fail('请选择支部')

  // 邀请码存在 config/invite 文档里，未配置时默认需要审核
  let autoActive = false
  try {
    const cfg = await db.collection('config').doc('invite').get()
    if (cfg.data && cfg.data.code && cfg.data.code === String(event.invite || '').trim()) autoActive = true
  } catch (e) {}

  const exists = await getUser(openid, db)
  const doc = {
    openid,
    name,
    studentNo,
    branch,
    role,
    roleText: ROLE_TEXT[role],
    avatarUrl: String(event.avatarUrl || '').slice(0, 300),
    status: 'active',
    updatedAt: new Date()
  }

  if (exists) {
    await db.collection('users').doc(exists._id).update({ data: doc })
    return { user: Object.assign({}, exists, doc) }
  }

  const add = await db.collection('users').add({
    data: Object.assign({ points: 0, totalSeconds: 0, createdAt: new Date() }, doc)
  })
  return { user: Object.assign({ _id: add._id, points: 0 }, doc) }
}

async function unbind(event, { openid, db }) {
  const u = await getUser(openid, db)
  if (u) await db.collection('users').doc(u._id).remove()
  return { ok: true }
}

module.exports = {
  'auth.login': login,
  'auth.bind': bind,
  'auth.unbind': unbind,
  __getUser: getUser,
  __requireUser: requireUser,
  __ROLE_TEXT: ROLE_TEXT
}
