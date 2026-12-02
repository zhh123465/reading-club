const api = require('../../utils/api')
const { ensureUser } = require('../../utils/session')
const { requireLogin } = require('../../utils/auth')
const { relTime } = require('../../utils/format')

Page({
  data: {
    loading: true,
    note: null,
    comments: [],
    timeText: '',
    reviewTime: '',
    input: '',
    submitting: false
  },

  onLoad(options) {
    this.id = options.id
    ensureUser()
      .then(() => this.load())
      .catch(() => this.load())
  },

  load() {
    return api
      .call('note.detail', { id: this.id })
      .then((res) => {
        const n = res.note
        this.setData({
          loading: false,
          note: n,
          comments: (res.comments || []).map((c) =>
            Object.assign({}, c, { timeText: relTime(c.createdAt) })
          ),
          timeText: relTime(n.createdAt),
          reviewTime: n.review ? relTime(n.review.at) : ''
        })
        wx.setNavigationBarTitle({ title: '笔记详情' })
      })
      .catch((e) => {
        this.setData({ loading: false })
        wx.showToast({ title: e.message || '加载失败', icon: 'none' })
      })
  },

  onLike() {
    const n = this.data.note
    requireLogin()
      .then(() => api.call('note.like', { id: n._id }))
      .then((r) => {
        this.setData({
          note: Object.assign({}, n, {
            liked: r.liked,
            likeCount: n.likeCount + (r.liked ? 1 : -1)
          })
        })
      })
      .catch(() => {})
  },

  onInput(e) {
    this.setData({ input: e.detail.value })
  },

  submit() {
    const text = this.data.input.trim()
    if (!text) return
    if (this.data.submitting) return

    requireLogin()
      .then(() => {
        this.setData({ submitting: true })
        return api.call('note.comment', { id: this.id, content: text })
      })
      .then((res) => {
        const c = Object.assign({}, res.comment, { timeText: '刚刚' })
        this.setData({
          comments: this.data.comments.concat(c),
          input: '',
          submitting: false
        })
        wx.showToast({ title: '已发布', icon: 'none' })
      })
      .catch((e) => {
        this.setData({ submitting: false })
        if (e && e.message !== 'cancel' && e.message !== 'needBind') {
          wx.showToast({ title: e.message || '发布失败', icon: 'none' })
        }
      })
  },

  report() {
    wx.showModal({
      title: '举报这条笔记',
      content: '确认提交举报？管理员会在 24 小时内处理。',
      success: (r) => {
        if (r.confirm) wx.showToast({ title: '已提交', icon: 'none' })
      }
    })
  },

  goBook() {
    if (!this.data.note.bookId) return
    wx.navigateTo({ url: '/pages/book/book?id=' + this.data.note.bookId })
  },

  copyForQQ() {
    const n = this.data.note || {}
    const text = '【丹书札记】' + (n.name || '') + ' 的读书笔记：' + (n.quote || n.thought || '')
    wx.setClipboardData({
      data: text,
      success: () => wx.showToast({ title: '已复制，可粘贴到 QQ', icon: 'none' })
    })
  },

  onShareAppMessage() {
    const n = this.data.note || {}
    return {
      title: (n.quote || n.thought || '一条读书笔记').slice(0, 30),
      path: '/pages/note/note?id=' + this.id
    }
  },

  onShareTimeline() {
    const n = this.data.note || {}
    return {
      title: (n.quote || n.thought || '一条读书笔记').slice(0, 30),
      query: 'id=' + this.id
    }
  }
})
