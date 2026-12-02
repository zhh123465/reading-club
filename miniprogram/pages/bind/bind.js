const api = require('../../utils/api')
const { setLoggedOut } = require('../../utils/session')

Page({
  data: {
    avatarUrl: '',
    nickname: '',
    studentNo: '',
    branches: ['未分组', '文学院本科生党支部', '历史学院本科生党支部', '马克思主义学院研究生支部', '哲学学院本科生党支部'],
    branchIndex: 0,
    roles: [
      { key: 'visitor', label: '群众' },
      { key: 'activist', label: '积极分子' },
      { key: 'member', label: '党员' }
    ],
    roleIndex: 0,
    submitting: false
  },

  onChooseAvatar(e) {
    this.setData({ avatarUrl: e.detail.avatarUrl })
  },
  onNickname(e) {
    this.setData({ nickname: e.detail.value })
  },
  onNo(e) {
    this.setData({ studentNo: e.detail.value })
  },
  onBranch(e) {
    this.setData({ branchIndex: Number(e.detail.value) })
  },
  onRole(e) {
    this.setData({ roleIndex: Number(e.detail.value) })
  },

  finish(user) {
    setLoggedOut(false)
    getApp().globalData.user = user
    wx.showToast({ title: '登录成功', icon: 'none' })
    setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 700)
  },

  /** 微信一键登录：只同步昵称和头像，学号支部可后补 */
  quickLogin() {
    if (this.data.submitting) return
    this.setData({ submitting: true })
    api
      .call('auth.quickBind', {
        name: this.data.nickname.trim() || '微信用户',
        avatarUrl: this.data.avatarUrl
      })
      .then((res) => this.finish(res.user))
      .catch((e) => {
        this.setData({ submitting: false })
        wx.showToast({ title: e.message || '登录失败', icon: 'none' })
      })
  },

  submit() {
    const d = this.data
    if (!d.nickname.trim()) return wx.showToast({ title: '请填写昵称或姓名', icon: 'none' })
    if (d.submitting) return
    this.setData({ submitting: true })
    api
      .call('auth.bind', {
        name: d.nickname.trim(),
        studentNo: d.studentNo.trim(),
        branch: d.branches[d.branchIndex],
        role: d.roles[d.roleIndex].key,
        avatarUrl: d.avatarUrl
      })
      .then((res) => this.finish(res.user))
      .catch((e) => {
        this.setData({ submitting: false })
        wx.showToast({ title: e.message || '保存失败', icon: 'none' })
      })
  }
})
