const { __requireUser } = require('./user')

function byTime(a, b) {
  return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
}

async function home(event, { db, _, openid }) {
  const userRes = await db.collection('users').where({ openid }).limit(1).get()
  const user = userRes.data[0] || null

  const campaignRes = await db.collection('campaigns').where({ status: 'active' }).limit(5).get()
  const campaign = campaignRes.data.sort(byTime)[0] || null

  if (campaign) {
    const topics = await db.collection('campaignTopics').where({ campaignId: campaign._id }).limit(10).get()
    campaign.topics = topics.data.sort((a, b) => (b.week || 0) - (a.week || 0)).slice(0, 1)
    if (user) {
      const progress = await db
        .collection('campaignProgress')
        .doc(campaign._id + '_' + user._id)
        .get()
        .catch(() => null)
      campaign.myProgress = progress && progress.data ? progress.data.chapterIdx : 0
    } else {
      campaign.myProgress = 0
    }
  }

  const recommend = await db.collection('books').where({ status: 'online' }).limit(20).get()
  const recommendList = recommend.data.sort((a, b) => (b.weight || 0) - (a.weight || 0)).slice(0, 3)

  const notes = await db
    .collection('notes')
    .where({ status: 'published', visibility: 'all' })
    .limit(20)
    .get()

  return {
    user,
    campaign,
    recommend: recommendList,
    quote: {
      text: '我们从古以来，就有埋头苦干的人，有拼命硬干的人。',
      from: '鲁迅《中国人失掉自信力了吗》'
    },
    notes: notes.data.sort(byTime).slice(0, 2)
  }
}

module.exports = { 'home.get': home }
