const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

/**
 * 初始化数据。部署后在云开发控制台「云函数 - seed - 测试」里传：
 * { "key": "替换成你的初始化口令", "action": "init" }
 * 已存在的同名书目会跳过，不会重复插入。
 */
const BOOKS = [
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
    intro: '贯穿全书的基本思想，是每一历史时代的经济生产以及必然由此产生的社会结构，是该时代政治的和精神的历史的基础。',
    color: 'c1',
    weight: 100,
    status: 'online',
    noteCount: 0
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
    intro: '从基层上看去，中国社会是乡土性的。作者用「差序格局」「礼治秩序」等概念解释中国基层社会。',
    color: 'c2',
    weight: 80,
    status: 'online',
    noteCount: 0
  },
  {
    _id: 'b3',
    title: '红星照耀中国',
    author: '埃德加·斯诺',
    publisher: '人民文学出版社',
    year: 2016,
    isbn: '978-7-02-011306-3',
    category: '党史',
    sourceType: 'index',
    sourceNote: '仅提供书目信息，不上架全文。',
    intro: '一个外国记者在 1936 年进入陕北苏区，记录下红军、窑洞与普通士兵的日常。',
    color: 'c3',
    weight: 70,
    status: 'online',
    noteCount: 0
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
    weight: 60,
    status: 'online',
    noteCount: 0
  }
]

const CHAPTERS = [
  {
    bookId: 'b1',
    idx: 1,
    title: '资产者和无产者',
    minutes: 12,
    paras: [
      '至今一切社会的历史都是阶级斗争的历史。',
      '自由民和奴隶、贵族和平民、领主和农奴、行会师傅和帮工，一句话，压迫者和被压迫者，始终处于相互对立的地位，进行不断的、有时隐蔽有时公开的斗争。',
      '无产者在这个革命中失去的只是锁链。他们获得的将是整个世界。',
      '过去的一切运动都是少数人的，或者为少数人谋利益的运动。无产阶级的运动是绝大多数人的，为绝大多数人谋利益的独立的运动。'
    ]
  },
  {
    bookId: 'b1',
    idx: 2,
    title: '无产者和共产党人',
    minutes: 14,
    paras: [
      '共产党人不是同其他工人政党相对立的特殊政党。',
      '他们没有任何同整个无产阶级的利益不同的利益。',
      '在无产者不同的民族的斗争中，共产党人强调和坚持整个无产阶级共同的不分民族的利益。'
    ]
  },
  { bookId: 'b1', idx: 3, title: '社会主义的和共产主义的文献', minutes: 18, paras: ['反动的社会主义、保守的或资产阶级的社会主义、批判的空想的社会主义和共产主义。'] },
  { bookId: 'b1', idx: 4, title: '共产党人对各种反对党派的态度', minutes: 9, paras: ['共产党人为工人阶级的最近的目的和利益而斗争，但是他们在当前的运动中同时代表运动的未来。'] },
  {
    bookId: 'b4',
    idx: 1,
    title: '可爱的中国',
    minutes: 11,
    paras: [
      '朋友！中国是生育我们的母亲。',
      '你们觉得这位母亲可爱吗？我想你们是和我一样的见解，都觉得这位母亲是蛮可爱蛮可爱的。',
      '以言气候，中国处于温带，不十分热，也不十分冷，好像我们母亲的体温，最适宜于孩儿们的偎依。'
    ]
  }
]

const COLLECTIONS = [
  'users',
  'books',
  'chapters',
  'notes',
  'comments',
  'likes',
  'shelves',
  'dailyStats',
  'checkins',
  'pointsLogs',
  'campaigns',
  'campaignTopics',
  'campaignProgress',
  'events',
  'signups',
  'reports',
  'auditLogs',
  'config'
]

async function ensureCollections() {
  let created = 0
  for (const name of COLLECTIONS) {
    try {
      await db.createCollection(name)
      created++
    } catch (e) {
      // 已存在会报错，忽略
    }
  }
  return created
}

exports.main = async (event) => {
  const key = process.env.SEED_KEY || 'xinhuo-seed'
  if (event.key !== key) return { code: 403, message: '口令不正确' }

  const createdCollections = await ensureCollections()

  let books = 0
  for (const b of BOOKS) {
    const exists = await db.collection('books').doc(b._id).get().catch(() => null)
    if (exists && exists.data) continue
    await db.collection('books').add({
      data: Object.assign({}, b, { createdAt: new Date() })
    })
    books++
  }

  let chapters = 0
  const chCount = await db.collection('chapters').count()
  if (chCount.total === 0) {
    for (const c of CHAPTERS) {
      await db.collection('chapters').add({ data: Object.assign({}, c, { createdAt: new Date() }) })
      chapters++
    }
  }

  let campaign = false
  const cCount = await db.collection('campaigns').count()
  if (cCount.total === 0) {
    const add = await db.collection('campaigns').add({
      data: {
        title: '《共产党宣言》四章共读',
        bookId: 'b1',
        bookTitle: '共产党宣言',
        startAt: '2026-11-15',
        endAt: '2026-12-15',
        leader: '张明远',
        leaderTitle: '文学院本科生党支部书记',
        intro: '四章，四周，一次线下分享会。',
        joined: 0,
        chapterCount: 4,
        branchRate: 0,
        status: 'active',
        createdAt: new Date()
      }
    })
    await db.collection('campaignTopics').add({
      data: {
        campaignId: add._id,
        week: 3,
        title: '“每个人的自由发展是一切人的自由发展的条件”——你怎么理解这句话？',
        noteCount: 0,
        commentCount: 0,
        createdAt: new Date()
      }
    })
    await db.collection('events').add({
      data: {
        campaignId: add._id,
        title: '读《宣言》：今天我们怎么谈“解放”',
        startAt: '2026-12-12T19:00:00+08:00',
        time: '12 月 12 日（周五）19:00',
        place: '文科楼 302',
        capacity: 40,
        signupCount: 0,
        createdAt: new Date()
      }
    })
    campaign = true
  }

  return { code: 0, data: { books, chapters, campaign, createdCollections } }
}
