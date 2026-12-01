const api = require('../../utils/api')
const { ensureUser } = require('../../utils/session')
const { fmtDuration } = require('../../utils/format')

Page({
  data: {
    range: 'week',
    dimension: 'person',
    ranges: [
      { key: 'week', label: '本周' },
      { key: 'month', label: '本月' },
      { key: 'all', label: '总榜' }
    ],
    loading: true,
    list: [],
    branches: [],
    books: [],
    me: null
  },

  onLoad() {
    ensureUser().then(() => this.load())
  },

  load() {
    this.setData({ loading: true })
    return api
      .call('rank.list', { range: this.data.range })
      .then((res) => {
        const list = res.list.map((x) =>
          Object.assign({}, x, { durationText: fmtDuration(x.seconds) })
        )
        this.setData({
          loading: false,
          list,
          branches: res.branches,
          books: res.books,
          me: list.filter((x) => x.isMe)[0] || null
        })
      })
      .catch((e) => {
        this.setData({ loading: false })
        wx.showToast({ title: e.message || '加载失败', icon: 'none' })
      })
  },

  setRange(e) {
    this.setData({ range: e.currentTarget.dataset.key }, () => this.load())
  },

  setDim(e) {
    this.setData({ dimension: e.currentTarget.dataset.key })
  }
})
