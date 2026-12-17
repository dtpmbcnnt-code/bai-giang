/* =========================================================
   语法与文化 · DỮ LIỆU BÀI TRÌNH CHIẾU
   ---------------------------------------------------------
   Nhóm chỉ cần sửa tệp này và thay media trong thư mục media/.
   Không cần đụng vào js/app.js.

   Quy ước:
   - Giá trị null hoặc "" = chưa có. Chế độ trình chiếu tự ẩn,
     chế độ soạn thử (?mode=preview) báo thiếu bằng khung đỏ.
   - Trong văn bản, bọc chữ cần nhấn mạnh bằng [[ ]], ví dụ: 我[[把]]书看完了。
   - Mỗi lần đổi cấu trúc chặng, tăng "version" để tiến độ đã lưu
     của bản cũ không lẫn sang bản mới.
   ========================================================= */
window.DECK = {
  version: "v0.2-2026-12-16",

  meta: {
    title: "语法与文化",
    subtitle: "语言与文化",
    org: "ULIS",
    presenters: []            // ví dụ: ["……", "……"] – để trống thì không hiện
  },

  /* ---------- Video mở đầu (Google Flow) ----------
     mode "full"  : một video hoàn chỉnh → điền full: "media/intro/intro-final.mp4"
     mode "clips" : danh sách clip phát nối tiếp → điền clips
     Hết video sẽ chuyển sang bản đồ bằng ánh sáng dịu. */
  intro: {
    mode: "clips",
    full: null,
    clips: [
      { src: "media/intro/scene1-draft.mp4", title: "相遇在ULIS", draft: true }
      // { src: "media/intro/scene2.mp4", title: "穿越时空之门" },
      // { src: "media/intro/scene3.mp4", title: "六境之旅" }
    ],
    poster: null,             // ảnh chờ khi chưa có/không phát được video
    endsOnMap: false          // true nếu cảnh cuối đã diễn hoạt đường đi trên bản đồ
  },

  /* ---------- Video tạm biệt ---------- */
  outro: { src: null, poster: null },

  /* ---------- Tiểu tiên nữ (ảnh PNG/WebP đã tách nền) ---------- */
  fairy: { image: "media/fairy/tien-nu.png" },   // bản đã tách nền từ ảnh gốc media/fairy/tien-nu-goc.webp

  /* ---------- Bản đồ ----------
     Tranh nền (nếu có) dùng chung hệ toạ độ viewBox 1600 × 900 với
     đường đi và sáu điểm bấm. Khi đổi tranh, sửa "route" và "point". */
  map: {
    image: null,              // ví dụ: "media/map/ban-do.jpg" (16:9)
    viewBox: [0, 0, 1600, 900],
    route: [
      [90, 470], [230, 360], [400, 300], [610, 240], [820, 270], [1040, 330], [1250, 290],
      [1440, 380], [1470, 520], [1400, 620], [1250, 650], [1040, 610], [820, 690], [600, 640],
      [400, 660], [220, 760], [110, 820]
    ]
  },

  /* ---------- Sáu chặng ----------
     art  : hoạ tiết đứng cạnh điểm chặng trên bản đồ (w = bề rộng px ở sân khấu 1920)
     hero : ảnh lớn ở trang mở chương; style là vị trí CSS (right/bottom/height)
     Loại bước (type):
       chapter    – trang mở chương        { title, subtitle }
       text       – khái niệm / phân tích   { heading, body }
       example    – ví dụ 例句/语境/分析    { text, gloss, context, analysis, source }
       compare    – đối chiếu hai cột        { heading, left:{title,items[]}, right:{title,items[]} }
       discussion – câu hỏi thảo luận        { question }
       video      – video trong chặng        { src, title }
       game       – trò chơi QR              { gameId }
       summary    – tiểu kết                 { heading, points[] }
     Có thể bỏ, lặp hoặc đổi thứ tự các bước. Mục "sample: true" chỉ
     hiện ở chế độ soạn thử để minh hoạ bố cục, không bao giờ lên trình chiếu. */
  regions: [
    { id: "r1", label: "第一站", title: "汉语构词方式与文化", point: [400, 300],
      art: { src: "media/decor/nui-song-mai.png", w: 200 },
      hero: { src: "media/decor/la-sen-phai.png", style: "right:20px;bottom:0;height:1000px" },
      steps: [
        // Nguồn: Drive/Phần 1/Nội dung Ngữ pháp và văn hóa 1.docx (đọc 17/12/2026). Giữ nguyên chữ của nhóm.
        { id: "r1-cover", type: "chapter", title: null, subtitle: null },
        { id: "r1-outline", type: "outline", heading: "本站内容", items: [
          "一、联合式复合词与汉民族的辩证思维",
          "二、词素顺序与汉民族的道德观念",
          "三、敬语与谦辞的构词",
          "四、亲属称谓的构词"
        ] },

        // 一、联合式复合词
        { id: "r1-1-intro", type: "text", heading: "一、联合式复合词与汉民族的辩证思维",
          body: "中国从《周易》起就有了朴素的辩证思维，提出阴阳、刚柔、动静、进退、内外、盈虚等对立概念。这种思维也反映在语言上，[[联合式复合词]]就是典型的表现。" },

        { id: "r1-1-1", type: "words", kicker: "1.1", tag: "联合式复合词", heading: "并列式复合词",
          def: "由两个相同或相类的词素构成。",
          items: [
            { big: "场所 = 场 + 所", note: "“场”和“所”都指地方，合起来泛指活动的地方。" },
            { big: "编导 = 编 + 导", note: "“编”指编剧，“导”指导演，合起来指整个创作工作。" },
            { big: "山川 = 山 + 川", note: "一山一水，合起来指大地河山。" },
            { big: "喜怒哀乐 = 喜 + 怒 + 哀 + 乐", note: "人的四种基本情绪，缺一不可，共同构成完整的情感系统。" }
          ] },
        { id: "r1-1-1-c", type: "notes", kicker: "1.1", tag: "并列式复合词", heading: "同类词与文化内涵",
          blocks: [
            { label: "同类词", text: "天地、日月、江山、跑跳、哭闹、岁月、机智、勇敢、父母、夫妻" },
            { label: "文化内涵", text: "(1) 整体观与平衡观：对举合一，由个别到一般，整体把握事物。\n(2) 人伦秩序：“父母”“夫妻”等词不仅指两个人，还隐含双方的责任与义务。" }
          ] },

        // Tài liệu gốc ghi tiêu đề mục này là “1. 得失2反义对立式复合词” (có vẻ lỗi gõ) → hiển thị “1.2”
        { id: "r1-1-2", type: "words", kicker: "1.2", tag: "联合式复合词", heading: "反义对立式复合词",
          def: "由两个相反相对的词素构成，二者同属一个更大的意义范畴。",
          items: [
            { big: "长短 = 长 + 短", note: "“长短”属长度范畴。" },
            { big: "好坏 = 好 + 坏", note: "“好坏”属性质范畴。" },
            { line: "具体义两两对立，范畴义相辅相成。" }
          ] },
        // Tách trang 18/12 (chữ ×1,2 không đủ chỗ cho cả 5 mục)
        { id: "r1-1-2b", type: "words", kicker: "1.2", tag: "联合式复合词", heading: "反义对立式复合词",
          items: [
            { big: "阴阳 = 阴 + 阳", note: "阳代表刚强、上升，阴代表柔弱、下降，二者是万物变化的根源。" },
            { big: "祸福 = 祸 + 福", note: "祸与福可以相互转化。" }
          ] },
        { id: "r1-1-2-c", type: "notes", kicker: "1.2", tag: "反义对立式复合词", heading: "同类词与文化内涵",
          blocks: [
            { label: "同类词", text: "形体：大小、粗细\n时间：早晚、迟早、始终\n性质：吉凶、缓急、轻重\n其他：生死、得失、是非、荣辱" },
            { label: "文化内涵", text: "(1) 中庸之学。表述事物时喜欢顾及矛盾的两端，显示对总体的均衡把握：说“是”，要连“非”也搭上；说“方”，不忘“圆”的存在。\n(2) 阴阳哲学与辩证统一。" }
          ] },

        // Video Phần 1 (Drive: “Video phan Cau tao tu va van hoa.mp4”, tải 17/12/2026). Mai chốt: phát sau mục 1.2.
        { id: "r1-video", type: "video", src: "media/video/phan1-cau-tao-tu.mp4", drive: "1csfcR_IfX929Vfu-ZZqBe-NM291CTT4q", title: "请大家看一个关于汉语构词方式与文化的视频" },

        { id: "r1-1-3", type: "words", kicker: "1.3", tag: "联合式复合词", heading: "偏义复合词",
          def: "两个词素各有实义，但构成复合词后词义倚轻倚重：一实一虚，一重一轻。",
          items: [
            { big: "风雨 = 风 + [[雨]]", note: "重在“雨”。" },
            { big: "忘记 = [[忘]] + 记", note: "重在“忘”，“记”只作陪衬。" },
            { big: "动静 = [[动]] + 静", note: "重在“动”。（听听外面有什么动静）" }
          ] },
        { id: "r1-1-3-c", type: "notes", kicker: "1.3", tag: "偏义复合词", heading: "同类词与文化内涵",
          blocks: [
            { label: "同类词", text: "国家、窗户、缓急、利害、好歹、质量" },
            { label: "文化内涵", text: "(1) 意义有主有次，形式上却保持对称、均衡。\n(2) 谈到不好的事物时，意义常偏向坏的一面，好的一面只作陪衬，表达更委婉。" }
          ] },

        // 二、词素顺序
        { id: "r1-2", type: "words", kicker: "二", tag: "词素顺序", heading: "词素顺序与汉民族的道德观念",
          def: "联合式复合词中两个词素的先后顺序，深受民族文化的影响。",
          items: [
            { big: "师生 = [[师]] + 生", note: "尊者在前。" },
            { big: "父子 = [[父]] + 子", note: "长者在前。" },
            { big: "岁月 = [[岁]] + 月", note: "大的时间单位在前。" },
            { big: "忠孝 = [[忠]] + 孝", note: "“忠”在“孝”前，反映儒家对国家忠诚的重视。" }
          ] },
        { id: "r1-2-c", type: "notes", kicker: "二", tag: "词素顺序", heading: "同类词与文化内涵",
          blocks: [
            { label: "同类词", text: "尊卑之分　君臣、贵贱、上下、官兵、师徒、主仆、朝野\n长幼之分　父子、母子、婆媳、祖孙、老幼、叔侄、兄弟\n主从之分　主次、纲目、本末、公私、城乡\n大小之分　都市、国家、斤两、分秒、岁月\n美丑之分　是非、好坏、善恶、真假、功过、盛衰、存亡\n先后之分　古今、朝暮、昼夜、前后",
              // 18/12: Mai nhờ thêm pinyin nhỏ trên đầu chữ (Claude ghi âm, nhóm nên soát lại)
              pinyin: {"尊卑之分": "zūn bēi zhī fēn", "君臣": "jūn chén", "贵贱": "guì jiàn", "上下": "shàng xià", "官兵": "guān bīng", "师徒": "shī tú", "主仆": "zhǔ pú", "朝野": "cháo yě", "长幼之分": "zhǎng yòu zhī fēn", "父子": "fù zǐ", "母子": "mǔ zǐ", "婆媳": "pó xí", "祖孙": "zǔ sūn", "老幼": "lǎo yòu", "叔侄": "shū zhí", "兄弟": "xiōng dì", "主从之分": "zhǔ cóng zhī fēn", "主次": "zhǔ cì", "纲目": "gāng mù", "本末": "běn mò", "公私": "gōng sī", "城乡": "chéng xiāng", "大小之分": "dà xiǎo zhī fēn", "都市": "dū shì", "国家": "guó jiā", "斤两": "jīn liǎng", "分秒": "fēn miǎo", "岁月": "suì yuè", "美丑之分": "měi chǒu zhī fēn", "是非": "shì fēi", "好坏": "hǎo huài", "善恶": "shàn è", "真假": "zhēn jiǎ", "功过": "gōng guò", "盛衰": "shèng shuāi", "存亡": "cún wáng", "先后之分": "xiān hòu zhī fēn", "古今": "gǔ jīn", "朝暮": "zhāo mù", "昼夜": "zhòu yè", "前后": "qián hòu"} },
            { label: "文化内涵", text: "尊卑有别、长幼有序的伦理观念凝固在词语中，词素顺序因而成为一种“文化语法”。" }
          ] },

        // 三、敬语与谦辞
        { id: "r1-3", type: "words", kicker: "三", tag: "敬语与谦辞", heading: "敬语与谦辞的构词",
          def: "用于抬高对方的词语叫敬语，用于降低自己的词语叫谦辞。",
          items: [
            { big: "令尊 ↔ 家父", note: "都指父亲。称对方的父亲用“令”，称自己的父亲用“家”。" },
            { big: "贵姓 ↔ 拙作", note: "“贵”抬高对方，“拙”降低自己。" }
          ] },
        { id: "r1-3-c", type: "notes", kicker: "三", tag: "敬语与谦辞", heading: "同类词与文化内涵",
          blocks: [
            { label: "敬语", text: "您、贵庚、府上、光临" },
            { label: "谦辞", text: "鄙人、寒舍、犬子、拜读" },
            { label: "文化内涵", text: "中国人重“礼”文化。抬高别人、降低自己，以维护人际关系的和谐与秩序。" }
          ] },

        // 四、亲属称谓
        { id: "r1-4", type: "words", kicker: "四", tag: "亲属称谓", heading: "亲属称谓的构词", cols: 3,
          def: "汉语亲属称谓通过不同的构词语素，区分父系与母系、长与幼。",
          items: [
            { big: "外公 ↔ 爷爷", note: "“外”表示母系，父系称“爷爷”，不加“外”。" },
            { big: "堂兄 ↔ 表哥", note: "父亲兄弟的子女称“堂”，其他亲戚的子女称“表”。" },
            { big: "伯 ↔ 叔", note: "都是父亲的兄弟，“伯”比父亲大，“叔”比父亲小。英语只说 uncle。" }
          ] },
        { id: "r1-4-c", type: "notes", kicker: "四", tag: "亲属称谓", heading: "同类词与文化内涵",
          blocks: [
            { label: "同类词", text: "外婆、外孙、堂妹、表姐、舅舅、姑姑、姨妈" },
            { label: "文化内涵", text: "宗法观念重父系，内外有别、长幼有序。" }
          ] },

        // Trắc nghiệm (tài liệu ghi “Gợi ý câu hỏi trắc nghiệm”). Bấm một lần để hiện đáp án và 解析.
        // Trò chơi trực tiếp (thay 5 trang trắc nghiệm, Mai chốt 17/12). Mất mạng → tự thành trắc nghiệm bấm-hiện-đáp-án.
        { id: "r1-game", type: "live", title: "第一站 · 小测验", limit: 20, questions: [
            { question: "“父子”“师生”两个词中，词素的先后顺序体现了什么文化观念？", options: ["男女平等", "尊卑有别、长幼有序", "先易后难", "内外有别"], answer: 1,
              explain: "长者、尊者在前，伦理观念凝固在词序中。" },
            { question: "“阴阳”“祸福”这类反义对立式复合词，主要体现了哪种思维？", options: ["等级观念", "宗法观念", "阴阳哲学与辩证统一", "集体主义"], answer: 2,
              explain: "对立的两面合为一体，可以相互转化。" },
            { question: "下面哪个词是偏义复合词？", options: ["忘记", "山川", "父母", "大小"], answer: 0,
              explain: "“忘记”的意义只在“忘”，“记”只作陪衬。" },
            { question: "跟别人聊天，问候对方的父亲，礼貌的说法是：", options: ["家父", "令尊", "犬子", "鄙人"], answer: 1,
              explain: "“令”抬高对方，“家”用于自己。抬高别人、降低自己，体现中国人重“礼”。" },
            { question: "“外公”“外婆”中的“外”，体现了什么文化观念？", options: ["住得很远", "不是亲人", "年纪大", "宗法观念重父系，内外有别"], answer: 3,
              explain: "父系称“爷爷、奶奶”，不加“外”；母系加“外”。" }
          ] }
      ] },
    { id: "r2", label: "第二站", title: "汉语句法与文化", point: [820, 270],
      art: { src: "media/decor/nui-song-mai.png", w: 200 },
      hero: { src: "media/decor/canh-hoa-phai.png", style: "right:0;bottom:60px;height:960px" },
      steps: [
        // Nguồn: Drive/Phần 2/Google Docs “Phần 2 (Cú pháp tiếng Hán và văn hoá Trung Quốc)” (đọc 18/12/2026).
        // Giữ nguyên chữ của nhóm; [[…]] = chữ nhóm in đậm. Video đều là link ngoài → để trống (src: null), link ghi ở `link` để thêm sau.
        { id: "r2-cover", type: "chapter", title: null, subtitle: null },
        { id: "r2-outline", type: "outline", heading: "本站内容", items: [
          "2.1　语序背后的语义观",
          "2.2　流水句与重时间的逻辑思维",
          "2.3　文化逻辑与句式变换"
        ] },

        // 2.1 语序背后的语义观
        { id: "r2-1-intro", type: "text", heading: "2.1 语序背后的语义观",
          body: "[[语序]]和[[虚词]]是汉语语法的最大特点。因汉语最小语法单位[[缺乏足够的形式区别特征]]，所以[[语序]]成为最重要的语法手段之一。语序的变化不仅改变语意的轻重强弱，还可能改变整个句式，甚至使意思完全不同。汉语的语意重心一般落在后面的成分上。" },
        { id: "r2-1-ex", type: "words", kicker: "2.1", tag: "语序背后的语义观", heading: "例句", cols: 1,
          items: [
            { big: "例1：屡战屡败 ↔ 屡败屡战" },
            { big: "例2：来客人了 ↔ 客人来了" },
            { line: "汉语的语意重心一般落在后面的成分上。" }
          ] },
        // 18/12: nhóm đã tải đủ 6 video lên Drive/Phần 2 → đã gắn tệp; trường link giữ lại để đối chiếu nguồn.
        { id: "r2-v1", type: "video", src: "media/video/phan2-v1.mp4", drive: "1vIQv9FZ3AD17u7vs1CkFxqzrIoLYBLaM", title: "例1：“屡战屡败”-“屡败屡战”",
          link: "https://haokan.baidu.com/v?vid=877871836593036997&pd=pcshare&hkRelaunch=p1%3Dpc%26p2%3Dvideoland%26p3%3Dshare_input" },
        { id: "r2-v2", type: "video", src: "media/video/phan2-v2.mp4", drive: "1Rk4gt56kajC3uasxZfbGUGd9y3xQgunA", title: "例2：“来客人了”与“客人来了”",
          link: "https://youtu.be/wjdwU208xI4?si=6DKP2PXWMEmR8pFI" },
        { id: "r2-1-sem", type: "words", kicker: "2.1", tag: "语序背后的语义观", heading: "表层语序与语义层", cols: 2, defLabel: "分析",
          def: "分析搭配不能只看表层语序，须深入[[语义层]]考察“左邻右舍”，厘清[[语义性质、语义地位、语义关系]]。",
          items: [
            { line: "例如：“我喝醉了酒”与“我喝光了酒”表层结构相同" },
            { big: "我喝[[醉]]了酒", note: "前者补语“醉”说明主语“我”" },
            { big: "我喝[[光]]了酒", note: "后者“光”说明宾语“酒”" }
          ] },
        { id: "r2-v3", type: "video", src: "media/video/phan2-v3.mp4", drive: "12wAIZYYBZcvjGO2gY5VN_C5zs8yDFjyp", title: "第一次学中文语法 #老外学中文", link: "https://youtu.be/uE-HD5VEC7g?si=_V_3V8ugMc7xfhMp" },
        { id: "r2-v4", type: "video", src: "media/video/phan2-v4.mp4", drive: "18O725Rz3dUdLBlzHyoU7KsvRI1qY0XaN", title: "真没想到 #老外学中文 #方便", link: "https://youtu.be/lG7dx_xoJRI?si=81n-QxWJSXS57PoK" },

        // 2.2 流水句与重时间的逻辑思维
        { id: "r2-2-intro", type: "text", heading: "2.2 流水句与重时间的逻辑思维",
          body: "汉语叙事时，句法先后与民族思维高度同步——分句按事情发生的[[先后时间]]呈[[线性排列]]，[[无严格语法形式限定]]，构成[[流水句]]，契合汉民族“顺其自然、按部就班”的思维模式。" },
        // Bảng 4 hàng tách 2 trang để giữ cỡ chữ lớn
        { id: "r2-2-tab1", type: "table", kicker: "2.2", tag: "流水句与重时间的逻辑思维", heading: "中西句法对比（一）",
          cols: ["对比维度", "西方语言（以英语为代表）", "汉语"],
          rows: [
            ["透视与思维", "[[焦点透视]]，重[[空间立体关系]]", "[[散点透视]]，重[[时间先后之序]]"],
            ["句法骨架", "[[动词叠加式]]：单一[[限定动词]]作核心（与主语在人称、数上一致），其余动词用[[非限定形式]]", "[[流水句]]：动词无形态变化，分句按事理线性平铺、自然流淌"]
          ] },
        { id: "r2-2-tab2", type: "table", kicker: "2.2", tag: "流水句与重时间的逻辑思维", heading: "中西句法对比（二）",
          cols: ["对比维度", "西方语言（以英语为代表）", "汉语"],
          rows: [
            ["连接依据", "依靠显性形式标记（连词、关系词等）", "依靠[[语义关系]]与事理逻辑"],
            ["分析与界限", "[[主谓宾]]结构分析适用、层级分明", "对口语神韵句常显[[捉襟见肘]]；[[单复句界限与类型]]难以泾渭分明"]
          ] },
        // Tài liệu: “Video ngắn so sánh sự khác biệt cốt lõi trong tư duy sắp xếp trật tự câu giữa tiếng Trung và tiếng Anh.” — chỉ lấy đến 1:12 (tệp nhóm tải lên Drive 18/12 đã cắt sẵn, dài 1:12)
        { id: "r2-v5", type: "video", src: "media/video/phan2-v5.mp4", drive: "1NsZ80S38HcqRFLSRrYmMumCaFUwjgr8u", title: "英语句子总是写错顺序是什么原因", clipEnd: "1:12",
          link: "https://www.rednote.com/discovery/item/6a7993f50000000025014175?source=webshare&xhsshare=pc_web&xsec_token=ABlyfMh3kfdvQBdiNaQEajElGJaH_06YOZH0kPA-K44gI=&xsec_source=pc_share" },
        // Tài liệu: “Video hài”
        { id: "r2-v6", type: "video", src: "media/video/phan2-v6.mp4", drive: "1Thhut6vN25GBjOb8GRXXmGPHcI__Deqh", title: "秒懂“造句逻辑”", link: "https://youtu.be/8KaafsuCF9c?si=X6v56YZhtnFbqpqh" },

        // 2.3 文化逻辑与句式变换
        { id: "r2-3-1", type: "words", kicker: "2.3", tag: "文化逻辑与句式变换", heading: "文化逻辑与句式变换", cols: 1, defLabel: "文化基础",
          def: "汉语语序的灵活性同样体现在句式的变换与重组上，这与汉民族的[[整体性]]与[[情感化思维]]密切相关。",
          items: [
            { line: "[[倒装句与“话题优先”逻辑：]]汉语可灵活将[[话题提前]]以突出信息焦点。" },
            { big: "我们已经解决了这个问题。" },
            { big: "→ [[这个问题]]，我们已经解决了。" }
          ] },
        { id: "r2-3-2", type: "words", kicker: "2.3", tag: "文化逻辑与句式变换", heading: "“是……的”句", cols: 1,
          items: [
            { big: "我是[[在河内]]出生的。", note: "已知“我出生了”，句子的焦点是地点“在河内”，说法含蓄，通过强调焦点来传递信息。" }
          ] }
      ] },
    { id: "r3", label: "第三站", title: "汉语特殊句式", point: [1250, 290],
      art: { src: "media/decor/nui-song-mai.png", w: 200 },
      hero: { src: "media/decor/nui-song.png", style: "right:0;bottom:0;height:1080px" },
      steps: [
        // Nguồn: Drive/Phần 3/Google Docs “Kiểu câu đặc thù trong tiếng Hán - Hằng” (bản sửa 17/12 20:38, đọc 18/12/2026).
        // Nhóm chia 11 slide; ở đây tách nhỏ hơn để giữ chữ lớn. 4 bảng trong tài liệu là ảnh → đã chép lại thành chữ.
        // Giữ nguyên chữ và dấu câu của nhóm; [[…]] = chữ nhóm in đậm.
        { id: "r3-cover", type: "chapter", title: null, subtitle: null },
        { id: "r3-outline", type: "outline", heading: "本站内容", items: [
          "3.1　汉语特殊句式的概念与特点",
          "3.2　汉语特殊句式的分类",
          "3.3　把字句的结构与用法",
          "3.4　“是……的”句的结构与用法",
          "3.5　总结：“把”字句与“是……的”句"
        ] },

        // Slide 1
        { id: "r3-1a", type: "text", heading: "一、什么是汉语特殊句式？",
          body: "汉语特殊句式是指在汉语中具有特殊结构形式和表达特点的句子。与一般的主谓句相比，这些句式在语序、句子成分的安排以及表达方式上具有一定的特殊性。\n\n它们不仅能够表达基本的意思，还可以突出动作的对象、结果、状态以及说话人的表达重点。" },
        { id: "r3-1b", type: "notes", kicker: "特点", tag: "汉语特殊句式的概念与特点", heading: "二、汉语特殊句式的主要特点", labelWidth: 350,
          blocks: [
            { label: "结构具有特殊性", text: "某些句式具有比较固定的结构形式，如“把”字句、“被”字句等。" },
            { label: "表达方式多样", text: "可以通过不同的语序和句子结构，表达处置、被动、存在、比较等不同的意义。" },
            { label: "强调重点不同", text: "根据交际需要，突出动作的对象、结果、时间、地点或人物之间的关系。" }
          ] },
        { id: "r3-1c", type: "text", heading: "三、汉语特殊句式的作用",
          body: "汉语特殊句式丰富了汉语的表达方式，使语言表达更加准确、生动，也有助于体现不同的语气、语义重点和交际意图。" },

        // Slide 2 (nhóm gợi ý mindmap)
        { id: "r3-2-map", type: "mindmap", kicker: "分类", tag: "汉语中常见的特殊句式和特殊结构主要包括以下几种", heading: "汉语特殊句式的分类",
          root: "汉语特殊句式",
          branches: [
            { label: "一、表示动作关系和状态的句式", items: ["1. 把字句", "2. 被字句", "3. 存现句"] },
            { label: "二、表示动作之间关系的句式", items: ["4. 连动句", "5. 兼语句", "6. 双宾语句"] },
            { label: "三、表示信息重点和比较关系的句式", items: ["7. “是……的”句", "8. 主谓谓语句", "9. 比较句"] }
          ] },
        { id: "r3-2a", type: "words", kicker: "一", tag: "汉语特殊句式的分类", heading: "表示动作关系和状态的句式", cols: 3,
          items: [
            { big: "1. 把字句", note: "用“把”将动作涉及的对象提前，强调对事物的处置及其结果。\n例：我把房间打扫干净了。" },
            { big: "2. 被字句", note: "表示主语受到某种动作的影响，强调动作的承受者。\n例：我的手机被弟弟弄坏了。" },
            { big: "3. 存现句", note: "表示某个地方或时间存在、出现或消失了某人或某物。\n例：桌子上放着一本书。" }
          ] },
        { id: "r3-2b", type: "words", kicker: "二", tag: "汉语特殊句式的分类", heading: "表示动作之间关系的句式", cols: 3,
          items: [
            { big: "4. 连动句", note: "一个主语连续发出两个或两个以上的动作，这些动作之间具有一定的联系。\n例：我去图书馆借书。" },
            { big: "5. 兼语句", note: "一个名词或代词既是前一个动词的宾语，又是后一个动词的主语。\n例：老师让学生回答问题。" },
            { big: "6. 双宾语句", note: "一个动词后面带有两个宾语，通常分别表示接受者和所涉及的事物。\n例：妈妈送给我一本书。" }
          ] },
        { id: "r3-2c", type: "words", kicker: "三", tag: "汉语特殊句式的分类", heading: "表示信息重点和比较关系的句式", cols: 3,
          items: [
            { big: "7. “是……的”句", note: "用来强调已经发生的动作的时间、地点、方式或行为主体等信息。\n例：我是昨天来到北京的。" },
            { big: "8. 主谓谓语句", note: "整个句子的谓语部分由一个主谓结构充当，用来进一步说明主语的情况。\n例：他身体很好。" },
            { big: "9. 比较句", note: "用来比较两个人或事物在性质、状态或程度等方面的异同。\n例：今天比昨天冷。" }
          ] },

        // Slide 3: 把字句的结构与用法
        { id: "r3-3a", type: "words", kicker: "把字句", tag: "结构与用法", heading: "把字句的结构与用法", cols: 2, defLabel: "概念",
          def: "\"把\"字句是用介词\"把\"把宾语提到动词前面的句式,又叫\"处置句\"。",
          items: [
            { line: "结构：主语 + [[把]] + 宾语 + 动词 + 其他成分　(其他成分:了 / 结果补语 / 趋向补语 / 动量补语……)" },
            { big: "他把房间打扫干净了。" },
            { big: "我把作业写完了。" }
          ] },
        { id: "r3-3b", type: "outline", kicker: "用法", heading: "把字句的用法", items: [
          "强调对事物的[[处置]]及其产生的[[结果]]。",
          "动词不能单独出现,后面必须带其他成分。",
          "宾语一般是[[确定的、已知的]]事物(如\"把他\"\"把房间\")。",
          "否定词、时间词、能愿动词放在\"把\"之前:我没把作业写完。"
        ] },

        // Slide 4: video chữ 把 (Drive: “chữ 把.mp4”, 40 giây)
        { id: "r3-v1", type: "video", src: "media/video/phan3-chu-ba.mp4", drive: "1QcjXTXzty0em1VSD3bpck_HNry8f_2h-", title: "视频：“把”字句" },

        // Slide 5 (phân tích)
        { id: "r3-5", type: "analysis", kicker: "分析", tag: "把字句", heading: "视频分析",
          example: "我明天就去[[把]]他做了。",
          parse: [["我", "主语"], ["明天就", "时间状语"], ["去", "动词1"], ["把", "介词"], ["他", "宾语"], ["做", "动词2"], ["了", "助词"]],
          points: [
            "宾语\"他\"被提到动词\"做\"之前。",
            "动词\"做\"后带\"了\",符合把字句的要求。",
            "句中\"去 + 把他做了\"同时是[[连动句]],说明多种句式可叠加。"
          ] },

        // Slide 6: “把”字句的语言特点
        { id: "r3-6a", type: "notes", kicker: "把字句", tag: "语言特点", heading: "“把”字句的语言特点", labelWidth: 330,
          blocks: [
            { label: "结果导向", text: "句子重点在\"处理的结果\",而不是动作本身。对比:\"我明天去做他\"(语气平、含糊)→\"我明天去把他做了\"(突出\"解决完毕\")。" },
            { label: "主动性强", text: "主语是动作的发出者和掌控者,语气果断、干脆。" },
            { label: "口语色彩", text: "\"把……做了/办了/收拾了\"常用于口语,有时带俗语义(\"处理、解决\")。" },
            { label: "语境反差\n产生幽默", text: "视频中熊猫说话像\"江湖大哥\",情境却荒唐(死亡证明、动物园),反差制造笑点。" }
          ] },
        { id: "r3-6b", type: "notes", kicker: "把字句", tag: "文化联想", heading: "“把”字句的语言特点", labelWidth: 430,
          blocks: [
            { label: "文化联想(课程3.4)", text: "突出主体对事件的主动控制,体现\"以行动为中心、强调结果\"的表达倾向。", small: "(说明:此处为文化语言学的解释性观点。)" },
            { label: "越汉对比", text: "越南语也有\"xử hắn\"\"làm hắn\"的说法,但不需要把宾语提到动词前。" }
          ] },

        // Slide 7: "是……的"句的结构与用法
        { id: "r3-7a", type: "words", kicker: "是……的", tag: "结构与用法", heading: "\"是……的\"句的结构与用法", cols: 1, defLabel: "概念",
          def: "\"是……的\"句用来强调[[已经发生]]的动作或情况的某一个具体部分。",
          items: [
            { big: "主语 + [[是]] + 强调部分 + 动词(+宾语)+ [[的]]" },
            { line: "否定式:主语 + [[不是]] + 强调部分 + 动词 + 的" }
          ] },
        { id: "r3-7b", type: "table", kicker: "是……的", tag: "用法 · 强调下列内容", heading: "强调下列内容（一）",
          cols: ["强调内容", "例句", "说明"],
          rows: [
            ["对象", "这件礼物是[[给妈妈]]买的。", "强调动作的对象"],
            ["时间", "他是[[昨天]]来的。", "强调动作发生的时间"],
            ["施事者", "这本书是[[我]]写的。", "强调谁做了这件事"]
          ] },
        { id: "r3-7c", type: "table", kicker: "是……的", tag: "用法 · 强调下列内容", heading: "强调下列内容（二）",
          cols: ["强调内容", "例句", "说明"],
          rows: [
            ["地点", "你是[[在哪儿]]学的汉语?", "强调动作发生的地点"],
            ["方式", "我是[[坐飞机]]来的。", "强调动作的方式、工具"],
            ["目的", "我是[[来看你]]的。/\n他是[[为了学汉语]]来中国的。", "强调动作的目的"]
          ] },
        { id: "r3-7d", type: "outline", kicker: "用法", heading: "\"是……的\"句的用法", items: [
          "事情本身对方已知,说话人要补充或确认细节。",
          "对比:他昨天来了(通报)→ 他是昨天来的(突出\"昨天\")。",
          "[[注意区分:]] \"他是老师的朋友\"\"这本书是我的\"不是\"是……的\"句。"
        ] },

        // Slide 8: video 是……的 — tệp “是……的.mp4” trên Drive (18/12) trùng từng byte với “chữ 把.mp4”
        // (đều là video gấu trúc). Chờ nhóm tải đúng video rồi điền src.
        { id: "r3-v2", type: "video", src: null, title: "视频：“是……的”句" },

        // Slide 9 (phân tích)
        { id: "r3-9a", type: "words", kicker: "分析", tag: "是……的", heading: "例句(视频中的五个句子)", cols: 2,
          items: [
            { big: "你是你妈生的。" },
            { big: "他是他妈生的。" },
            { big: "我们都是妈生的。" },
            { big: "你不是妈生的。" },
            { big: "你是蛋生的。" }
          ] },
        { id: "r3-9b", type: "words", kicker: "分析", tag: "是……的", heading: "共同框架", cols: 1,
          items: [
            { big: "X + 是 + Y + 生 + 的", note: "\"生\"已经发生,强调的是[[施事者 Y]](谁生的)。" },
            { line: "(提示:口语玩笑,仅作语用分析,不作日常交际范例。)" }
          ] },

        // Slide 10: "是……的"句的语言特点
        { id: "r3-10a", type: "table", kicker: "是……的", tag: "框架固定，成分可变", heading: "只改一个成分，语气功能就变。",
          cols: ["句子", "变化", "语用功能"],
          rows: [
            ["你是你妈生的", "主语\"你\"", "打压对方自大:\"你也是普通人\""],
            ["他是他妈生的", "主语\"他\"", "撇清关系、划清责任"],
            ["我们都是妈生的", "\"我们都\"", "拉到同一阵营,强调平等"],
            ["你不是妈生的", "否定\"不是\"", "质问、讽刺"],
            ["你是蛋生的", "\"妈\"→\"蛋\"", "荒谬、调侃"]
          ] },
        { id: "r3-10b", type: "notes", kicker: "是……的", tag: "语言特点", heading: "\"是……的\"句的语言特点", labelWidth: 430,
          blocks: [
            { label: "言外之意", text: "说一个人人都知道的事实,让对方自己领会真正的意思。" },
            { label: "依赖语境", text: "语调、双方关系决定是玩笑还是冒犯。" },
            { label: "文化联想(课程3.3)", text: "通过强调信息焦点而不直说意图,体现间接表达的特点。\"含蓄\"在[[言外之意]],不在语气的温和。", small: "(说明:语言学上该句式核心功能是突出信息焦点,文化联系是文化语言学的解读角度。)" }
          ] },

        // Slide 11: 总结
        { id: "r3-11a", type: "table", kicker: "总结", tag: "\"把\"字句与\"是……的\"句", heading: "总结（一）",
          cols: ["", "把字句", "\"是……的\"句"],
          rows: [
            ["概念", "处置句:用\"把\"把宾语提到动词前", "强调已发生的动作或情况的某一部分"],
            ["结构", "主语 + 把 + 宾语 + 动词 + 其他成分", "主语 + 是 + 强调部分 + 动词 + 的"],
            ["用法", "强调对事物的处置及其结果", "强调对象、时间、施事者、地点、方式、目的"]
          ] },
        { id: "r3-11b", type: "table", kicker: "总结", tag: "\"把\"字句与\"是……的\"句", heading: "总结（二）",
          cols: ["", "把字句", "\"是……的\"句"],
          rows: [
            ["例句(视频)", "我明天就去把他做了。", "你是你妈生的。/\n你是蛋生的。"],
            ["语言特点", "结果导向、主动性强、\n语境反差产生幽默", "框架固定、成分可变、\n言外之意、依赖语境"],
            ["文化联想", "主动、控制(课程3.4)", "间接、含蓄(课程3.3)"]
          ] },
        { id: "r3-11c", type: "outline", kicker: "总结", heading: "结论", items: [
          "两种句式都是[[用结构来突出重点]]:\"把\"字句突出[[结果]],\"是……的\"句突出[[信息焦点]]。",
          "同一个句式,在不同语境和语气下,可以表达玩笑、质问、撇清等不同功能。",
          "语法不仅是形式规则,也反映说话人如何组织信息、如何交际。"
        ] }
      ] },
    { id: "r4", label: "第四站", title: "汉语音节数量与句法组合能力", point: [1250, 650],
      art: { src: "media/decor/nui-song-mai.png", w: 200 },
      hero: { src: "media/decor/sen-la-phai.png", style: "right:10px;bottom:0;height:1000px" },
      steps: [
        // Nguồn: Drive/Phần 4/“Phan 4 - So luong am tiet va kha nang to hop cu phap (2).docx” (bản sửa 17/12 19:15, đọc 18/12/2026).
        // Giữ nguyên chữ và dấu câu của nhóm; [[…]] = chữ nhóm in đậm. Bài viết dài nên chia thành nhiều trang.
        { id: "r4-cover", type: "chapter", title: null, subtitle: null },
        { id: "r4-outline", type: "outline", heading: "本站内容", items: [
          "4.1　问题的提出",
          "4.2　理论基础",
          "4.3　音节数量对句法组合的制约",
          "4.4　音节数量与语体",
          "4.5　文化意义",
          "4.6　延伸：与越南语的对比及对越汉语教学",
          "4.7　结语"
        ] },
        { id: "r4-0", type: "text", kicker: "说明", heading: "说明",
          body: "短语前加星号（*）表示该组合不成立，或母语者感到不自然；加问号（?）表示可接受度较低、母语者判断不一。“1+2”“2+1”分别表示前后两个成分的音节数，如“2+1”指前一成分两个音节、后一成分一个音节。本文统一使用“述宾”“述补”“定中”“状中”等术语。" },

        // 一、问题的提出
        { id: "r4-1a", type: "text", kicker: "一", tag: "问题的提出", heading: "一、问题的提出",
          body: "学习汉语语法时，学习者一般关注两个因素：语序和词类。只要词语位置正确、词类搭配合适，一个短语似乎就能成立。然而，请比较下面三个短语：种树（zhòng shù）、种植树木（zhòngzhí shùmù）和*种植树（zhòngzhí shù）。三者意思相同，都是“动词+宾语”结构，语序和词类完全一致。可是中国人接受前两个，却感到第三个不自然。" },
        { id: "r4-1b", type: "words", kicker: "一", tag: "问题的提出", heading: "请比较下面三个短语", cols: 3,
          items: [
            { big: "种树", note: "zhòng shù\n1+1" },
            { big: "种植树木", note: "zhòngzhí shùmù\n2+2" },
            { big: "*种植树", note: "zhòngzhí shù\n2+1" }
          ] },
        { id: "r4-1c", type: "text", kicker: "一", tag: "问题的提出", heading: "两道“检查”",
          body: "三个短语唯一的差别在于音节数量：“种树”是“1+1”，“种植树木”是“2+2”，而“*种植树”是“2+1”。这说明，在汉语里，一个短语不仅要满足句法条件，还要满足韵律条件。换句话说，汉语的组合要通过两道“检查”：句法检查（语序、词类）和韵律检查（音节数量、节奏）。" },
        { id: "r4-1d", type: "text", kicker: "一", tag: "问题的提出", heading: "本文的核心观点",
          body: "本文的核心观点是：[[在汉语中，音节数量是一种语法手段，参与决定词语能否组合。]]下文依次讨论理论基础、具体的组合规律、音节数量与语体的关系、这一现象的文化意义，最后作为延伸，联系越南语以及对越汉语教学。" },
        // Video nhóm tự quay (~15–20 giây): viết “种树、*种植树、种植树木” lên giấy, đọc to lần lượt. Chưa có tệp.
        { id: "r4-v1", type: "video", src: null, title: "视频：种树、*种植树、种植树木" },

        // 二、理论基础
        { id: "r4-2a", type: "text", kicker: "二", tag: "理论基础", heading: "（一）音节与双音节音步",
          body: "汉语中一个汉字一般对应一个音节。冯胜利（1997，2000）、端木三（Duanmu 2007）等学者认为，现代汉语以两个音节为基本节律单位，称为“音步”。一个标准音步由两个连读的音节构成。说话时，中国人自然倾向于把语流切分为两个音节一组。" },
        { id: "r4-2b", type: "text", kicker: "二", tag: "理论基础", heading: "（一）音节与双音节音步",
          body: "双音节音步的一个重要结果是：现代汉语中许多词同时存在单音节和双音节两种形式，意义相近，例如：种—种植、读—阅读、买—购买、树—树木、书—书籍、路—道路。需要注意的是，这些词对并不完全同义：名词的双音节形式往往带有概括、总称的意义（“树木”指树的总称，“书籍”指书的总称），并带有较正式的色彩。把词组合成短语时，说话人必须选择合适的形式，使前后成分“节拍相配”。在意义基本相同的前提下，选择的依据主要是搭配成分的音节数。" },
        { id: "r4-2c", type: "table", kicker: "表1", tag: "意义相近，指称范围与语体有别", heading: "单音节—双音节对应词（一）",
          cols: ["单音节形式", "双音节形式", "越南语意义"],
          rows: [
            ["种 zhòng", "种植 zhòngzhí", "trồng"],
            ["读 dú", "阅读 yuèdú", "đọc"],
            ["买 mǎi", "购买 gòumǎi", "mua"]
          ] },
        { id: "r4-2c2", type: "table", kicker: "表1", tag: "意义相近，指称范围与语体有别", heading: "单音节—双音节对应词（二）",
          cols: ["单音节形式", "双音节形式", "越南语意义"],
          rows: [
            ["树 shù", "树木 shùmù", "cây / cây cối"],
            ["书 shū", "书籍 shūjí", "sách / sách vở"],
            ["路 lù", "道路 dàolù", "đường / con đường"]
          ] },
        { id: "r4-2d", type: "text", kicker: "二", tag: "理论基础", heading: "（二）韵律语法及代表性研究",
          body: "音节数量与语法的关系很早就受到汉语学界的关注。吕叔湘（1963）在《现代汉语单双音节问题初探》中奠定了这一研究的基础。他指出，三音节的语音段落大多由2+1或1+2构成，从结构关系看，除少数情况外，几乎都属于偏正或述宾两类。他还观察到：偏正组合中2+1式多于1+2式，述宾组合中1+2式多于2+1式。这一观察正是本文第三节（一）和（三）两条规律的源头。吴为善（1986）进一步考察了三音节组合的规律。" },
        { id: "r4-2e", type: "text", kicker: "二", tag: "理论基础", heading: "（二）韵律语法及代表性研究",
          body: "二十世纪九十年代起，冯胜利（1997，2000）建立了韵律语法学和韵律句法学，系统解释了韵律如何制约构词和造句。董秀芳（1998）专门研究了述补带宾句式中的韵律制约。柯航（2012）在《现代汉语单双音节搭配研究》中分别考察了述宾、定中、主谓、述补等结构，得出结论：韵律、语义、结构三者之间基于疏密关系象似原则的关联标记模式，是支配现代汉语单双音节搭配的最重要的因素。" },
        { id: "r4-2f", type: "text", kicker: "二", tag: "理论基础", heading: "（二）韵律语法及代表性研究",
          body: "关于其机制，学界主要有两种解释。一种是重音说：冯胜利提出“核心重音”理论，端木三（Duanmu 2007）提出“辅重原则”。另一种认为，音节数目的对立本身直接与语法意义相联系，不一定以重音为中介。本文主要采用第一种解释。" },
        // YouTube “Why Chinese Needs Two-Syllable Words” (11:05), nhóm tải lên Drive. Nhóm dặn cắt ~1 phút đoạn so sánh cặp từ:
        // tớ chọn 3:50–4:50 (怕→害怕、天→天空、怪→奇怪、忘→忘记、桌→桌子、美→美丽).
        { id: "r4-v2", type: "video", src: "media/video/phan4-song-am-tiet.mp4", drive: "1vGQlr_vv3vDfAAKWtkI98bPGip4LUwWh", start: 230, end: 290, title: "视频：为什么汉语需要双音节词（片段）" },

        // 三、音节数量对句法组合的制约
        { id: "r4-3a", type: "text", kicker: "三", tag: "音节数量对句法组合的制约", heading: "（一）述宾组合：只排斥2+1",
          body: "本节只讨论组合[[能否成立]]（合法性）；组合[[是否得体]]（语体）留到第四节讨论。\n\n在“动词+宾语”结构中，1+1、1+2、2+2三种形式都能成立，只有双音节动词带单音节宾语的2+1形式往往不能成立。值得注意的是，单音节动词带双音节宾语的1+2形式非常常见，如“读报纸、买东西、写文章”，这正符合吕叔湘关于述宾组合中1+2式多于2+1式的观察。" },
        { id: "r4-3a-t1", type: "table", kicker: "表2", tag: "三、（一）述宾组合", heading: "述宾组合（一）",
          cols: ["短语", "拼音", "节律结构", "判断"],
          rows: [
            ["种树", "zhòng shù", "1+1", "成立"],
            ["种植树木", "zhòngzhí shùmù", "2+2", "成立"],
            ["*种植树", "zhòngzhí shù", "2+1", "[[不成立]]"],
            ["读报", "dú bào", "1+1", "成立"],
            ["读报纸", "dú bàozhǐ", "1+2", "成立"]
          ] },
        { id: "r4-3a-t2", type: "table", kicker: "表2", tag: "三、（一）述宾组合", heading: "述宾组合（二）",
          cols: ["短语", "拼音", "节律结构", "判断"],
          rows: [
            ["阅读报纸", "yuèdú bàozhǐ", "2+2", "成立"],
            ["*阅读报", "yuèdú bào", "2+1", "[[不成立]]"],
            ["买书 / 购买书籍", "mǎi shū / gòumǎi shūjí", "1+1 / 2+2", "成立"],
            ["*购买书", "gòumǎi shū", "2+1", "[[不自然]]"]
          ] },
        { id: "r4-3a-c", type: "text", kicker: "三", tag: "音节数量对句法组合的制约", heading: "（一）述宾组合：只排斥2+1",
          body: "在以上各组例子中，宾语的意义基本没有变化，变化的只是音节数。按照核心重音理论，述宾结构中宾语是自然重音的承载者；双音节动词配单音节宾语，会使重心落在动词上，形成“头重脚轻”，因此2+1形式受到排斥。这一规律在复合词内部同样起作用：汉语有“碎纸机”和“纸张粉碎机”，却没有“*粉碎纸机”，因为其中包含了2+1的述宾组合“粉碎纸”。" },
        { id: "r4-3b", type: "text", kicker: "三", tag: "音节数量对句法组合的制约", heading: "（二）述补带宾：两个音节的述补结构能带宾语，三个音节的不能",
          body: "这是说明音节数量作用的最有力证据。双音节的述补结构可以带宾语；如果把补语换成意义相同的双音节形式，使整个述补结构变为三个音节，宾语就不能再留在动词后面了。为了使比较条件一致，下面的例子统一采用“他＋述补＋了＋宾语”的句式。" },
        { id: "r4-3b-t", type: "table", kicker: "表3", tag: "三、（二）述补带宾", heading: "述补带宾",
          cols: ["双音节述补＋宾语", "三音节述补＋宾语", "三音节形式的正确说法"],
          rows: [
            ["他想透了这个问题。", "*他想透彻了这个问题。", "他把这个问题想透彻了。"],
            ["他摆齐了桌子。", "*他摆整齐了桌子。", "他把桌子摆整齐了。"],
            ["他关严了窗户。", "*他关严实了窗户。", "他把窗户关严实了。"]
          ] },
        { id: "r4-3b-c", type: "text", kicker: "三", tag: "音节数量对句法组合的制约", heading: "（二）述补带宾",
          body: "“透”与“透彻”、“齐”与“整齐”、“严”与“严实”意义相同，区别只在音节数。然而，“想透”能带宾语，“想透彻”却不能。要使用三音节形式，就必须把宾语移到动词前面，例如用“把”字句。（这里不讨论“把”字句本身，只把它作为一种韵律上的补救手段；“把”字句属于第三部分的内容。）可见，在这些最小对比对中，起决定作用的是音节数量。" },
        { id: "r4-3b-d", type: "text", kicker: "三", tag: "音节数量对句法组合的制约", heading: "（二）述补带宾",
          body: "董秀芳（1998）指出，在述补带宾句式中，述补结构必须构成一个双音节韵律词；由于述语是单音节的，补语便只能取单音节形式。按照冯胜利的解释，双音节补语和宾语都是“重”的成分，而动词后面不允许同时出现两个承载重音的成分，二者相冲，宾语便不能留在原位。邓丹、石锋、冯胜利（2008）还用实验方法验证了这一现象。" },
        { id: "r4-3b-e", type: "text", kicker: "三", tag: "音节数量对句法组合的制约", heading: "需要说明的例外",
          body: "“看清楚黑板上的字”“擦干净了玻璃窗”“弄明白了真相”虽然是三音节述补，却可以带宾语。它们的共同点是：补语“清楚、干净、明白”使用频率很高，第二个音节读轻声，因此在韵律上比一个完整的音步“轻”。这些例外并没有否定规律，反而从另一面证明了它：正因为第二音节弱化，述补结构才能带宾语。" },
        { id: "r4-3c", type: "text", kicker: "三", tag: "音节数量对句法组合的制约", heading: "（三）定中组合：排斥1+2",
          body: "在名词修饰名词的定中结构中，规律与述宾结构方向相反：2+1可以接受，1+2往往被排斥。这也符合吕叔湘关于偏正组合中2+1式多于1+2式的观察。" },
        { id: "r4-3c-t", type: "table", kicker: "表4", tag: "“煤店”今已少用，此处仅作韵律对比", heading: "定中组合",
          cols: ["短语", "拼音", "节律结构", "判断"],
          rows: [
            ["煤店", "méi diàn", "1+1", "成立"],
            ["煤炭店", "méitàn diàn", "2+1", "成立"],
            ["煤炭商店", "méitàn shāngdiàn", "2+2", "成立"],
            ["*煤商店", "méi shāngdiàn", "1+2", "[[不成立]]"]
          ] },
        { id: "r4-3c-c", type: "text", kicker: "三", tag: "音节数量对句法组合的制约", heading: "述宾与定中：方向相反",
          body: "述宾组合排斥2+1，定中组合排斥1+2，这种对立说明韵律并不是机械地起作用，而是与具体的句法结构相联系。" },
        { id: "r4-3d", type: "text", kicker: "三", tag: "音节数量对句法组合的制约", heading: "（四）状中组合：部分书面色彩的双音节副词要求双音节谓词",
          body: "“大力、共同”等带有书面色彩的双音节副词，一般只修饰双音节动词；与单音节动词组合时则显得别扭。但这一规律不适用于程度副词：“非常好、特别大、十分好”都是2+1，却完全自然。因此，这是五条规律中适用范围最窄的一条。" },
        { id: "r4-3d-t", type: "table", kicker: "表5", tag: "三、（四）状中组合", heading: "状中组合",
          cols: ["短语", "拼音", "节律结构", "判断"],
          rows: [
            ["大力支持", "dàlì zhīchí", "2+2", "成立"],
            ["*大力帮", "dàlì bāng", "2+1", "[[不自然]]"],
            ["共同努力", "gòngtóng nǔlì", "2+2", "成立"],
            ["?共同干", "gòngtóng gàn", "2+1", "[[可接受度低]]"],
            ["非常好", "fēicháng hǎo", "2+1", "成立（程度副词不受此限）"]
          ] },
        { id: "r4-3e", type: "text", kicker: "三", tag: "音节数量对句法组合的制约", heading: "（五）形式动词“进行、加以”：必须带双音节动词",
          body: "“进行、加以”等形式动词本身几乎没有具体的词汇意义，主要作用是使表达更加正式。它们的宾语必须是双音节动词。下面的例子选用能够独立成词的单音节动词（“查”“说”），以证明问题出在音节数上，而不在于该成分是否成词。" },
        { id: "r4-3e-t", type: "table", kicker: "表6", tag: "三、（五）形式动词", heading: "形式动词",
          cols: ["短语", "拼音", "节律结构", "判断"],
          rows: [
            ["进行调查", "jìnxíng diàochá", "2+2", "成立"],
            ["*进行查", "jìnxíng chá", "2+1", "[[不成立]]"],
            ["加以说明", "jiāyǐ shuōmíng", "2+2", "成立"],
            ["*加以说", "jiāyǐ shuō", "2+1", "[[不成立]]"]
          ] },
        { id: "r4-3f", type: "text", kicker: "三", tag: "音节数量对句法组合的制约", heading: "（六）音节数量与“的”的隐现",
          body: "音节数量不仅决定词语能否组合，还影响语法标记是否出现。单音节形容词可以直接修饰单音节名词（老城、好书）；双音节形容词修饰单音节名词时，一般要加“的”（古老的城、美丽的花）；而双音节形容词修饰双音节名词时，很多情况下可以不加“的”（古老城市、美丽花园）。" },
        { id: "r4-3f-t", type: "table", kicker: "表7", tag: "三、（六）“的”的隐现", heading: "音节数量与“的”的隐现",
          cols: ["短语", "拼音", "节律结构", "判断"],
          rows: [
            ["老城 / 好书", "lǎo chéng / hǎo shū", "1+1", "成立"],
            ["*古老城", "gǔlǎo chéng", "2+1", "[[不自然]] → 古老的城 / 古城"],
            ["古老城市", "gǔlǎo chéngshì", "2+2", "成立"],
            ["*美丽花", "měilì huā", "2+1", "[[不自然]] → 美丽的花"]
          ] },
        { id: "r4-3g", type: "text", kicker: "三", tag: "音节数量对句法组合的制约", heading: "（七）小结",
          body: "以上规律可以概括为“[[单配单，双配双]]”，其中的排斥主要集中在述宾组合的2+1式和定中组合的1+2式。各条规律的强度并不相同：述补带宾和形式动词两条最强，述宾和定中次之，状中最弱。这些都是很强的倾向，而不是绝对规则；正如柯航（2012）所指出的，语义和结构也会影响单双音节的搭配。尽管如此，上面的最小对比对清楚地表明：在意义、语序和词类都不变的情况下，仅仅改变音节数，就足以使一个成立的短语变得不成立。" },
        // Video nhóm tự quay (~60 giây): chia đôi màn hình 他想透了这个问题 / *他想透彻了这个问题… rồi sửa bằng 把字句. Chưa có tệp.
        { id: "r4-v3", type: "video", src: null, title: "视频：述补带宾的节奏对比" },

        // 四、音节数量与语体
        { id: "r4-4a", type: "text", kicker: "四", tag: "音节数量与语体", heading: "四、音节数量与语体",
          body: "第三节讨论的是组合能否成立，本节讨论的是组合是否得体。同样的内容，只要音节选择一变，语体也随之改变。一般来说，由单音节词构成的组合带有口语色彩，由双音节词构成的组合带有书面正式色彩。例如，“买书、看病”是日常说法，“购买书籍、诊治疾病”多见于正式文本。" },
        { id: "r4-4b", type: "text", kicker: "四", tag: "音节数量与语体", heading: "音节上的相配，也是语体上的相配",
          body: "因此，在正式语体中，人们写“社会主义道路”而不写“*社会主义路”，写“书信往来”而不写“*信往来”。当搭配成分具有正式色彩时，另一个成分也要“升级”为双音节形式。可以说，音节上的相配同时也是语体上的相配。" },
        { id: "r4-4c", type: "table", kicker: "表8", tag: "四、音节数量与语体", heading: "音节数量与语体",
          cols: ["口语（单音节）", "书面正式语（双音节）", "越南语意义"],
          rows: [
            ["买书", "购买书籍", "mua sách"],
            ["看病", "诊治疾病", "khám chữa bệnh"],
            ["种树", "种植树木", "trồng cây"],
            ["路；*社会主义路", "道路；社会主义道路", "đường; con đường chủ nghĩa xã hội"],
            ["信；*信往来", "书信；书信往来", "thư; thư từ qua lại"]
          ] },
        { id: "r4-4d", type: "text", kicker: "四", tag: "音节数量与语体", heading: "语体语法",
          body: "冯胜利把这一研究方向发展为语体语法理论，见《汉语语体语法概论》（2018）。从这一角度看，选择音节数量，实际上就是选择适合交际对象和场合的说话方式。" },
        // Video nhóm tự quay (~40 giây), 2 cảnh: nói chuyện với bạn (买书、看病) / đọc như thông báo (购买图书资料、诊治疾病). Chưa có tệp.
        { id: "r4-v4", type: "video", src: null, title: "视频：口语与正式语体" },

        // 五、文化意义
        { id: "r4-5a", type: "text", kicker: "五", tag: "文化意义", heading: "五、文化意义",
          body: "按照本课程所采用的文化语言学视角（苏新春 2006），语言与文化相互影响。为了避免过度推论，音节数量与文化的关系可以分三个层次来看。" },
        { id: "r4-5b", type: "notes", kicker: "五", tag: "文化意义", heading: "三个层次", labelWidth: 330,
          blocks: [
            { label: "第一层\n语音机制", text: "双音节音步源于汉语语音的内部特点（音节带声调，两个音节构成标准音步），这是语言自身的特点，而不是文化选择的结果。" },
            { label: "第二层\n语言使用", text: "单双音节的选择与语体相联系（第四节），这是一种社会约定。它反映了交际文化中“说话要看场合”的意识：同样的内容，说话人会根据对象和场合的正式程度，选择单音节或双音节形式。" }
          ] },
        { id: "r4-5c", type: "notes", kicker: "五", tag: "文化意义", heading: "三个层次", labelWidth: 330,
          blocks: [
            { label: "第三层\n文化审美", text: "汉语的韵律结构使均衡节拍（如2+2）成为高频模式，而汉民族的审美又把这种模式提炼为四字格、对偶、对联等典型形式。在短语层面，“种植树木”（2+2）给人匀称的感觉，而“*种植树”（2+1）则被感到“头重脚轻”。可见，文化并没有“产生”这条韵律规律，但崇尚均衡的审美强化了它，并使它成为一种规范。本文只讨论音节层面的均衡；句法结构层面的对称属于第二部分的内容。" }
          ] },
        { id: "r4-5d", type: "text", kicker: "五", tag: "文化意义", heading: "需要强调的是",
          body: "需要强调的是，韵律与文化之间的联系是一种解释，而不是已被直接证明的因果关系。更合理的看法是，语言的韵律与文化的均衡审美相互影响。" },
        // Video bổ sung (Bilibili, ~3 phút, 《北京第二外国语学院学报》 đăng). Bên đăng ghi là video do AI tạo → nhóm dặn
        // chỉ coi là gợi ý quan điểm và phải nói rõ với người nghe; chủ đề “对称” gần Phần 2, cần trao đổi với người phụ trách Phần 2.
        { id: "r4-v5", type: "video", src: "media/video/phan4-wang-yin-doi-xung.mp4", drive: "1a6RxsbgjVsk2DtuWykQS2MpOgi3nHq3L", title: "补充视频：王寅《英汉两种语言“对应”与“对称”之别》（发布者标注：AI生成，仅作观点提示）" },

        // 六、延伸
        { id: "r4-6a", type: "text", kicker: "六", tag: "延伸", heading: "六、延伸：与越南语的对比及对越汉语教学",
          body: "越南语同样偏爱双音节节奏，但在音节搭配上更为灵活：越南人既可以说“mua sách”，也可以说“mua sắm sách vở”，双音节词与单音节词搭配一般不被认为是错误。因此，越南学生学习汉语时，可能出现表9中的偏误。" },
        { id: "r4-6b", type: "table", kicker: "表9", tag: "六、延伸", heading: "越南学生可能出现的偏误",
          cols: ["可能出现的偏误", "正确说法", "原因"],
          rows: [
            ["*我在书店购买书。", "我在书店买书。/\n我在书店购买书籍。", "述宾2+1"],
            ["*我们要进行查。", "我们要进行调查。", "形式动词带单音节动词"],
            ["*他想透彻了这个问题。", "他把这个问题想透彻了。/\n他想透了这个问题。", "三音节述补带宾语"]
          ] },
        { id: "r4-6c", type: "text", kicker: "六", tag: "延伸", heading: "以“块”为单位进行教学",
          body: "以上偏误是根据两种语言的对比推测出来的，尚未经过偏误语料的验证。它们说明，问题不在于学生记错了词，而在于学生没有把音节数量当作搭配条件。因此，教师应当以“块”为单位进行教学（如把“买书”和“购买书籍”放在一起教，把“进行”和“进行调查”放在一起教），帮助学生形成节律语感。" },
        // Video nhóm tự quay (~30 giây): một bạn nói “*我在书店购买书”, bạn kia sửa và giải thích “单配单，双配双”. Chưa có tệp.
        { id: "r4-v6", type: "video", src: null, title: "视频：*我在书店购买书" },
        // Trò chơi quét QR “对还是错？” — 5 câu và đáp án do nhóm soạn; phần 解析 tớ viết ngắn dựa trên các bảng của nhóm.
        { id: "r4-game", type: "live", title: "第四站 · 对还是错？", limit: 15, questions: [
            { question: "对还是错？“购买书”", options: ["对", "错"], answer: 1, explain: "述宾2+1：应说“买书”或“购买书籍”。" },
            { question: "对还是错？“进行调查”", options: ["对", "错"], answer: 0, explain: "形式动词“进行”带双音节动词，成立。" },
            { question: "对还是错？“摆整齐了桌子”", options: ["对", "错"], answer: 1, explain: "三音节述补不能带宾语：应说“他把桌子摆整齐了”或“他摆齐了桌子”。" },
            { question: "对还是错？“煤商店”", options: ["对", "错"], answer: 1, explain: "定中1+2：可说“煤店”“煤炭店”“煤炭商店”。" },
            { question: "对还是错？“种植树木”", options: ["对", "错"], answer: 0, explain: "述宾2+2，单配单，双配双。" }
          ] },

        // 七、结语
        { id: "r4-7a", type: "text", kicker: "七", tag: "结语", heading: "七、结语",
          body: "通过以上分析，可以得出三点结论。\n\n第一，在汉语中，音节数量不仅是词的语音外壳，更是一种语法手段，既参与决定词语能否组合，也影响“的”等语法标记的隐现。\n\n第二，“单配单，双配双”的倾向以及两音节与三音节形式的对立，是同一条韵律规律在不同结构中的表现。\n\n第三，这条韵律规律与语体相联系，并受到汉民族崇尚均衡和谐的审美的强化。" },
        { id: "r4-7b", type: "words", kicker: "七", tag: "结语", heading: "如果用一个比喻来概括", cols: 1,
          items: [ { big: "[[汉语的语法，一半写在词序里，一半写在节拍里。]]" } ] },
        { id: "r4-refs", type: "refs", heading: "参考文献", items: [
          "苏新春（2006）《文化语言学教程》，北京：外语教学与研究出版社。",
          "吕叔湘（1963）现代汉语单双音节问题初探，《中国语文》第1期。",
          "吴为善（1986）现代汉语三音节组合规律初探，《汉语学习》第5期。",
          "冯胜利（1997）《汉语的韵律、词法与句法》，北京：北京大学出版社。",
          "冯胜利（2000）《汉语韵律句法学》，上海：上海教育出版社。",
          "董秀芳（1998）述补带宾句式中的韵律制约，《语言研究》第1期。",
          "邓丹、石锋、冯胜利（2008）韵律制约句法的实验研究——以动补带宾句为例，《中国语言学报》（Journal of Chinese Linguistics）第36卷第2期。",
          "柯航（2012）《现代汉语单双音节搭配研究》，北京：商务印书馆。",
          "冯胜利（2018）《汉语语体语法概论》，北京：北京语言大学出版社。",
          "冯胜利、王丽娟（2018）《汉语韵律语法教程》，北京：北京大学出版社。",
          "Duanmu, San (2007). The Phonology of Standard Chinese (2nd ed.). Oxford: Oxford University Press."
        ] }
      ] },
    { id: "r5", label: "第五站", title: "离合词与文化", point: [820, 690],
      art: { src: "media/decor/nui-song-mai.png", w: 200 },
      hero: { src: "media/decor/hoa-mau-don-trai.png", style: "right:-40px;bottom:-20px;height:1000px" },
      steps: [
        // Nguồn: Drive/Phần 5/“离合词与文化.docx” (15/12) + “video phần 5.mp4” (20,5 giây, đoạn 拜年 của 新华网《我们的文化中国年·拜年》).
        // Giữ nguyên chữ và dấu câu của nhóm; [[…]] = chữ nhóm in đậm. Nhãn bên trái các trang ghi chú lấy từ chữ in đậm của nhóm
        // (定义、例子、文化内涵…) hoặc từ chính ví dụ (“游泳”…).
        { id: "r5-cover", type: "chapter", title: null, subtitle: null },
        { id: "r5-outline", type: "outline", heading: "本站内容", items: [
          "5.1　离合词与意合语法",
          "5.2　离合词与具象思维",
          "5.3　离合词与重语序的语义观",
          "5.4　离合词与伦理观念"
        ] },
        { id: "r5-intro", type: "text", kicker: "离合词", tag: "离合词与文化", heading: "离合词与文化",
          body: "离合词是现代汉语中一类“合则为词，离则为短语”的特殊复合词，这一术语由陆志韦在《汉语的构词法》（1957）中首次提出。教材指出，语法的人文性主要关联民族文化中思维、观念层面的内容，汉民族思维表现出整体思维、辩证思维、具象思维的特点（苏新春，2006：135–137）。离合词可以从以下四个方面与这一框架对应。" },

        // 一、离合词与意合语法
        { id: "r5-1a", type: "notes", kicker: "一", tag: "离合词与意合语法", heading: "一、离合词与意合语法", labelWidth: 240,
          blocks: [
            { label: "定义", text: "两个语素合用时表达一个完整的概念，使用中又可以在中间插入其他成分，扩展成短语。" },
            { label: "“游泳”", text: "教材以“我爱好游泳”“游泳是一种有益的健身活动”“下水游泳”为例，说明“游泳”可作宾语、主语、谓语，形式不变（教材139页）；它还可以说成“游了一个小时的泳”。" }
          ] },
        { id: "r5-1b", type: "notes", kicker: "一", tag: "离合词与意合语法", heading: "例子", labelWidth: 240,
          blocks: [
            { label: "“洗澡”", text: "可以说“洗了个热水澡”“洗过澡了”。" },
            { label: "“帮忙”", text: "可以说“帮他的忙”，但不能说“帮忙他”。" },
            { label: "常见离合词", text: "见面、睡觉、帮忙、结婚、请客、生气、跑步、散步、聊天、请假" }
          ] },
        { id: "r5-1c", type: "notes", kicker: "一", tag: "离合词与意合语法", heading: "扩展方式", labelWidth: 380,
          blocks: [
            { label: "插入“了/着/过”", text: "见过面、散着步" },
            { label: "插入数量", text: "洗个澡、睡一觉" },
            { label: "插入定语", text: "生他的气" },
            { label: "插入补语", text: "睡完觉" },
            { label: "重叠用AAB式", text: "散散步、聊聊天" }
          ] },
        { id: "r5-1d", type: "notes", kicker: "一", tag: "离合词与意合语法", heading: "文化内涵", labelWidth: 120,
          blocks: [
            { label: "(1)", text: "汉语语法单位缺乏形态、充满灵活性，组合主要靠语义而非形式，这就是“意合语法”（教材138页）。" },
            { label: "(2)", text: "离合词把这种灵活性推进到词的内部：词与短语之间没有刚性的界线，只要语义完整，形式可离可合。" }
          ] },

        // 二、离合词与具象思维
        { id: "r5-2a", type: "words", kicker: "二", tag: "离合词与具象思维", heading: "二、离合词与具象思维", cols: 1,
          def: "具象思维就是“观物取象”“格物致知”，从具体的表象入手来认识事物（教材137页）。",
          items: [
            { line: "“睡觉”：睡一觉、睡个好觉、睡了八个小时的觉。" },
            { line: "“见面”：见过一次面、见了两次面。" },
            { line: "“鞠躬”：鞠了三个躬。" }
          ] },
        { id: "r5-2b", type: "text", kicker: "二", tag: "离合词与具象思维", heading: "文化内涵",
          body: "离析以后，抽象的动作变成有次数、有时长、有状态的具体事件。汉语不满足于只说“睡觉”这个概念，而倾向于说出“怎样睡、睡多久、睡几次”，体现了具象思维。" },

        // 三、离合词与重语序的语义观
        { id: "r5-3a", type: "words", kicker: "三", tag: "离合词与重语序的语义观", heading: "三、离合词与重语序的语义观", cols: 1,
          def: "汉语最小语法单位缺乏形式标记，因而特别依赖语序，语意重心一般落在后面的成分上（教材144–146页）。",
          items: [
            { line: "“澡洗了没有？”：宾语素“澡”提到前面。" },
            { line: "“觉也不睡了”：强调连觉都不睡。" },
            { line: "“连饭都没吃就走了”：用“连……都”把宾语素前移，突出焦点。" }
          ] },
        { id: "r5-3b", type: "text", kicker: "三", tag: "离合词与重语序的语义观", heading: "文化内涵",
          body: "离合词的倒装用法通过调整语序来改变句子的重心，是汉语“重语序、靠语义”这一特点在词内部的反映。" },

        // 四、离合词与伦理观念 — nhóm dặn: phát video ở đầu phần 四, trước 定义; xem xong nói phần 视频分析 rồi dẫn vào 定义.
        { id: "r5-4-intro", type: "text", kicker: "四", tag: "离合词与伦理观念", heading: "四、离合词与伦理观念",
          body: "[[请大家看一个关于拜年礼俗的视频，注意视频里有哪些和拜年有关的说法]]" },
        { id: "r5-v", type: "video", src: "media/video/phan5-bai-nian.mp4", drive: "1gSdC64j8fdYd4-XPo2s4u54q-tYL3513", title: "视频：拜年（新华网《我们的文化中国年·拜年》）" },
        { id: "r5-4-va", type: "table", kicker: "四", tag: "这段20秒的视频里出现了三个离合词，画面中还有一个。", heading: "视频分析",
          cols: ["离合词", "视频中", "离析"],
          rows: [
            ["(1) “拜年”", "据传拜年源于“年兽”；上门拜年。", "给长辈拜个年。"],
            ["(2) “碰面”", "人们依然能碰面。", "碰个面、碰了一次面。"],
            ["(3) “道喜”", "便会互相道喜。", "道个喜、道了一声喜。"],
            ["(4) “磕头”", "画面中孩子跪下给长辈磕头拜年。", "给爷爷磕了三个头。"]
          ] },
        { id: "r5-4-vb", type: "text", kicker: "四", tag: "离合词与伦理观念", heading: "视频分析",
          body: "视频里这些词都是“合”的用法。但春节最重要的几个礼俗，见面、道喜、拜年、磕头，几乎都用离合词来命名；离析以后还能说清“向谁”“几次”，这正是下面要讲的伦理观念。" },
        { id: "r5-4a", type: "notes", kicker: "四", tag: "离合词与伦理观念", heading: "四、离合词与伦理观念", labelWidth: 240,
          blocks: [
            { label: "定义", text: "长幼有序、尊卑定位的伦理观深刻影响了汉语的构词（教材142–143页），这种观念也体现在礼俗类离合词的用法中。" },
            { label: "“拜年”", text: "给爷爷拜个年。" },
            { label: "“敬酒”", text: "敬您一杯酒。中国人敬酒一般先敬长者。" }
          ] },
        { id: "r5-4b", type: "notes", kicker: "四", tag: "离合词与伦理观念", heading: "例子", labelWidth: 300,
          blocks: [
            { label: "“磕头”", text: "给长辈磕了三个头。" },
            { label: "“帮忙”“请假”", text: "帮个忙、请个假，插入“个”使请求显得轻松、委婉。" },
            { label: "同类词", text: "拜年、敬酒、磕头、鞠躬、请客、送礼、干杯" }
          ] },
        { id: "r5-4c", type: "text", kicker: "四", tag: "离合词与伦理观念", heading: "文化内涵",
          body: "中国最重要的礼俗多用离合词命名，离析形式能说明“向谁”“几次”，正好服务于讲究长幼尊卑的“礼”文化；插入“个”的说法也与汉语委婉含蓄的表达习惯一致。" },
        { id: "r5-sum", type: "text", kicker: "小结", tag: "离合词与文化", heading: "小结",
          body: "离合词“能离能合”是意合语法的典型表现，也折射出汉民族的具象思维、重语序的语义观和伦理观念。但正如教材提醒的，文化对语法的影响集中、单一、深层，不能处处用文化来解释语法，以防“庸俗文化学”（教材137页）。" },
        // Trò chơi QR: 5 câu, đáp án và 解析 đều của nhóm (mục “Gợi ý câu hỏi trắc nghiệm”).
        { id: "r5-game", type: "live", title: "第五站 · 小测验", limit: 20, questions: [
            { question: "下面哪个词是离合词？", options: ["帮助", "帮忙", "学习", "喜欢"], answer: 1,
              explain: "可以说“帮他的忙”“帮个忙”，“帮助”不能拆开使用。" },
            { question: "春节去爷爷奶奶家，哪句话既符合语法，又有礼貌？", options: ["爷爷，我拜年您！", "爷爷，我给您拜年了！", "爷爷，拜年你！", "爷爷，我拜年了您！"], answer: 1,
              explain: "“拜年”是离合词，不能直接带宾语，对象要用“给”引出；用“您”表示对长辈的尊敬。" },
            { question: "在饭桌上，你想给老师敬酒，应该怎么说？", options: ["老师，我敬酒您。", "老师，我敬您一杯！", "老师，敬酒一杯您。", "老师，您敬我一杯！"], answer: 1,
              explain: "离析形式“敬您一杯”说清了对象和数量；晚辈先向长辈、学生先向老师敬酒，体现长幼有序。" },
            { question: "“睡一觉”“见了两次面”主要体现了汉民族的哪种思维？", options: ["具象思维", "等级观念", "宗法观念", "集体主义"], answer: 0,
              explain: "抽象的动作被说成有次数、有时长的具体事件，即“观物取象”的具象思维。" },
            { question: "越南同学说：“我昨天睡觉了十个小时。”中国人会怎么说？", options: ["我昨天睡了十个小时的觉", "我昨天十个小时睡觉了", "我昨天睡觉十个小时", "我昨天睡了觉十个小时"], answer: 0,
              explain: "时量成分要插在“睡”和“觉”中间，把“睡觉”变成一件可以计量的具体事件。这是越南学生的常见偏误。" }
          ] }
      ] },
    { id: "r6", label: "第六站", title: "汉语简短否定形式与文化", point: [400, 660],
      art: { src: "media/decor/nui-song-mai.png", w: 200 },
      hero: { src: "media/decor/cum-sen.png", style: "right:30px;bottom:20px;height:760px" },
      steps: [
        // Nguồn: Drive/Phần 6/“汉语简短否定形式与文化.docx” (16/12) + “辣不怕,怕不辣,不怕辣- YouTube.mp4” (74 giây, quay dọc;
        // bản gốc https://www.youtube.com/watch?v=mr0H7_NdGPM, nhóm ghi “có thể làm phần dẫn”). Giữ nguyên chữ và dấu câu của nhóm;
        // [[…]] = chữ nhóm in đậm. Tài liệu không có câu hỏi → không có trò chơi.
        { id: "r6-cover", type: "chapter", title: null, subtitle: null },
        { id: "r6-outline", type: "outline", heading: "本站内容", items: [
          "6.1　“不”的位置决定意义：不怕辣 / 辣不怕 / 怕不辣",
          "6.2　否定格式“A而不B”：上而不骄、高而不危、满而不溢",
          "6.3　隐含否定与委婉表达：明辨是非、长短处"
        ] },

        // 一、“不”的位置决定意义
        { id: "r6-1-v", type: "video", src: "media/video/phan6-la-bu-pa.mp4", drive: "1y54kYTVwrzEz0kdZ-LTl06x7pcZNMzK_", title: "视频：辣不怕，怕不辣，不怕辣" },
        { id: "r6-1a", type: "table", kicker: "一", tag: "“不”的位置决定意义", heading: "一、不怕辣 / 辣不怕 / 怕不辣",
          cols: ["句子", "结构", "意义"],
          rows: [
            ["不怕辣", "否定式动宾结构", "不害怕辣"],
            ["辣不怕", "话题—说明（宾语前置以示强调）", "辣也不怕"],
            ["怕不辣", "肯定式动宾结构，宾语为否定短语“不辣”", "只怕不辣"]
          ] },
        { id: "r6-1b", type: "notes", kicker: "一", tag: "“不”的位置决定意义", heading: "分析", labelWidth: 120,
          blocks: [
            { label: "（1）", text: "“不怕辣”是一般陈述，只说明一个事实：说话人能吃辣。" },
            { label: "（2）", text: "“辣不怕”把“辣”放在话题位置，强调说话人面对辣的态度：再辣也不在乎，表现出一种自信。" },
            { label: "（3）", text: "“怕不辣”则完全反转：说话人怕的不再是“辣”，而是“不辣”。不仅不怕，而且嗜辣。" }
          ] },
        { id: "r6-1c", type: "notes", kicker: "一", tag: "“不”的位置决定意义", heading: "分析", labelWidth: 120,
          blocks: [
            { label: "（4）", text: "从常用程度看，三者呈递减趋势；从强调色彩看，三者呈递增趋势。说话人可以借助不常用的结构来突出要表达的意思。字不变，只改变“不”的位置，“不怕”的程度便层层加深。" }
          ] },
        { id: "r6-1d", type: "table", kicker: "一", tag: "同类表达", heading: "同类表达",
          cols: ["例子", "意义"],
          rows: [
            ["不很好 / 很不好", "不太好 / 非常不好"],
            ["不都是 / 都不是", "并非全部都是 / 全部都不是"],
            ["不全对 / 全不对", "不完全对 / 完全不对"],
            ["不一定去 / 一定不去", "未必去 / 肯定不去"]
          ] },
        { id: "r6-1e", type: "text", kicker: "一", tag: "同类表达", heading: "部分否定与全部否定",
          body: "每组用字相同。“不”位于“很”“都”“全”“一定”等副词之前时，一般表示部分否定，语气较轻，留有余地；位于这些副词之后时，一般表示全部否定，语气较重，态度坚决。在交际中，汉语使用者往往倾向于选择“不很好”“不太好”这类较轻的说法来代替“很不好”，使话语不那么生硬。" },
        { id: "r6-1f", type: "notes", kicker: "一", tag: "“不”的位置决定意义", heading: "文化内涵", labelWidth: 120,
          blocks: [
            { label: "（1）", text: "意合语法，重视语义。汉语偏重意合，句子成分之间主要依靠语义关系和语序来连接，形式标志较少。而语义规律又受到思维规律和道德观念的影响，这正是汉语意合语法背后的文化因素。" },
            { label: "（2）", text: "以排列改变意义。英语往往通过词形变化来改变意义；汉语则可以通过语序变化使意义发生明显改变。这种排列方式反映了说话人的思维方式和态度。" }
          ] },
        { id: "r6-1g", type: "notes", kicker: "一", tag: "“不”的位置决定意义", heading: "文化内涵", labelWidth: 120,
          blocks: [
            { label: "（3）", text: "饮食文化融入语法。这句话本是民间俗语，常用来风趣地比较各地人吃辣的习惯。此语有多种版本，较常见的说法是：四川人不怕辣，贵州人辣不怕，湖南人怕不辣。三种语序被用来为各地人的“嗜辣程度”排名。" }
          ] },

        // 二、否定格式“A而不B”
        { id: "r6-2a", type: "words", kicker: "二", tag: "否定格式“A而不B”", heading: "二、上而不骄、高而不危、满而不溢", cols: 3,
          items: [
            { big: "上而不骄", note: "居上位而不骄傲。" },
            { big: "高而不危", note: "处高位而无危险。" },
            { big: "满而不溢", note: "充满而不外溢。" }
          ] },
        { id: "r6-2b", type: "notes", kicker: "二", tag: "否定格式“A而不B”", heading: "分析", labelWidth: 120,
          blocks: [
            { label: "（1）", text: "前项A表示一种状态：居上、处高、充满。" },
            { label: "（2）", text: "“上则骄”“高则危”“满则溢”是事物顺势发展时常见的自然结果。" },
            { label: "（3）", text: "后项中的“不”恰恰阻断了这种结果。仅用一个简短格式，便表达出一种行为准则：达到而不过度。" }
          ] },
        { id: "r6-2c", type: "words", kicker: "二", tag: "否定格式“A而不B”", heading: "同类表达（一）", cols: 1,
          items: [
            { line: "过犹不及：做过头和做不到同样不好。" },
            { line: "不偏不倚：不偏向任何一方。" },
            { line: "欲速则不达：过于求快，反而达不到目的。" },
            { line: "乐而不淫，哀而不伤（《论语·八佾》）：快乐而不过分，悲哀而不伤身。" },
            { line: "和而不同（《论语·子路》）：和睦相处而不盲目附和。" }
          ] },
        { id: "r6-2d", type: "words", kicker: "二", tag: "否定格式“A而不B”", heading: "同类表达（二）", cols: 1,
          items: [
            { line: "威而不猛（《论语·述而》）：威严而不凶猛。" },
            { line: "群而不党（《论语·卫灵公》）：合群而不结党营私。" },
            { line: "不卑不亢：既不自卑，也不高傲。" },
            { line: "不骄不躁：不骄傲，不急躁。" }
          ] },
        { id: "r6-2e", type: "notes", kicker: "二", tag: "否定格式“A而不B”", heading: "文化内涵", labelWidth: 120,
          blocks: [
            { label: "（1）", text: "中庸与节制。传统文化反对单极发展。儒家主张“制节谨度”，认为唯有如此才能利身、利民、利国。这一观念促成了整体思维的形成：全面把握事物，不偏不倚，讲究一个“度”。" },
            { label: "（2）", text: "辩证思维。“过犹不及”被视为中国传统哲学辩证思维的典型表达：事物各方面相互联系、相互渗透，互为依靠、互为因果。“欲速则不达”与“以退为进”“以屈求伸”一起，反映出一种在传统文化中影响深远的思维与处世模式。" }
          ] },
        { id: "r6-2f", type: "notes", kicker: "二", tag: "否定格式“A而不B”", heading: "文化内涵", labelWidth: 120,
          blocks: [
            { label: "（3）", text: "儒家渊源。《论语》中的“乐而不淫”“和而不同”“威而不猛”“群而不党”与“上而不骄”同属“A而不B”格式，每一句都划定了一条不可逾越的界限。可见这一简短否定格式与儒家中庸思想密切相关，并通过“不卑不亢”“不骄不躁”等同一精神的成语进入日常语言。" }
          ] },

        // 三、隐含否定与委婉表达
        { id: "r6-3a", type: "words", kicker: "三", tag: "隐含否定与委婉表达", heading: "三、明辨是非、长短处", cols: 1,
          items: [
            { big: "要明辨是非：要分清对错。" },
            { big: "每个人都有自己的长短处，所以要善于向别人学习。" }
          ] },
        { id: "r6-3b", type: "notes", kicker: "三", tag: "隐含否定与委婉表达", heading: "分析", labelWidth: 120,
          blocks: [
            { label: "（1）", text: "第一句说“是非”，但重心偏向“非”：需要分辨的主要是错误的一面。" },
            { label: "（2）", text: "第二句说“长短处”，但重心偏向“短处”，因为说话人是在劝人向别人学习。" },
            { label: "（3）", text: "说话人不直接否定“这是错的”“你不行”，而是把坏的与好的配成一对：坏的是重心，好的只是陪衬。这种说法使批评或劝告更加温和。" }
          ] },
        { id: "r6-3c", type: "words", kicker: "三", tag: "隐含否定与委婉表达", heading: "同类表达", cols: 1,
          items: [
            { line: "是非、然否、利害、好坏、得失：在这些复合词中，肯定的、好的成分一般在前，否定的、坏的成分一般在后。这是一种倾向而非绝对规律，如“祸福”便是祸在前、福在后。" },
            { line: "搬弄是非、惹是非：这里的“是非”整体带有贬义，指纠纷、麻烦，“是”的意义几乎消失。" }
          ] },
        { id: "r6-3d", type: "words", kicker: "三", tag: "隐含否定与委婉表达", heading: "同类表达", cols: 1,
          items: [
            { line: "不知好歹：意义偏向“歹”。" },
            { line: "不知死活：意义偏向“死”，指不顾危险。" },
            { line: "不太好、不太方便：批评或拒绝时说得较轻，让听话人自己领会。" }
          ] },
        { id: "r6-3e", type: "notes", kicker: "三", tag: "隐含否定与委婉表达", heading: "文化内涵", labelWidth: 120,
          blocks: [
            { label: "（1）", text: "委婉含蓄。谈到坏的、差的事物时，汉语使用者更倾向于把对立的两面并举。以所要否定的一面为重心，以肯定的一面为陪衬，使话语显得委婉得体。" },
            { label: "（2）", text: "维护说话人的形象。这种表达方式可使说话人保持一种超然、大度、公允的形象。" },
            { label: "（3）", text: "价值次序。在许多复合词中，对的、好的一般在前，错的、坏的一般在后。这反映了汉民族传统观念中美丑、先后、轻重之分的倾向。" }
          ] },
        { id: "r6-sum", type: "text", kicker: "小结", tag: "汉语简短否定形式与文化", heading: "小结",
          body: "同样是简短否定，改变“不”的位置，表达程度随之改变；把“不”放进“A而不B”格式，便成为中庸的行为准则；借助对立成分进行隐含否定，则形成委婉的表达方式。因此，汉语的否定形式简短，却蕴含着丰富的文化内涵。" }
      ] }
  ],

  /* ---------- Trò chơi trực tiếp (trang type: "live") ----------
     joinUrl : trang người chơi đã đăng công khai; QR = joinUrl + "?ma=MÃPHÒNG".
     supabaseUrl / supabaseKey: hai giá trị CÔNG KHAI của project Supabase (giống web bài giảng HSK4).
     Khoá quản trò do máy trình chiếu tự sinh mỗi phòng, không ghi ở đây. */
  live: {
    joinUrl: "https://dtpmbcnnt-code.github.io/bai-giang/tro-choi/",
    shortUrl: "dtpmbcnnt-code.github.io/bai-giang/tro-choi",
    supabaseUrl: "https://rxpqiaxrysyteemuyeic.supabase.co",
    supabaseKey: "sb_publishable_hnA6t_YWyd-g04jtiCFevw_W4rlPPMj"
  },

  /* ---------- Trò chơi ----------
     joinUrl  : link THAM GIA thật cho người chơi (https://…), QR chỉ mã hoá link này.
     shortUrl : đường dẫn ngắn đã kiểm tra, hiện dưới QR để gõ tay (tuỳ chọn).
     roomCode : mã phòng nếu trò chơi yêu cầu (tuỳ chọn).
     hostUrl  : trang quản trò – chỉ mở ở tab riêng, KHÔNG hiện lên máy chiếu.
                Không dán khoá quản trị/mật khẩu vào đây.
     fallback : câu thảo luận dự phòng ĐÃ DUYỆT, hiện khi chưa có link. */
  games: {
    g1: { title: null, joinUrl: null, shortUrl: null, roomCode: null, hostUrl: null, fallback: null }
  },

  summary: { heading: "总结", points: [] },

  /* Mỗi mục là một dòng trích dẫn đầy đủ, đúng như nhóm duyệt. */
  references: [],

  thanks: { line1: "谢谢大家，", line2: "欢迎提问！" }
};
