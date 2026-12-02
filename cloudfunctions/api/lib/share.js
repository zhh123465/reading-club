const { __requireUser } = require('./user')
const { fail } = require('./util')

/**
 * 生成可在微信外打开的链接（URL Link），QQ 好友点击后可拉起小程序。
 * 失败时退化为小程序码图片。
 */
async function link(event, { cloud, openid, db }) {
  await __requireUser(openid, db)

  const page = String(event.path || 'pages/index/index')
  const query = String(event.query || '')
  const target = page + (query ? '?' + query : '')

  try {
    const res = await cloud.openapi.urlscheme.generate({
      jumpWxa: { path: target },
      isExpire: true,
      expireType: 1,
      expireTime: Math.floor(Date.now() / 1000) + 7 * 24 * 3600
    })
    if (res && res.openlink) return { type: 'link', url: res.openlink, target }
  } catch (e) {
    console.warn('urlscheme failed', e && e.message)
  }

  try {
    const code = await cloud.openapi.wxacode.getUnlimited({
      page,
      scene: query || 'a=1',
      checkPath: false
    })
    const upload = await cloud.uploadFile({
      cloudPath: 'sharecode/' + Date.now() + '.png',
      fileContent: code.buffer
    })
    return { type: 'code', fileID: upload.fileID, target }
  } catch (e) {
    console.warn('wxacode failed', e && e.message)
  }

  fail('暂时无法生成分享链接，请更新小程序版本')
}

module.exports = { 'share.link': link }
