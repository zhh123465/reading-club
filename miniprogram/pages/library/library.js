const api = require('../../utils/api')
const { ensureUser } = require('../../utils/session')

const SOURCE_TEXT = { full: '可在线阅读', library: '馆藏可借', index: '仅书目' }

Page({
  data: {
    loading: true,
    cats: ['全部', '经典', '党史', '理论', '文学', '历史', '社会学'],
    cat: '全部',
    keyword: '',
    list: []
  },

  onLoad() {
    ensureUser().then(() => this.load())
  },

  onPullDownRefresh() {
    this.load().then(() => wx.stopPullDownRefresh())
  },

  load() {
    this.setData({ loading: true })
    return api
      .call('book.list', { category: this.data.cat, keyword: this.data.keyword })
      .then((res) => {
        const list = res.list.map((b) =>
          Object.assign({}, b, {
            sourceText: SOURCE_TEXT[b.sourceType] || '仅书目',
            sourceClass: b.sourceType === 'full' ? 'badge-full' : b.sourceType === 'library' ? 'badge-lib' : 'badge-idx'
          })
        )
        this.setData({ list, loading: false })
      })
      .catch((e) => {
        this.setData({ loading: false })
        wx.showToast({ title: e.message || '加载失败', icon: 'none' })
      })
  },

  onCat(e) {
    this.setData({ cat: e.currentTarget.dataset.cat }, () => this.load())
  },

  onSearch(e) {
    this.setData({ keyword: e.detail.value })
  },

  onSearchConfirm() {
    this.load()
  },

  clearSearch() {
    this.setData({ keyword: '' }, () => this.load())
  },

  goBook(e) {
    wx.navigateTo({ url: '/pages/book/book?id=' + e.currentTarget.dataset.id })
  },

  goCampaign() {
    wx.navigateTo({ url: '/pages/campaign/campaign' })
  }
})
