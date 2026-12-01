const api = require('../../utils/api')
const { ensureUser } = require('../../utils/session')

Page({
  data: {
    tab: 'all',
    tabs: [
      { key: 'all', label: '推荐' },
      { key: 'branch', label: '本支部' },
      { key: 'featured', label: '精选' }
    ],
    loading: true,
    list: []
  },

  onLoad() {
    ensureUser().then(() => this.load())
  },

  onShow() {
    if (!this.data.loading) this.load()
  },

  onPullDownRefresh() {
    this.load().then(() => wx.stopPullDownRefresh())
  },

  load() {
    this.setData({ loading: true })
    return api
      .call('note.list', { tab: this.data.tab })
      .then((res) => this.setData({ list: res.list, loading: false }))
      .catch((e) => {
        this.setData({ loading: false })
        wx.showToast({ title: e.message || '加载失败', icon: 'none' })
      })
  },

  onTab(e) {
    this.setData({ tab: e.currentTarget.dataset.key }, () => this.load())
  },

  onLike(e) {
    const id = e.detail.id
    api.call('note.like', { id }).then((r) => {
      const list = this.data.list.map((n) =>
        n._id === id ? Object.assign({}, n, { liked: r.liked, likeCount: n.likeCount + (r.liked ? 1 : -1) }) : n
      )
      this.setData({ list })
    })
  },

  goWrite() {
    wx.navigateTo({ url: '/pages/note-edit/note-edit' })
  }
})
