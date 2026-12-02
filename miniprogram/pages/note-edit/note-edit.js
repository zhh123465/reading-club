const api = require('../../utils/api')
const { ensureUser } = require('../../utils/session')
const { requireLogin } = require('../../utils/auth')
const { ensurePrivacy } = require('../../utils/privacy')

Page({
  data: {
    bookId: '',
    bookTitle: '',
    chapterTitle: '',
    quote: '',
    thought: '',
    visibility: 'all',
    images: [],
    submitting: false,
    quoteMax: 200,
    thoughtMax: 500
  },

  onLoad(options) {
    requireLogin()
      .then(() => {
        this.setData({
          bookId: options.bookId || '',
          bookTitle: options.bookTitle ? decodeURIComponent(options.bookTitle) : '',
          chapterTitle: options.chapterTitle ? decodeURIComponent(options.chapterTitle) : '',
          quote: options.quote ? decodeURIComponent(options.quote).slice(0, 200) : ''
        })
      })
      .catch(() => {
        setTimeout(() => wx.navigateBack({ delta: 1 }), 300)
      })
  },

  onQuote(e) {
    this.setData({ quote: e.detail.value.slice(0, 200) })
  },

  onThought(e) {
    this.setData({ thought: e.detail.value.slice(0, 500) })
  },

  setVis(e) {
    this.setData({ visibility: e.currentTarget.dataset.v })
  },

  chooseBook() {
    api.call('book.list', {}).then((res) => {
      const books = res.list
      wx.showActionSheet({
        itemList: books.map((b) => b.title),
        success: (r) => {
          const b = books[r.tapIndex]
          this.setData({ bookId: b._id, bookTitle: b.title, chapterTitle: '' })
        }
      })
    })
  },

  chooseImage() {
    const that = this
    ensurePrivacy()
      .then(() => {
        wx.chooseMedia({
          count: 3 - that.data.images.length,
          mediaType: ['image'],
          sizeType: ['compressed'],
          success(res) {
            const paths = res.tempFiles.map((f) => f.tempFilePath)
            that.setData({ images: that.data.images.concat(paths).slice(0, 3) })
          },
          fail() {
            wx.showToast({ title: '未选择图片', icon: 'none' })
          }
        })
      })
      .catch(() => wx.showToast({ title: '请先同意隐私协议', icon: 'none' }))
  },

  removeImage(e) {
    const i = e.currentTarget.dataset.i
    const images = this.data.images.slice()
    images.splice(i, 1)
    this.setData({ images })
  },

  submit() {
    const thought = this.data.thought.trim()
    if (thought.length < 20) {
      wx.showToast({ title: '再写一点吧，至少 20 字', icon: 'none' })
      return
    }
    if (this.data.submitting) return
    this.setData({ submitting: true })
    wx.showLoading({ title: '发布中', mask: true })

    const uploads = this.data.images.map((p) => api.upload(p))
    Promise.all(uploads)
      .then((files) =>
        api.call('note.create', {
          bookId: this.data.bookId,
          bookTitle: this.data.bookTitle || '自由笔记',
          chapterTitle: this.data.chapterTitle,
          quote: this.data.quote.trim(),
          thought,
          images: files.map((f) => f.fileID),
          visibility: this.data.visibility
        })
      )
      .then(() => {
        wx.hideLoading()
        this.setData({ submitting: false })
        wx.showToast({ title: '已发布，+5 积分', icon: 'none' })
        setTimeout(() => wx.navigateBack({ delta: 1 }), 800)
      })
      .catch((e) => {
        wx.hideLoading()
        this.setData({ submitting: false })
        wx.showToast({ title: e.message || '发布失败', icon: 'none' })
      })
  }
})
