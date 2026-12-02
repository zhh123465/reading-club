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
  if (!name || name.length > 20) fail('请填写姓名或微信昵称')
  if (studentNo && !/^\d{6,20}$/.test(studentNo)) fail('学号格式不对')

  const role = ['visitor', 'activist', 'member'].indexOf(event.role) >= 0 ? event.role : 'visitor'
  const branch = String(event.branch || '未分组').slice(0, 40)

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

/** 微信一键登录：只同步昵称/头像，学号支部留空，后续可在「我的」补 */
async function quickBind(event, { openid, db }) {
  const name = String(event.name || '微信用户').trim().slice(0, 20) || '微信用户'
  const exists = await getUser(openid, db)
  const doc = {
    openid,
    name,
    studentNo: exists ? exists.studentNo || '' : '',
    branch: exists ? exists.branch || '未分组' : '未分组',
    role: exists ? exists.role : 'visitor',
    roleText: exists ? exists.roleText : ROLE_TEXT.visitor,
    avatarUrl: String(event.avatarUrl || (exists && exists.avatarUrl) || '').slice(0, 300),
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
  'auth.quickBind': quickBind,
  'auth.unbind': unbind,
  __getUser: getUser,
  __requireUser: requireUser,
  __ROLE_TEXT: ROLE_TEXT
}
