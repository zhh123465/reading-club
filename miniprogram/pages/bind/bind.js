const api = require('../../utils/api')
const { setLoggedOut } = require('../../utils/session')

Page({
  data: {
    avatarUrl: '',
    name: '',
    studentNo: '',
    branches: ['文学院本科生党支部', '历史学院本科生党支部', '马克思主义学院研究生支部', '哲学学院本科生党支部'],
    branchIndex: 0,
    roles: [
      { key: 'visitor', label: '群众' },
      { key: 'activist', label: '积极分子' },
      { key: 'member', label: '党员' }
    ],
    roleIndex: 0,
    invite: '',
    submitting: false
  },

  onName(e) { this.setData({ name: e.detail.value }) },
  onChooseAvatar(e) { this.setData({ avatarUrl: e.detail.avatarUrl }) },
  onNo(e) { this.setData({ studentNo: e.detail.value }) },
  onInvite(e) { this.setData({ invite: e.detail.value }) },
  onBranch(e) { this.setData({ branchIndex: Number(e.detail.value) }) },
  onRole(e) { this.setData({ roleIndex: Number(e.detail.value) }) },

  submit() {
    const d = this.data
    if (!d.name.trim()) return wx.showToast({ title: '请填写姓名', icon: 'none' })
    if (!/^\d{6,12}$/.test(d.studentNo.trim())) return wx.showToast({ title: '学号格式不对', icon: 'none' })
    if (d.submitting) return
    this.setData({ submitting: true })
    api
      .call('auth.bind', {
        name: d.name.trim(),
        studentNo: d.studentNo.trim(),
        branch: d.branches[d.branchIndex],
        role: d.roles[d.roleIndex].key,
        invite: d.invite.trim(),
        avatarUrl: d.avatarUrl
      })
      .then((res) => {
        setLoggedOut(false)
        getApp().globalData.user = res.user
        wx.showToast({ title: '已完成绑定', icon: 'none' })
        setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 700)
      })
      .catch((e) => {
        this.setData({ submitting: false })
        wx.showToast({ title: e.message || '绑定失败', icon: 'none' })
      })
  }
})
