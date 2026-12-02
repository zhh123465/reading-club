const api = require('../../utils/api')
const { ensureUser } = require('../../utils/session')
const { requireLogin } = require('../../utils/auth')
const { fmtDuration } = require('../../utils/format')

const IDLE_LIMIT = 3 * 60 * 1000

Page({
  data: {
    loading: true,
    book: {},
    chapter: { title: '', paras: [] },
    idx: 1,
    total: 1,
    fontSize: 32,
    seconds: 0,
    durationText: '0 分钟'
  },

  onLoad(options) {
    this.bookId = options.id || 'b1'
    this.idx = Number(options.idx || 1)
    this.setData({ idx: this.idx })
    requireLogin()
      .then(() => this.load())
      .catch(() => {
        setTimeout(() => wx.navigateBack({ delta: 1 }), 300)
      })
  },

  onShow() {
    this.startTimer()
  },

  onHide() {
    this.stopTimer()
  },

  onUnload() {
    this.stopTimer()
  },

  load() {
    return api
      .call('book.chapter', { bookId: this.bookId, idx: this.idx })
      .then((res) => {
        this.setData({
          loading: false,
          book: res.book,
          chapter: res.chapter,
          total: res.chapterCount
        })
        wx.setNavigationBarTitle({ title: res.chapter.title })
      })
      .catch((e) => {
        this.setData({ loading: false })
        wx.showToast({ title: e.message || '加载失败', icon: 'none' })
      })
  },

  startTimer() {
    if (this.timer) return
    this.lastActive = Date.now()
    this.timer = setInterval(() => this.tick(), 30000)
  },

  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  },

  tick() {
    // 3 分钟无滚动、无点击视为离开，不计时
    if (Date.now() - this.lastActive > IDLE_LIMIT) return
    api.call('checkin.report', { seconds: 30, bookId: this.bookId, chapterId: this.idx }).then((r) => {
      this.setData({ seconds: r.seconds, durationText: fmtDuration(r.seconds) })
    })
  },

  onScroll() {
    this.lastActive = Date.now()
  },

  onTapContent() {
    this.lastActive = Date.now()
  },

  changeFont(e) {
    const d = Number(e.currentTarget.dataset.d)
    const size = Math.min(44, Math.max(28, this.data.fontSize + d))
    this.setData({ fontSize: size })
  },

  openToc() {
    api.call('book.detail', { id: this.bookId }).then((res) => {
      const chapters = res.book.chapters || []
      if (!chapters.length) return
      wx.showActionSheet({
        itemList: chapters.map((c) => '第' + c.idx + '章 ' + c.title),
        success: (r) => {
          const next = chapters[r.tapIndex].idx
          this.idx = next
          this.setData({ idx: next })
          this.load()
        }
      })
    })
  },

  onLongPress(e) {
    const text = e.currentTarget.dataset.text
    const that = this
    wx.showActionSheet({
      itemList: ['摘录这段', '复制'],
      success(res) {
        if (res.tapIndex === 0) {
          wx.navigateTo({
            url:
              '/pages/note-edit/note-edit?bookId=' +
              that.bookId +
              '&bookTitle=' +
              encodeURIComponent(that.data.book.title) +
              '&chapterTitle=' +
              encodeURIComponent(that.data.chapter.title) +
              '&quote=' +
              encodeURIComponent(text)
          })
        } else {
          wx.setClipboardData({ data: text })
        }
      }
    })
  },

  finish() {
    api.call('campaign.progress', { chapterIdx: this.idx }).then(() => {
      wx.showToast({ title: '已记录本章进度', icon: 'none' })
    })
    if (this.idx < this.data.total) {
      setTimeout(() => this.openToc(), 600)
    }
  }
})
