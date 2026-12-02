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
    excerpt: true,
    paras: [
      '至今一切社会的历史都是阶级斗争的历史。',
      '自由民和奴隶、贵族和平民、领主和农奴、行会师傅和帮工，一句话，压迫者和被压迫者，始终处于相互对立的地位，进行不断的、有时隐蔽有时公开的斗争，而每一次斗争的结局都是整个社会受到革命改造或者斗争的各阶级同归于尽。',
      '在过去的各个历史时代，我们几乎到处都可以看到社会完全划分为各个不同的等级，看到由各种社会地位构成的多级的阶梯。在古罗马，有贵族、骑士、平民、奴隶，在中世纪，有封建主、臣仆、行会师傅、帮工、农奴，而且几乎在每一个阶级内部又有一些特殊的阶层。',
      '从封建社会的灭亡中产生出来的现代资产阶级社会并没有消灭阶级对立。它只是用新的阶级、新的压迫条件、新的斗争形式代替了旧的。',
      '但是，我们的时代，资产阶级时代，却有一个特点：它使阶级对立简单化了。整个社会日益分裂为两大敌对的阵营，分裂为两大相互直接对立的阶级：资产阶级和无产阶级。',
      '从中世纪的农奴中产生了初期城市的城关市民；从这个市民等级中发展出最初的资产阶级分子。',
      '美洲的发现、绕过非洲的航行，给新兴的资产阶级开辟了新天地。东印度和中国的市场、美洲的殖民化、对殖民地的贸易、交换手段和一般商品的增加，使商业、航海业和工业空前高涨，因而使正在崩溃的封建社会内部的革命因素迅速发展。',
      '以前那种工业是不能满足随着新市场的扩大而增加的需求的。于是，工场手工业代替了这种工业。行会师傅被工业的中间等级排挤掉了；各种行业组织之间的分工随着各个作坊内部的分工的出现而消失了。',
      '但是，市场总是在扩大，需求总是在增加。甚至工场手工业也不再能满足需要了。于是，蒸汽和机器引起了工业生产的革命。现代大工业代替了工场手工业；工业中的百万富翁，一支一支产业大军的首领，现代资产者，代替了工业的中间等级。',
      '大工业建立了由美洲的发现所准备好的世界市场。世界市场使商业、航海业和陆路交通得到了巨大的发展。这种发展又反过来促进了工业的扩展，同时，随着工业、商业、航海业和铁路的扩展，资产阶级也在同一程度上发展起来，增加自己的资本，把中世纪遗留下来的一切阶级排挤到后面去。',
      '资产阶级在它已经取得了统治的地方把一切封建的、宗法的和田园诗般的关系都破坏了。它无情地斩断了把人们束缚于天然尊长的形形色色的封建羁绊，它使人和人之间除了赤裸裸的利害关系，除了冷酷无情的“现金交易”，就再也没有任何别的联系了。',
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
    excerpt: true,
    paras: [
      '朋友！中国是生育我们的母亲。你们觉得这位母亲可爱吗？我想你们是和我一样的见解，都觉得这位母亲是蛮可爱蛮可爱的。',
      '以言气候，中国处于温带，不十分热，也不十分冷，好像我们母亲的体温，不高不低，最适宜于孩儿们的偎依。',
      '以言国土，中国土地广大，纵横万数千里，好像我们母亲是一个身体魁大、胸宽背阔的妇人，不像日本姑娘那样苗条瘦小。',
      '中国许多有名的崇山大岭，长江巨河，以及大小湖泊，岂不象征着我们母亲丰满坚实的肥肤上之健美的肉纹和肉窝？',
      '中国土地的生产力是无限的；地底蕴藏着未开发的宝藏也是无限的；废置而未曾利用起来的天然力，更是无限的，这又岂不象征着我们的母亲，保有着无穷的乳汁，无穷的力量，以养育她四万万的孩儿？我想世界上再没有比她养得更多的孩子的母亲吧。',
      '至于说到中国天然风景的美丽，我可以说，不但是雄巍的峨嵋，妩媚的西湖，幽雅的雁荡，与夫“秀丽甲天下”的桂林山水，可以傲睨一世，令人称羡；其实中国是无地不美，到处皆景，自城市以至乡村，一山一水，一丘一壑，只要稍加修饰和培植，都可以成流连难舍的胜景。',
      '这好像我们的母亲，她是一个天姿玉质的美人，她的身体的每一部分，都有令人爱慕之美。中国海岸线之长而且弯曲，照现代艺术家说来，这象征我们母亲富有曲线美吧。',
      '朋友！母亲躲到一边去哭泣了，哭得伤心得很呀！她似乎在骂着：“难道我四亿七千万的孩子，都是白生了吗？难道他们真像着了魔的狮子，一天到晚地睡着不醒吗？难道他们不知道用自己伟大的团结力量，去与残害母亲、剥削母亲的敌人斗争吗？”',
      '不错，目前的中国，固然是江山破碎，国弊民穷，但谁能断言，中国没有一个光明的前途呢？不，决不会的，我们相信，中国一定有个可赞美的光明前途。',
      '到那时，中国的面貌将会被我们改造一新。所有贫穷和灾荒，混乱和仇杀，饥饿和寒冷，疾病和瘟疫，迷信和愚昧，以及那慢性的杀灭中国民族的鸦片毒物，这些等等都是帝国主义带给我们可憎的赠品，将来也要随着帝国主义的赶走而离去中国了。',
      '朋友，我相信，到那时，到处都是活跃跃的创造，到处都是日新月异的进步，欢歌将代替了悲叹，笑脸将代替了哭脸，富裕将代替了贫穷，康健将代替了疾苦，智慧将代替了愚昧，友爱将代替了仇杀，生之快乐将代替了死之悲哀，明媚的花园，将代替了凄凉的荒地！',
      '这么光荣的一天，决不在辽远的将来，而在很近的将来，我们可以这样相信的，朋友！'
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

  if (event.action === 'reset') {
    const targets = [
      'notes',
      'comments',
      'likes',
      'shelves',
      'dailyStats',
      'checkins',
      'pointsLogs',
      'signups',
      'reports',
      'auditLogs',
      'campaignProgress'
    ]
    const removed = {}
    for (const name of targets) {
      let n = 0
      while (true) {
        const res = await db.collection(name).limit(100).get().catch(() => ({ data: [] }))
        if (!res.data.length) break
        for (const doc of res.data) {
          await db.collection(name).doc(doc._id).remove().catch(() => {})
        }
        n += res.data.length
        if (n > 5000) break
      }
      removed[name] = n
    }

    const users = await db.collection('users').limit(1000).get()
    for (const u of users.data) {
      await db.collection('users').doc(u._id).update({ data: { points: 0, totalSeconds: 0 } })
    }
    return { code: 0, data: { removed, users: users.data.length } }
  }

  if (event.action === 'patchUser') {
    const openid = String(event.openid || '')
    if (!openid) return { code: 400, message: '缺少 openid' }
    const res = await db.collection('users').where({ openid }).limit(1).get()
    if (!res.data.length) return { code: 404, message: '用户不存在' }
    const patch = Object.assign({}, event.data || {})
    if (patch.role) patch.roleText = patch.role === 'admin' ? '管理员' : patch.role === 'secretary' ? '支部书记' : patch.roleText || ''
    await db.collection('users').doc(res.data[0]._id).update({ data: patch })
    return { code: 0, data: { ok: true } }
  }

  if (event.action === 'grant') {
    const studentNo = String(event.studentNo || '')
    const role = ['secretary', 'admin'].indexOf(event.role) >= 0 ? event.role : 'admin'
    const res = await db.collection('users').where({ studentNo }).limit(1).get()
    if (!res.data.length) return { code: 404, message: '用户不存在，请先在小程序里绑定' }
    await db.collection('users').doc(res.data[0]._id).update({
      data: { role, roleText: role === 'admin' ? '管理员' : '支部书记' }
    })
    return { code: 0, data: { ok: true, name: res.data[0].name, role } }
  }

  if (event.action === 'chapters') {
    const all = await db.collection('chapters').limit(1000).get()
    for (const c of all.data) {
      await db.collection('chapters').doc(c._id).remove()
    }
    let n = 0
    for (const c of CHAPTERS) {
      await db.collection('chapters').add({ data: Object.assign({}, c, { createdAt: new Date() }) })
      n++
    }
    return { code: 0, data: { chapters: n } }
  }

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
