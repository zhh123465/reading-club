const { fail } = require('./util')
const { __requireUser } = require('./user')

async function current(event, { db }) {
  const res = await db.collection('campaigns').where({ status: 'active' }).limit(5).get()
  const c = res.data.sort((a, b) => new Date(b.startAt || 0) - new Date(a.startAt || 0))[0]
  if (!c) return null

  const topics = await db.collection('campaignTopics').where({ campaignId: c._id }).limit(10).get()
  const events = await db.collection('events').where({ campaignId: c._id }).limit(20).get()

  return Object.assign({}, c, {
    topics: topics.data.sort((a, b) => (b.week || 0) - (a.week || 0)).slice(0, 1),
    events: events.data.sort((a, b) => new Date(a.startAt || 0) - new Date(b.startAt || 0))
  })
}

async function progress(event, { db, openid }) {
  const user = await __requireUser(openid, db)
  const idx = Number(event.chapterIdx) || 0
  if (idx < 1) fail('章节号不合法')
  const id = event.campaignId + '_' + user._id
  const exists = await db.collection('campaignProgress').doc(id).get().catch(() => null)
  if (exists && exists.data) {
    await db
      .collection('campaignProgress')
      .doc(id)
      .update({ data: { chapterIdx: idx, updatedAt: new Date() } })
  } else {
    await db.collection('campaignProgress').add({
      data: {
        _id: id,
        campaignId: event.campaignId,
        openid,
        userId: user._id,
        chapterIdx: idx,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    })
  }
  return { myProgress: idx }
}

async function signup(event, { db, _, openid }) {
  const user = await __requireUser(openid, db)
  const ev = await db.collection('events').doc(event.eventId).get().catch(() => null)
  if (!ev || !ev.data) fail('活动不存在', 404)
  const id = event.eventId + '_' + user._id
  const exists = await db.collection('signups').doc(id).get().catch(() => null)
  if (exists && exists.data) return { signed: true }

  if ((ev.data.signupCount || 0) >= ev.data.capacity) fail('名额已满')
  await db.collection('signups').add({
    data: {
      _id: id,
      eventId: event.eventId,
      openid,
      userId: user._id,
      status: 'signed',
      checkedIn: false,
      createdAt: new Date()
    }
  })
  await db.collection('events').doc(event.eventId).update({ data: { signupCount: _.inc(1) } })
  return { signed: true }
}

module.exports = {
  'campaign.current': current,
  'campaign.progress': progress,
  'event.signup': signup
}
