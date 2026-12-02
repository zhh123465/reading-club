const api = require('../../utils/api')
const { ensureUser } = require('../../utils/session')

Page({
  data: {
    books: [],
    bookIndex: 0,
    idx: '1',
    title: '',
    content: '',
    sourceNote: '',
    excerpt: false,
    submitting: false,
    result: ''
  },

  onLoad() {
    ensureUser().then(() =>
      api.call('book.list', {}).then((res) => this.setData({ books: res.list || [] }))
    )
  },

  onBook(e) {
    this.setData({ bookIndex: Number(e.detail.value) })
  },
  onIdx(e) {
    this.setData({ idx: e.detail.value })
  },
  onTitle(e) {
    this.setData({ title: e.detail.value })
  },
  onContent(e) {
    this.setData({ content: e.detail.value })
  },
  onSource(e) {
    this.setData({ sourceNote: e.detail.value })
  },
  onExcerpt(e) {
    this.setData({ excerpt: e.detail.value })
  },

  submit() {
    const d = this.data
    const book = d.books[d.bookIndex]
    if (!book) return wx.showToast({ title: '请先选择书目', icon: 'none' })
    if (d.content.trim().length < 100) return wx.showToast({ title: '正文至少 100 字', icon: 'none' })
    if (d.submitting) return

    this.setData({ submitting: true, result: '' })
    api
      .call('admin.importChapter', {
        bookId: book._id,
        idx: Number(d.idx) || 1,
        title: d.title.trim(),
        content: d.content,
        sourceNote: d.sourceNote,
        excerpt: !!d.excerpt
      })
      .then((r) => {
        this.setData({ submitting: false, result: '已导入：' + r.paragraphs + ' 段，约 ' + r.minutes + ' 分钟' })
        wx.showToast({ title: '导入成功', icon: 'none' })
      })
      .catch((e) => {
        this.setData({ submitting: false })
        wx.showToast({ title: e.message || '导入失败', icon: 'none' })
      })
  }
})
