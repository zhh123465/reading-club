const api = require('../../utils/api')
const { ensureUser } = require('../../utils/session')
const { requireLogin } = require('../../utils/auth')

Page({
  data: {
    loading: true,
    campaign: null,
    chapters: [],
    nextIdx: 1,
    signing: false
  },

  onLoad() {
    ensureUser().then(() => this.load())
  },

  onShow() {
    if (!this.data.loading) this.load()
  },

  load() {
    return Promise.all([api.call('campaign.current')]).then(([c]) =>
      api.call('book.detail', { id: c.bookId }).then((res) => {
        const chapters = res.book.chapters || []
        const nextIdx = Math.min(chapters.length || 1, (c.myProgress || 0) + 1)
        this.setData({
          loading: false,
          campaign: c,
          chapters,
          nextIdx
        })
      })
    )
  },

  readNext() {
    const c = this.data.campaign
    wx.navigateTo({ url: '/pages/reader/reader?id=' + c.bookId + '&idx=' + this.data.nextIdx })
  },

  openChapter(e) {
    const idx = e.currentTarget.dataset.idx
    const done = Number(e.currentTarget.dataset.done)
    if (!done && idx > this.data.campaign.myProgress + 1) {
      wx.showToast({ title: '按周解锁，先读前一章', icon: 'none' })
      return
    }
    wx.navigateTo({ url: '/pages/reader/reader?id=' + this.data.campaign.bookId + '&idx=' + idx })
  },

  goTopic() {
    wx.switchTab({ url: '/pages/notes/notes' })
  },

  signup() {
    const e = this.data.campaign.events[0]
    if (e.signed) {
      wx.showToast({ title: '已经报过名了', icon: 'none' })
      return
    }
    requireLogin()
      .then(() => {
        if (this.data.signing) return
        this.setData({ signing: true })
        return api.call('event.signup', { eventId: e._id }).then(() => {
          const c = Object.assign({}, this.data.campaign)
          c.events = [Object.assign({}, e, { signed: true, signupCount: e.signupCount + 1 })]
          this.setData({ campaign: c, signing: false })
          wx.showToast({ title: '报名成功', icon: 'none' })
        })
      })
      .catch(() => this.setData({ signing: false }))
  }
})
