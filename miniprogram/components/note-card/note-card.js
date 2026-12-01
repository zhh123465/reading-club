const { relTime } = require('../../utils/format')

Component({
  properties: {
    note: { type: Object, value: {} },
    compact: { type: Boolean, value: false }
  },
  data: { timeText: '' },
  observers: {
    note(n) {
      if (n && n.createdAt) this.setData({ timeText: relTime(n.createdAt) })
    }
  },
  methods: {
    open() {
      wx.navigateTo({ url: '/pages/note/note?id=' + this.data.note._id })
    },
    onLike(e) {
      // 阻止冒泡到卡片
      this.triggerEvent('like', { id: this.data.note._id })
    }
  },
  options: { styleIsolation: 'apply-shared' }
})
