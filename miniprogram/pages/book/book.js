const api = require('../../utils/api')
const { ensureUser } = require('../../utils/session')

const SHELF_TEXT = { want: '想读', reading: '在读', done: '读完' }

Page({
  data: {
    loading: true,
    book: {},
    notes: [],
    shelf: '',
    shelfText: '',
    sourceText: ''
  },

  onLoad(options) {
    this.id = options.id || 'b1'
    ensureUser().then(() => this.load())
  },

  onShow() {
    if (!this.data.loading && this.id) this.load()
  },

  load() {
    return api
      .call('book.detail', { id: this.id })
      .then((res) => {
        const b = res.book
        this.setData({
          loading: false,
          book: b,
          notes: res.notes || [],
          shelf: res.shelf,
          shelfText: SHELF_TEXT[res.shelf] || '加入书架',
          sourceText:
            b.sourceType === 'full' ? '可在线阅读' : b.sourceType === 'library' ? '馆藏可借' : '仅书目'
        })
        wx.setNavigationBarTitle({ title: b.title })
      })
      .catch((e) => {
        this.setData({ loading: false })
        wx.showToast({ title: e.message || '加载失败', icon: 'none' })
      })
  },

  toggleShelf() {
    const next = this.data.shelf === 'want' ? '' : 'want'
    api.call('shelf.set', { bookId: this.id, state: next }).then(() => {
      this.setData({ shelf: next, shelfText: SHELF_TEXT[next] || '加入书架' })
      wx.showToast({ title: next ? '已加入书架' : '已移出书架', icon: 'none' })
    })
  },

  startRead() {
    const b = this.data.book
    if (b.sourceType !== 'full' || !b.chapters || !b.chapters.length) {
      wx.showModal({
        title: '暂不提供全文',
        content: b.sourceNote || '这本书仅提供书目信息，请前往图书馆借阅或购买正版。',
        showCancel: false
      })
      return
    }
    wx.navigateTo({ url: '/pages/reader/reader?id=' + b._id + '&idx=1' })
  },

  openChapter(e) {
    const idx = e.currentTarget.dataset.idx
    if (this.data.book.sourceType !== 'full') {
      this.startRead()
      return
    }
    wx.navigateTo({ url: '/pages/reader/reader?id=' + this.id + '&idx=' + idx })
  },

  writeNote() {
    const b = this.data.book
    wx.navigateTo({
      url:
        '/pages/note-edit/note-edit?bookId=' + b._id + '&bookTitle=' + encodeURIComponent(b.title)
    })
  },

  copyForQQ() {
    const b = this.data.book || {}
    wx.setClipboardData({
      data: '【丹书札记】推荐《' + b.title + '》 · ' + (b.author || ''),
      success: () => wx.showToast({ title: '已复制，可粘贴到 QQ', icon: 'none' })
    })
  },

  onShareAppMessage() {
    const b = this.data.book || {}
    return {
      title: '《' + (b.title || '') + '》 · ' + (b.author || '丹书札记'),
      path: '/pages/book/book?id=' + this.id
    }
  },

  onShareTimeline() {
    const b = this.data.book || {}
    return {
      title: '《' + (b.title || '') + '》 · ' + (b.author || ''),
      query: 'id=' + this.id
    }
  },

  onLike(e) {
    const id = e.detail.id
    api.call('note.like', { id }).then((r) => {
      const notes = this.data.notes.map((n) =>
        n._id === id ? Object.assign({}, n, { liked: r.liked, likeCount: n.likeCount + (r.liked ? 1 : -1) }) : n
      )
      this.setData({ notes })
    })
  }
})
