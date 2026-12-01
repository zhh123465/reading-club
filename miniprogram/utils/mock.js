/**
 * 本地演示数据（未配置云环境时使用）
 * 数据结构与云函数 api 返回保持一致，方便切换。
 */
const { todayStr, pad } = require('./format')

const NOW = Date.now()
const ago = (min) => new Date(NOW - min * 60000).toISOString()

const demoUser = {
  _id: 'u1',
  openid: 'demo-openid',
  name: '林知远',
  studentNo: '2023010101',
  branch: '文学院本科生党支部',
  role: 'member',
  roleText: '党员',
  joinedAt: '2024-06-01',
  status: 'active',
  points: 268,
  totalSeconds: 3120,
  noteCount: 27
}

const books = [
  {
    _id: 'b1',
    title: '共产党宣言',
    author: '马克思 / 恩格斯',
    publisher: '人民出版社',
    year: 2018,
    isbn: '978-7-01-019071-5',
    category: '经典',
    sourceType: 'full',
    sourceNote: '来源：公开发行的单行本，由学院党委审核后节选收录。仅限院内学习使用。',
    intro: '贯穿全书的基本思想，是每一历史时代的经济生产以及必然由此产生的社会结构，是该时代政治的和精神的历史的基础。全书共四章，约 2.3 万字。',
    color: 'c1',
    noteCount: 128,
    chapters: [
      { idx: 1, title: '资产者和无产者', minutes: 12, paras: [
        '至今一切社会的历史都是阶级斗争的历史。',
        '自由民和奴隶、贵族和平民、领主和农奴、行会师傅和帮工，一句话，压迫者和被压迫者，始终处于相互对立的地位，进行不断的、有时隐蔽有时公开的斗争。',
        '无产者在这个革命中失去的只是锁链。他们获得的将是整个世界。',
        '过去的一切运动都是少数人的，或者为少数人谋利益的运动。无产阶级的运动是绝大多数人的，为绝大多数人谋利益的独立的运动。'
      ] },
      { idx: 2, title: '无产者和共产党人', minutes: 14, paras: [
        '共产党人不是同其他工人政党相对立的特殊政党。',
        '他们没有任何同整个无产阶级的利益不同的利益。',
        '在无产者不同的民族的斗争中，共产党人强调和坚持整个无产阶级共同的不分民族的利益。'
      ] },
      { idx: 3, title: '社会主义的和共产主义的文献', minutes: 18, paras: [
        '反动的社会主义、保守的或资产阶级的社会主义、批判的空想的社会主义和共产主义。',
        '这些文献都试图用旧的社会形式去解决新的社会矛盾。'
      ] },
      { idx: 4, title: '共产党人对各种反对党派的态度', minutes: 9, paras: [
        '共产党人为工人阶级的最近的目的和利益而斗争，但是他们在当前的运动中同时代表运动的未来。'
      ] }
    ]
  },
  {
    _id: 'b2',
    title: '乡土中国',
    author: '费孝通',
    publisher: '北京大学出版社',
    year: 2012,
    isbn: '978-7-301-17432-6',
    category: '社会学',
    sourceType: 'library',
    sourceNote: '仅提供书目信息。纸质馆藏可在学校图书馆借阅。',
    intro: '从基层上看去，中国社会是乡土性的。作者用「差序格局」「礼治秩序」等概念，解释了中国基层社会的结构与人际关系。',
    color: 'c2',
    noteCount: 64,
    chapters: [
      { idx: 1, title: '乡土本色', minutes: 10, paras: ['从基层上看去，中国社会是乡土性的。'] },
      { idx: 2, title: '文字下乡', minutes: 9, paras: ['乡土社会的一个特点就是这种社会的人是在熟人里长大的。'] }
    ]
  },
  {
    _id: 'b3',
    title: '红星照耀中国',
    author: '埃德加·斯诺',
    publisher: '人民文学出版社',
    year: 2016,
    isbn: '978-7-02-011306-3',
    noteCount: 41,
    category: '党史',
    sourceType: 'index',
    sourceNote: '仅提供书目信息，不上架全文。',
    intro: '一个外国记者在 1936 年进入陕北苏区，记录下红军、窑洞与普通士兵的日常。',
    color: 'c3',
    chapters: []
  },
  {
    _id: 'b4',
    title: '可爱的中国',
    author: '方志敏',
    publisher: '人民文学出版社',
    year: 2019,
    isbn: '978-7-02-015057-0',
    category: '文学',
    sourceType: 'full',
    sourceNote: '作者 1935 年牺牲，作品已进入公有领域。来源：公开出版版本，学院整理校对。',
    intro: '写于狱中的散文。作者把中国比作母亲，写下对她的爱与期待。',
    color: 'c4',
    noteCount: 23,
    chapters: [
      { idx: 1, title: '可爱的中国', minutes: 11, paras: [
        '朋友！中国是生育我们的母亲。',
        '你们觉得这位母亲可爱吗？我想你们是和我一样的见解，都觉得这位母亲是蛮可爱蛮可爱的。',
        '以言气候，中国处于温带，不十分热，也不十分冷，好像我们母亲的体温，最适宜于孩儿们的偎依。'
      ] }
    ]
  },
  {
    _id: 'b5',
    title: '习近平谈治国理政（第四卷）',
    author: '习近平',
    publisher: '外文出版社',
    year: 2022,
    isbn: '978-7-119-13090-8',
    noteCount: 36,
    category: '理论',
    sourceType: 'index',
    sourceNote: '仅提供书目信息与官方链接，不提供全文。',
    intro: '收录党的二十大以来的重要讲话、文章与批示，是学习党的创新理论的权威读本。',
    color: 'c5',
    chapters: []
  },
  {
    _id: 'b6',
    title: '万历十五年',
    author: '黄仁宇',
    publisher: '中华书局',
    year: 2014,
    isbn: '978-7-101-10152-1',
    noteCount: 18,
    category: '历史',
    sourceType: 'library',
    sourceNote: '仅提供书目信息。纸质馆藏可在学校图书馆借阅。',
    intro: '以 1587 年这一年为切口，写明代制度与人的困境。',
    color: 'c3',
    chapters: []
  }
]

const baseNotes = [
  {
    _id: 'n1',
    userId: 'u2',
    name: '陈雨桐',
    roleText: '积极分子',
    branch: '历史学院',
    bookId: 'b3',
    bookTitle: '红星照耀中国',
    chapterTitle: '第三章',
    quote: '红军不怕远征难，万水千山只等闲。',
    thought: '以前只当它是诗。读完斯诺的记述才知道，这些“等闲”背后是草鞋、雪水和每天三十里的行军。',
    images: [],
    visibility: 'all',
    status: 'published',
    likeCount: 12,
    commentCount: 4,
    liked: false,
    featured: false,
    createdAt: ago(120)
  },
  {
    _id: 'n2',
    userId: 'u3',
    name: '王砚',
    roleText: '党员',
    branch: '文学院本科生党支部',
    bookId: 'b2',
    bookTitle: '乡土中国',
    chapterTitle: '第一章',
    quote: '从基层上看去，中国社会是乡土性的。',
    thought: '费孝通说的“熟人社会”在我老家还在：办事先找关系，不是不信任制度，是制度还没覆盖到那一步。去年暑假办一个证明跑了三趟，第三趟是表叔打了电话，当天就办完了。',
    images: [],
    visibility: 'all',
    status: 'published',
    likeCount: 24,
    commentCount: 6,
    liked: false,
    featured: true,
    review: {
      by: '张明远',
      role: '支部书记',
      text: '抓住了“制度覆盖”这个点，比泛泛谈“差序格局”进了一步。建议再读第十二章，对照今天的“最多跑一次”看。',
      at: ago(60)
    },
    createdAt: ago(600)
  },
  {
    _id: 'n3',
    userId: 'u4',
    name: '周明远',
    roleText: '群众',
    branch: '文学院',
    bookId: 'b6',
    bookTitle: '万历十五年',
    chapterTitle: '第一章',
    quote: '万历十五年，表面上似乎是四海升平。',
    thought: '黄仁宇把一年写成一本书，其实是把“制度僵化”写成了慢动作。看的时候一直想到我们做学生工作。',
    images: [],
    visibility: 'all',
    status: 'published',
    likeCount: 8,
    commentCount: 1,
    liked: false,
    featured: false,
    createdAt: ago(1500)
  },
  {
    _id: 'n4',
    userId: 'u5',
    name: '李思远',
    roleText: '党员',
    branch: '哲学院本科生党支部',
    bookId: 'b1',
    bookTitle: '共产党宣言',
    chapterTitle: '第二章',
    quote: '每个人的自由发展是一切人的自由发展的条件。',
    thought: '这句话常被单独引用，但前半句是“代替那存在着阶级和阶级对立的资产阶级旧社会的，将是这样一个联合体”。脱离前半句，就容易读成个人主义的宣言。',
    images: [],
    visibility: 'all',
    status: 'published',
    likeCount: 31,
    commentCount: 9,
    liked: false,
    featured: true,
    createdAt: ago(2100)
  },
  {
    _id: 'n5',
    userId: 'u6',
    name: '赵一鸣',
    roleText: '群众',
    branch: '文学院',
    bookId: 'b4',
    bookTitle: '可爱的中国',
    chapterTitle: '可爱的中国',
    quote: '朋友！中国是生育我们的母亲。',
    thought: '方志敏写这段话时戴着脚镣。他把“母亲”写得那么具体，气候、土地、河流，都是身体的一部分。',
    images: [],
    visibility: 'all',
    status: 'published',
    likeCount: 17,
    commentCount: 3,
    liked: false,
    featured: false,
    createdAt: ago(3000)
  }
]

const comments = [
  { _id: 'c1', noteId: 'n2', name: '李思远', text: '同感。我们村现在也是，红白事必须有人张罗，那个人就是“制度”。', createdAt: ago(180) },
  { _id: 'c2', noteId: 'n2', name: '陈雨桐', text: '想问一下，“差序格局”和“熟人社会”是一回事吗？', createdAt: ago(120) }
]

const campaign = {
  _id: 'camp1',
  title: '《共产党宣言》四章共读',
  bookId: 'b1',
  bookTitle: '共产党宣言',
  startAt: '2026-11-15',
  endAt: '2026-12-15',
  leader: '张明远',
  leaderTitle: '文学院本科生党支部书记',
  intro: '四章，四周，一次线下分享会。每周读一章，写一句话也算数。',
  joined: 68,
  chapterCount: 4,
  myProgress: 3,
  branchRate: 72,
  topics: [
    { week: 3, title: '“每个人的自由发展是一切人的自由发展的条件”——你怎么理解这句话？', noteCount: 12, commentCount: 5 }
  ],
  events: [
    { _id: 'e1', title: '读《宣言》：今天我们怎么谈“解放”', time: '12 月 12 日（周五）19:00', place: '文科楼 302', capacity: 40, signupCount: 26, signed: false }
  ]
}

const rankBase = [
  { name: '李思远', branch: '哲学院本科生党支部', roleText: '党员', points: 412, seconds: 18600, notes: 31 },
  { name: '王砚', branch: '文学院本科生党支部', roleText: '党员', points: 386, seconds: 16200, notes: 28 },
  { name: '陈雨桐', branch: '历史学院本科生党支部', roleText: '积极分子', points: 351, seconds: 14400, notes: 24 },
  { name: '张明远', branch: '文学院本科生党支部', roleText: '支部书记', points: 320, seconds: 9000, notes: 19 },
  { name: '何雨', branch: '马克思主义学院研究生支部', roleText: '积极分子', points: 298, seconds: 12600, notes: 21 },
  { name: '周明远', branch: '文学院', roleText: '群众', points: 276, seconds: 10800, notes: 15 },
  { name: '林知远', branch: '文学院本科生党支部', roleText: '党员', points: 268, seconds: 3120, notes: 27, isMe: true },
  { name: '孙可', branch: '历史学院本科生党支部', roleText: '党员', points: 240, seconds: 9600, notes: 12 },
  { name: '赵一鸣', branch: '文学院', roleText: '群众', points: 198, seconds: 7200, notes: 9 },
  { name: '吴桐', branch: '文学院本科生党支部', roleText: '积极分子', points: 176, seconds: 6000, notes: 8 }
]

const bookRank = [
  { title: '共产党宣言', count: 128 },
  { title: '乡土中国', count: 64 },
  { title: '红星照耀中国', count: 41 },
  { title: '可爱的中国', count: 23 },
  { title: '万历十五年', count: 18 }
]

function loadState() {
  const s = wx.getStorageSync('xh_mock')
  if (s && s.v === 1) return s
  const init = {
    v: 1,
    date: todayStr(),
    seconds: 1860,
    checked: false,
    streak: 6,
    liked: [],
    notes: [],
    shelf: { b1: 'reading', b2: 'done', b6: 'want' },
    progress: { b1: 3 },
    comments: []
  }
  wx.setStorageSync('xh_mock', init)
  return init
}

function saveState(s) {
  s.date = todayStr()
  wx.setStorageSync('xh_mock', s)
}

function allNotes() {
  const s = loadState()
  return s.notes.concat(baseNotes).map((n) => Object.assign({}, n, { liked: s.liked.indexOf(n._id) >= 0 }))
}

function userNotes() {
  const s = loadState()
  return s.notes
}

function getBook(id) {
  return books.filter((b) => b._id === id)[0] || books[0]
}

const actions = {
  'auth.login': () => ({ user: demoUser, needBind: false }),

  'auth.bind': (d) => {
    const u = Object.assign({}, demoUser, {
      name: d.name || demoUser.name,
      studentNo: d.studentNo || demoUser.studentNo,
      branch: d.branch || demoUser.branch,
      role: d.role || 'member'
    })
    return { user: u }
  },

  'home.get': () => ({
    user: demoUser,
    campaign,
    recommend: books.slice(0, 3),
    quote: {
      text: '我们从古以来，就有埋头苦干的人，有拼命硬干的人。',
      from: '鲁迅《中国人失掉自信力了吗》'
    },
    notes: allNotes().slice(0, 2)
  }),

  'book.list': (d) => {
    let list = books.slice()
    if (d.category && d.category !== '全部') list = list.filter((b) => b.category === d.category || b.sourceType === 'full')
    if (d.source && d.source !== 'all') list = list.filter((b) => b.sourceType === d.source)
    if (d.keyword) {
      const k = String(d.keyword).trim()
      list = list.filter((b) => (b.title + b.author + b.category).indexOf(k) >= 0)
    }
    return { list, total: list.length }
  },

  'book.detail': (d) => {
    const b = getBook(d.id)
    return {
      book: b,
      notes: allNotes().filter((n) => n.bookId === b._id).slice(0, 3),
      shelf: loadState().shelf[b._id] || '',
      progress: loadState().progress[b._id] || 0
    }
  },

  'book.chapter': (d) => {
    const b = getBook(d.bookId)
    const ch = b.chapters.filter((c) => c.idx === Number(d.idx))[0] || b.chapters[0]
    return { book: { _id: b._id, title: b.title }, chapter: ch, chapterCount: b.chapters.length }
  },

  'shelf.set': (d) => {
    const s = loadState()
    s.shelf[d.bookId] = d.state
    saveState(s)
    return { shelf: d.state }
  },

  'note.list': (d) => {
    let list = allNotes()
    if (d.tab === 'branch') list = list.filter((n) => n.branch === demoUser.branch)
    if (d.tab === 'featured') list = list.filter((n) => n.featured)
    return { list, total: list.length }
  },

  'note.detail': (d) => {
    const s = loadState()
    const n = allNotes().filter((x) => x._id === d.id)[0]
    return {
      note: n,
      comments: comments.concat(s.comments).filter((c) => c.noteId === d.id)
    }
  },

  'note.create': (d) => {
    const s = loadState()
    const id = 'n' + Date.now()
    const note = {
      _id: id,
      userId: demoUser._id,
      name: demoUser.name,
      roleText: demoUser.roleText,
      branch: demoUser.branch,
      bookId: d.bookId || '',
      bookTitle: d.bookTitle || '自由笔记',
      chapterTitle: d.chapterTitle || '',
      quote: d.quote || '',
      thought: d.thought || '',
      images: d.images || [],
      visibility: d.visibility || 'all',
      status: 'published',
      likeCount: 0,
      commentCount: 0,
      liked: false,
      featured: false,
      createdAt: new Date().toISOString()
    }
    s.notes.unshift(note)
    saveState(s)
    return { note, points: 5 }
  },

  'note.like': (d) => {
    const s = loadState()
    const i = s.liked.indexOf(d.id)
    if (i >= 0) s.liked.splice(i, 1)
    else s.liked.push(d.id)
    saveState(s)
    return { liked: i < 0 }
  },

  'note.comment': (d) => {
    const s = loadState()
    const c = {
      _id: 'c' + Date.now(),
      noteId: d.id,
      name: demoUser.name,
      text: d.content,
      createdAt: new Date().toISOString()
    }
    s.comments.push(c)
    saveState(s)
    return { comment: c }
  },

  'campaign.current': () => {
    const s = loadState()
    return Object.assign({}, campaign, { myProgress: s.progress.b1 || 3 })
  },

  'campaign.progress': (d) => {
    const s = loadState()
    s.progress.b1 = Number(d.chapterIdx)
    saveState(s)
    return { myProgress: s.progress.b1 }
  },

  'checkin.status': () => {
    const s = loadState()
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000)
      const key = todayStr(d)
      const checked = i === 0 ? s.checked : i !== 2
      days.push({ date: key, label: ['日', '一', '二', '三', '四', '五', '六'][d.getDay()], checked, today: i === 0 })
    }
    return {
      checked: s.checked,
      seconds: s.seconds,
      streak: s.streak,
      canCheckin: !s.checked && s.seconds >= 600,
      days,
      points: demoUser.points
    }
  },

  'checkin.report': (d) => {
    const s = loadState()
    const add = Math.min(Math.max(0, Number(d.seconds) || 0), 120)
    s.seconds += add
    saveState(s)
    return { seconds: s.seconds, points: Math.floor(s.seconds / 600) }
  },

  'checkin.do': () => {
    const s = loadState()
    if (s.checked) return { ok: false, message: '今天已经签过了' }
    if (s.seconds < 600) return { ok: false, message: '阅读满 10 分钟或写一篇笔记即可签到' }
    s.checked = true
    s.streak += 1
    saveState(s)
    return { ok: true, streak: s.streak, points: 2 }
  },

  'rank.list': (d) => {
    let list = rankBase.slice()
    if (d.range === 'week') list = list.map((x) => Object.assign({}, x, { points: Math.round(x.points * 0.42) }))
    if (d.range === 'month') list = list.map((x) => Object.assign({}, x, { points: Math.round(x.points * 0.76) }))
    list.sort((a, b) => b.points - a.points)
    list = list.map((x, i) => Object.assign({}, x, { rank: i + 1 }))
    const branches = {}
    list.forEach((x) => {
      const k = x.branch
      if (!branches[k]) branches[k] = { name: k, points: 0, people: 0 }
      branches[k].points += x.points
      branches[k].people += 1
    })
    const branchList = Object.keys(branches)
      .map((k) => ({ name: k, points: Math.round(branches[k].points / branches[k].people) }))
      .sort((a, b) => b.points - a.points)
    return { list, branches: branchList, books: bookRank }
  },

  'me.get': () => {
    const s = loadState()
    const mine = allNotes().filter((n) => n.userId === demoUser._id || n.name === demoUser.name)
    return {
      user: Object.assign({}, demoUser, { points: demoUser.points + Math.floor(s.seconds / 600) }),
      stats: {
        books: 12,
        notes: 27 + s.notes.length,
        reviews: 9,
        events: 5,
        seconds: s.seconds,
        days: s.streak,
        points: demoUser.points + Math.floor(s.seconds / 600)
      },
      shelf: Object.keys(s.shelf).map((id) => {
        const b = getBook(id)
        return { bookId: id, title: b.title, color: b.color, state: s.shelf[id] }
      }),
      notes: mine.slice(0, 5)
    }
  },

  'me.archive': () => {
    const s = loadState()
    return {
      term: '2026 秋季学期',
      period: '2026.09 — 2027.01',
      user: demoUser,
      stats: { books: 12, notes: 27 + s.notes.length, reviews: 9, events: 5, seconds: s.seconds, days: s.streak },
      books: ['共产党宣言', '乡土中国', '红星照耀中国', '万历十五年', '可爱的中国'],
      notes: [
        { title: '熟人社会还在，只是换了一种方式', book: '乡土中国', date: '2026-11-18' },
        { title: '“锁链”到底指什么', book: '共产党宣言', date: '2026-11-11' },
        { title: '读《可爱的中国》', book: '可爱的中国', date: '2026-10-29' }
      ]
    }
  },

  'admin.stats': () => ({
    pending: 3,
    todayNotes: 12,
    weekWriters: 28,
    branchRate: 72,
    branches: [
      { name: '文学院本科生党支部', rate: 82 },
      { name: '历史学院本科生党支部', rate: 74 },
      { name: '马克思主义学院研究生支部', rate: 61 },
      { name: '哲学学院本科生党支部', rate: 43 }
    ],
    queue: [
      { _id: 'q1', name: '赵一鸣', roleText: '群众', branch: '文学院', flag: '机审可疑', text: '……这段话的意思是不是说，制度设计本身就是一种权力的分配？我在实习的时候……' },
      { _id: 'q2', name: '孙可', roleText: '党员', branch: '历史学院', flag: '用户举报', text: '这本书的观点我不同意，作者明显带有偏见，建议学院不要推荐……' },
      { _id: 'q3', name: '何雨', roleText: '积极分子', branch: '马院', flag: '含外链', text: '推荐一个讲座，链接在评论区……' }
    ]
  }),

  'admin.auditNote': () => ({ ok: true }),

  'event.signup': () => ({ signed: true })
}

function call(action, data) {
  const fn = actions[action]
  if (!fn) return Promise.reject(new Error('未知接口：' + action))
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(fn(data || {}))
      } catch (e) {
        reject(e)
      }
    }, 80)
  })
}

module.exports = { call, demoUser, books }
