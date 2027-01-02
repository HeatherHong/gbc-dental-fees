/* 理解问题：把访客的一句话变成「主题 + 数量」。不联网，不调用 AI，只按关键词判断。
   想让它多认识一个说法，就在对应那一行的 | 之间加词。 */
window.GBC_ENGINE = (() => {
  const R = {
    emer: /can'?t breathe|(trouble|difficulty|hard to) (breath|swallow)|face.{0,12}swoll|swollen (face|cheek|jaw)|fever|(won'?t|doesn'?t|not) stop bleeding|bleeding (won|heav|a lot|does)|knocked out|脸.{0,3}肿|臉.{0,3}腫|呼吸困难|呼吸困難|喘不|吞咽困难|咽不下|发烧|發燒|高烧|血止不住|止不住血|流血不止|一直流血|(牙|歯).{0,4}(撞掉|摔掉|磕掉)|顔.{0,4}腫|息が(でき|苦し)|呼吸が|飲み込(め|みにく)|発熱|熱が(ある|出)|血が止まら|出血が止まら|опух(ло|ла)? ?лиц|лицо.{0,8}опух|от[её]к лица|трудно (дышать|глотать)|температура|кровь не остан|кровотеч|sưng mặt|mặt.{0,6}sưng|khó thở|khó nuốt|sốt|máu không (ngừng|cầm)|нүүр.{0,8}хавд|амьсгал|халуур|цус.{0,8}(тогт|зогс)/,
    sinus: /sinus|上颌窦|上頜竇|上颚窦|サイナス|上顎洞|синус|nang xoang/,
    bone: /bone[- ]?graft|骨移植|植骨|骨粉|骨造成|костн[а-я]+ пластик|ghep xuong|яс нөхөн/,
    full: /hybrid|混合式|ハイブリッド|гибрид|full[- ]?(mouth|arch)|all[- ]?on|all my teeth|全口|半口|全顎|オールオン|全部の歯|все зубы|всех зубов|полност|toan ham|ca ham|nguyen ham|бүх шүд/,
    den: /dentures?\b|flipper|假牙|义齿|義齒|入れ歯|съ[её]мн|протез|rang gia|хиймэл шүд/,
    imp: /implant|megagen|美格真|メガジェン|мегаген|osstem|straumann|奥齿泰|士卓曼|种植|種植|植牙|种牙|種牙|种.{0,4}[颗顆]|缺.{0,4}牙|掉了.{0,3}[颗顆]牙|missing (a )?(tooth|teeth|back)|インプラント|歯がない|имплан|нет зуб|cay ghep|trong rang|mat rang|шүдгүй/,
    ven: /veneer|laminat|贴面|貼面|贴片|貼片|ベニア|ラミネート|винир|ламинат|mat dan|dan su/,
    wh: /whiten|bleach|美白|漂白|牙.{0,2}(黄|黃)|ホワイトニング|отбел|tay trang|цайруул/,
    ortho: /\bbraces?\b|invisalign|orthodon|aligner|矫正|矯正|正畸|隐适美|隱適美|隐形牙套|戴牙套|ブレース|インビザ|マウスピース|брекет|элайнер|ортодонт|nieng rang|гажиг/,
    crn: /\bcrowns?\b|\bcaps?\b|zirconia|牙冠|牙套|烤瓷|全瓷|氧化锆|クラウン|被せ|セラミック|ジルコニア|коронк|mao (rang|su)|boc (rang|su)|бүрээс|титэм/,
    fil: /filling|cavit|decay|caries|inlay|onlay|补牙|補牙|蛀牙|龋|齲|嵌体|嵌體|树脂|樹脂|虫歯|詰め物|レジン|インレー|アンレー|пломб|кариес|вкладк|накладк|tram rang|sau rang|ломбо|цоор|инлэй/,
    rct: /root[- ]?canal|\brct\b|根管|神经|神經|根の治療|лечени[ея] канал|каналов|dieu tri tuy|chua tuy|lay tuy|сувг/,
    wis: /wisdom|智齿|智齒|智慧齿|阻生|親知らず|зуб(а|ы|ов)? мудрости|rang khon|ухаан шүд|агт араа/,
    ext: /extract|(pull|take|remove).{0,12}(tooth|teeth)|拔牙|拔掉|拔[一二两三四\d]?[颗顆]|抜歯|歯を抜|удал(ить|ени)|вырвать|nho rang|шүд (авах|авахуул)/,
    scal: /scaling|(teeth|dental|tooth|a|deep) clean|cleaning|tartar|洗牙|洁牙|潔牙|牙结石|牙結石|歯石|クリーニング|スケーリング|чистк|зубной камень|cao voi|lay cao|cao rang|шүдний чулуу|чулуу ав/,
    gum: /\bgums?\b|gummy|牙周|牙龈|牙齦|牙肉|露龈|歯周|歯ぐき|歯茎|ガミー|д[её]сн|д[её]сен|\bnuou\b|ho loi|буйл/,
    prop: /sedat|sleep dentist|propofol|an[ae]?esthe|afraid|scared|nervous|(is|will|does) (it|this).{0,12}(hurt|pain)|painful|镇静|鎮靜|睡眠|无痛|無痛|全麻|麻醉|麻药|怕疼|怕痛|疼吗|痛吗|疼不疼|痛不痛|会疼|会痛|鎮静|麻酔|痛いです|痛くない|怖い|седац|наркоз|анестез|боюсь|больно ли|an than|gay me|gay te|so dau|co dau khong|тайвшруул|наркоз|өвдөх үү|айж/,
    same: /same[- ]?day|one[- ]?day|in (a|one) day|当天(能|可以|就|做|完成|取|拿)|當天(能|可以|就|做|完成)|当日(能|可以|做|完成|牙)|一天(内|内能|能|就)|即日|その日のうち|за один день|в тот же день|trong (mot )?ngay|нэг өдөр/,
    exam: /check-?up|\bexam|x-?ray (fee|cost|price)|consultation fee|\bct\b|检查费|檢查費|初诊|初診|挂号费|检查.{0,3}(多少|费|钱)|牙齿检查|检查牙|検査|検診|осмотр|обследован|консультаци|kham (rang|lan dau|tong quat)|phi kham|үзлэг/,
    warr: /warrant|guarantee|保修|保固|质保|質保|保多久|保几年|保証|гаранти|bao hanh|баталгаа/,
    cmp: /differen|which (one|is|brand|implant)|better|compare|\bbest\b|recommend|区别|區別|哪个好|哪個好|哪种|哪種|哪款|怎么选|推荐|推薦|对比|對比|違い|どれ|どちら|おすすめ|選び方|разниц|какой (лучше|выбрать)|отлича|khac (nhau|gi)|loai nao|nen chon|ялгаа|аль нь|ямар.{0,12}сонго/,
    stay: /\b(\d+|one|two|three|four|five|a few) (days?|weeks?|nights?)\b|how many (visits|times|trips|appointments|days)|how long|(\d+|[一二两三四五六七八九十几])\s*(天|周|晚|次)(?!.{0,2}多少钱)|多久|多长时间|多長時間|几趟|行程|[\d一二三四五]+(日間|泊)|何(日|回|泊)|どのくらい|期間|滞在|(сколько|\d+) (дн|раз|времени|визит|поезд)|как долго|bao lau|may (ngay|lan|chuyen)|bao nhieu (ngay|lan|chuyen)|\d+ ngay|хэдэн (өдөр|удаа|хоног)|хэр удаан|\d+ (өдөр|хоног|хоно)/,
    why: /\bwhy\b.{0,40}(price|cost|fee|expensive|cheap|much|choose|you)|why (you|gbc)|(so|too|very) (expensive|cheap)|other (clinic|dentist|hospital|place)s?|licen[cs]e|qualifi|trust|reliab|reputa|(为什么|為什麼|为啥).{0,10}(价|價|贵|貴|钱|錢|收费|便宜|选|你们)|(太|好|有点|比较|这么|那么)(贵|貴)|其他(家|医院|诊所|牙科)|别(家|的(医院|诊所|牙科))|別家|靠谱|可靠|信赖|信賴|执照|執照|资质|資格|资格|优势|高い(です|理由|の|ね)|なぜ|他の(歯科|医院|クリニック)|他院|免許|信頼|почему|дорого|друг(ие|их|ой) клиник|лицензи|довер|квалификац|tai sao|vi sao|(dat|mac) (qua|the|vay)|phong kham khac|giay phep|uy tin|яагаад|үнэтэй юм|өөр эмнэлэг|лиценз|итгэ/,
    walk: /walk[- ]?in|without (an? )?(appointment|booking|reservation)|(不|没|没有|无需|不用)(预约|預約)|直接(去|来|來|过去)|予約(なし|しない|なく)|без записи|khong (can )?(dat|hen)|цаг (авалгүй|захиалалгүй|захиалахгүй)/,
    park: /parking|car park|\bpark (my|the|a|there)|停车|停車|駐車|парков|do xe|dau xe|зогсоол/,
    photo: /photos?\b|picture|\bsend\b.{0,20}(x-?ray|scan|ct)|(use|have|existing).{0,16}x-?ray|dicom|cbct|照片|拍照|发图|片子|X光|x光|写真|レントゲン|фото|снимок|снимк|рентген|\bảnh\b|phim|x-quang|зураг|рентген/,
    ins: /insur|\bnhis\b|保险|保險|医保|醫保|健保|保険|страхов|bao hiem|даатгал/,
    tax: /\btax|\bvat\b|refund|退税|退稅|免税|免稅|增值税|税|налог|ндс|hoan thue|\bthue\b|татвар|нөат/,
    disc: /discount|cheaper|promo|\bdeals?\b|special offer|优惠|優惠|便宜|打折|折扣|活动|割引|キャンペーン|安く|скидк|дешевле|акци|giam gia|khuyen mai|re hon|хямд/,
    pay: /credit card|\bcards?\b|alipay|wechat pay|\bcash\b|\bpay(ment|ing)?\b|instal?ment|支付|付款|刷卡|信用卡|现金|現金|分期|支払|カード|оплат|картой|наличн|thanh toan|the tin dung|tien mat|trả góp|төлбөр.{0,8}төл|картаар|бэлэн/,
    med: /pregnan|breastfeed|allerg|diabet|blood (pressure|thinner)|aspirin|heart (disease|condition|problem)|medication|怀孕|懷孕|孕妇|孕婦|哺乳|过敏|過敏|糖尿病|高血压|高血壓|心脏|心臟|吃药|服药|阿司匹林|妊娠|授乳|アレルギー|血圧|薬|беремен|кормлю|аллерг|диабет|давлени|лекарств|mang thai|cho con bu|di ung|tieu duong|huyet ap|uong thuoc|жирэмс|харшил|даралт|чихрийн шижин/,
    unl: /\b(child|children|kids?|son|daughter)\b|小孩|孩子|儿童|兒童|子ども|子供|реб[её]н|детск|детям|tre em|con (toi|trai|gai)|хүүхэд|botox|night ?guard|retainer|保持器|夜磨牙|磨牙套|リテーナー|ретейнер|ham duy tri/,
    sym: /tooth ?ache|\b(pain|hurts?|aching|ache|sore|sensitive|swollen|bleed(s|ing)?|chipped|cracked|broken?|loose)\b|疼|痛|发酸|牙酸|敏感|松动|鬆動|裂|断了|斷了|崩|掉了|肿|腫|出血|痛い|痛み|しみる|欠け|取れ|ぐらぐら|болит|боль|ноет|чувствит|сломал|шата|đau|nhức|ê buốt|lung lay|(răng|bị) (gãy|vỡ|mẻ)|chảy máu|өвд|эмзэг|хугар|хөдөл|цус гар/,
    lang: /\benglish|\bchinese|japanese|russian|vietnamese|mongolian|interpreter|translat|language|中文|国语|國語|普通话|英语|英文|翻译|翻譯|韩语|韓語|语言|通訳|日本語|英語|中国語|言葉|перевод|по-?русски|русск|английск|phien dich|tieng (viet|anh|han|trung)|орчуул|монголоор|хэл (мэд|дээр)|англи/,
    addr: /address|\bwhere\b|locat|direction|subway|\bstation\b|\bmap\b|get there|地址|在哪|哪里|哪裡|哪儿|位置|怎么走|怎么去|怎麼去|地铁|地鐵|路线|住所|場所|どこ|アクセス|駅|行き方|адрес|где|метро|добраться|dia chi|o dau|duong di|хаяг|хаана|метро/,
    hours: /\bhours?\b|\bopen(ing)?\b|\bclos(e|ed|ing)\b|sunday|saturday|weekend|holiday|today|tomorrow|营业|營業|几点|幾點|周末|週末|周日|周六|星期|开门|開門|关门|關門|上班|休息|放假|今天|明天|診療時間|営業|何時|日曜|土曜|週末|祝日|今日|明日|часы|работает|выходн|воскрес|суббот|открыт|сегодня|завтра|gio (lam|mo|dong)|mo cua|may gio|chu nhat|thu bay|cuoi tuan|hom nay|ngay mai|цагийн хуваарь|хэдэн цаг|ажилла|бямба|ням гараг|өнөөдөр|маргааш|нээлттэй/,
    book: /\bbook(ing)?\b|appointment|reserv|schedule|预约|預約|挂号|約診|约个|予約|запис|dat (lich|hen)|hen (kham|lich)|цаг (авах|захиал|авъя)/,
    human: /(real|a|actual) (person|human)|\bstaff\b|\bagent\b|(speak|talk) (to|with)|whats ?app|wechat|\bline(で|を|は|の| ?id| ?qr| account)|(on|via|by|use|have|through) line\b|\bphone\b|\bcall\b|contact|are you (a )?(bot|ai|human|robot|real)|人工|客服|真人|机器人|機器人|微信|电话|電話|联系|聯繫|スタッフ|連絡|担当者|ロボット|人と話|оператор|человек|сотрудник|связаться|телефон|бот\b|nhan vien|nguoi that|lien he|dien thoai|ажилтан|холбогд|утас/
  };
  const COST = /price|cost|\bfees?\b|how much|quote|estimate|多少钱|多少錢|费用|費用|价格|價格|价钱|价目|报价|收费|贵吗|いくら|料金|値段|費用|цен|стоим|стоит|прайс|\bgia\b|bao nhieu|chi phi|үнэ|төлбөр|хэд вэ/;
  const THX = /^(thanks?|thank you|thx|ok(ay)?|great|谢谢|多谢|感谢|好的|謝謝|ありがとう|спасибо|cam on|баярлалаа)/;
  const HI = /^(hi|hello|hey|good (morning|afternoon|evening)|您好|你好|哈喽|嗨|こんにちは|はじめまして|здравствуйте|привет|добрый|xin chao|chao|сайн байна уу)/;
  const CURW = [["USD",/\busd\b|us dollar|美元|美金|米ドル|доллар|đô la/],["AUD",/\baud\b|australian dollar|澳元|澳币|豪ドル/],["EUR",/\beur(os?)?\b|欧元|歐元|ユーロ|евро/],["CNY",/\bcny\b|\brmb\b|yuan|人民币|人民幣|人民元|юан/],["JPY",/\bjpy\b|\byen\b|日元|日圆|日本円|иен/],["RUB",/\brub\b|rouble|ruble|卢布|рубл/],["VND",/\bvnd\b|越南盾|việt nam đồng/],["MNT",/\bmnt\b|tugrik|төгрөг/]];

  const strip = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const TOPICS = ["sinus","full","imp","bone","den","ven","wh","ortho","crn","fil","rct","wis","ext","scal","gum","prop","exam","same"];
  const INFO = ["why","warr","cmp","stay","walk","park","photo","ins","tax","disc","pay","med","unl","sym","lang","addr","hours","book","human"];

  const W = {one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,一:1,二:2,两:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,
    один:1,два:2,две:2,три:3,четыре:4,пять:5,шесть:6,mot:1,hai:2,ba:3,bon:4,nam:5,sau:6,нэг:1,хоёр:2,гурван:3,дөрвөн:4,таван:5,зургаан:6};
  function qty(t) {
    const s = strip(t.toLowerCase()).replace(/\d+\s*[~–-]\s*\d+/g, " ");
    let m = s.match(/(\d{1,2}|十[一二三四五六]|二十[一二三四五六七八]?|[一二两兩三四五六七八九十])\s*(?:颗|顆|个|個|只|枚|片|本|歯)(?!月)/);
    if (!m) m = s.match(/(?:^|[^\d:.])(\d{1,2})\s*(?:x\s*)?(?:osstem|straumann|dental|same[- ]day|front|back|upper|lower|new|ceramic|missing)?\s*(?:implant|veneer|crown|filling|inlay|onlay|tooth|teeth|имплант|винир|коронк|зуб|пломб|rang|mao|mat dan|cai|chiec|имплант|винир|шүд|бүрээс|ломбо|ширхэг)/);
    if (!m) m = s.match(/(?:^|\s)(one|two|three|four|five|six|seven|eight|nine|ten|один|два|две|три|четыре|пять|шесть|mot|hai|ba|bon|nam|нэг|хоёр|гурван|дөрвөн|таван|зургаан)\s+(?:\S+\s+)?(?:implant|veneer|crown|filling|inlay|onlay|tooth|teeth|имплант|винир|коронк|зуб|пломб|rang|mao|mat dan|cai|chiec|шүд|бүрээс|ломбо)/);
    if (!m) m = s.match(/^\s*(\d{1,2})\s*[?？呢]*\s*$/);
    if (!m) return 0;
    const x = m[1];
    let n = /^\d/.test(x) ? +x : W[x];
    if (!n && x.startsWith("二十")) n = 20 + (W[x[2]] || 0);
    if (!n && x.startsWith("十")) n = 10 + (W[x[1]] || 0);
    return n >= 1 && n <= 32 ? n : 0;
  }
  function lang(t, cur) {
    if (/[\u3040-\u30ff]/.test(t)) return "ja";
    if (/[\u4e00-\u9fff]/.test(t)) return cur === "ja" && t.length < 5 ? "ja" : "zh";
    if (/[\u0400-\u04ff]/.test(t)) return /[өүӨҮ]|байна|баярлалаа|хэд вэ|хаана/i.test(t) ? "mn" : cur === "mn" ? "mn" : "ru";
    if (/[àáèéìíòóùúýăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉĩọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ]/i.test(t)) return "vi";
    const words = t.match(/[a-z]{2,}/gi) || [];
    return words.length >= 2 && cur !== "vi" ? "en" : cur;
  }
  function parse(text, last) {
    const raw = text.toLowerCase().normalize("NFC"), a = strip(raw), hit = k => R[k].test(raw) || R[k].test(a);
    const out = {q: qty(text), cost: COST.test(raw) || COST.test(a), keys: [], cur: (CURW.find(([, r]) => r.test(raw)) || [])[0]};
    if (hit("emer")) { out.keys = ["emer"]; return out; }
    let tp = TOPICS.filter(hit), inf = INFO.filter(hit);
    const has = k => tp.includes(k) || inf.includes(k), drop = (...k) => { tp = tp.filter(x => !k.includes(x)); inf = inf.filter(x => !k.includes(x)); };
    // 互相包含的说法，只留更准确的一个
    if (has("sinus") && !/implant|种植牙|種植牙|インプラント|имплан/.test(raw)) drop("imp");
    if (has("imp") || has("full")) drop("bone");
    if (has("full")) drop("imp", "stay", "den");
    if (has("ortho")) drop("crn", "imp");
    if (has("wis")) drop("ext");
    if (has("rct")) drop("gum");
    if (/(为什么|為什麼|为啥).{0,4}(疼|痛)/.test(raw)) drop("prop");
    if (has("prop")) drop("sym");
    if (has("gum") || has("wis") || has("ortho")) { if (!/疼|痛|hurt|\bpain|болит|боль|đau|өвд/.test(raw)) drop("sym"); }
    if (has("warr")) drop("stay", "ins");
    if (has("why") && has("sym") && !out.cost) drop("why");
    if (has("why")) { drop("cmp", "disc"); out.cost = false; }
    if (has("walk")) drop("book", "hours");
    if (has("pay")) drop("human", "ins");
    if (has("photo")) drop("exam", "human");
    if (has("unl") && /retainer|保持器|リテーナー|ретейнер/.test(raw)) drop("ortho");
    if (has("book") || has("human")) { if (tp.length || /预约|book|appoint|予約|запис/.test(raw)) drop("hours"); }
    if (has("lang") && /(speak|talk) (to|with)|人工|真人/.test(raw) === false) drop("human");
    if (has("same")) drop("stay");
    if (has("exam") && tp.length > 1 && !out.cost) drop("exam");
    if (has("imp") && has("crn") && /includ|包含|含|込み|включ|bao gom|багт/.test(raw)) drop("crn");
    // 追问：没说项目时，沿用上一个项目
    const noTopic = !tp.length;
    if (noTopic && last && (out.q || out.cost || inf.includes("stay") && last === "imp") && !inf.some(k => ["tax","pay","disc","warr","unl","ins","park"].includes(k))) { tp = [last]; }
    out.topics = tp;
    // 组合成要回答的条目
    const k = [];
    if (inf.includes("med")) k.push("med");
    if (inf.includes("sym")) k.push("sym");
    if (inf.includes("unl")) k.push("unl");
    const only = (inf.includes("warr") || inf.includes("stay") || inf.includes("cmp") || inf.includes("photo") || inf.includes("med") || inf.includes("why")) && !out.cost && !out.q;
    for (const t of tp) {
      if (t === "imp") {
        if (inf.includes("cmp")) k.push("cmp");
        else if (!only) k.push("imp");
        if (inf.includes("stay")) k.push("impStay");
      } else if (!((inf.includes("warr") || inf.includes("why")) && !out.cost)) k.push(t);
    }
    if (inf.includes("why")) k.push("why");
    if (inf.includes("warr")) k.push("warr");
    if (inf.includes("cmp") && !tp.length) k.push("cmp");
    if (inf.includes("stay") && !tp.includes("imp") && !tp.includes("scal")) k.push("stay");
    for (const i of ["walk","park","photo","ins","tax","disc","pay","lang","addr","hours","book","human"]) if (inf.includes(i)) k.push(i);
    out.keys = [...new Set(k)].slice(0, 4);
    if (!out.keys.length) {
      if (out.cur) out.keys = ["fx"];
      else if (THX.test(raw) || THX.test(a)) out.keys = ["thx"];
      else if (out.cost) out.keys = ["menu"];
      else if ((HI.test(raw) || HI.test(a)) && raw.length < 40) out.keys = ["hi"];
      else out.keys = ["no"];
    }
    return out;
  }
  // 从首页 index.html 读取价格、项目名称和汇率，保证两边永远一致
  function readFees(html) {
    const rates = JSON.parse(html.match(/\/\*RATES\*\/const RATES=(\{.*?\});\/\*END\*\//)[1]);
    const cut = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); if (i < 0 || j < 0) throw new Error("fee data not found: " + a); return html.slice(i, j); };
    const {CUR} = new Function(cut("const CUR=[", "/* per:") + ";return {CUR}")();
    const {S, X, WHY, WHYON} = new Function(cut("const S=[", "/* sinus lift diagrams") + ";return {S,X,WHY:typeof WHY==='undefined'?null:WHY,WHYON:typeof WHYON==='undefined'?[]:WHYON}")();
    const P = {};
    S.forEach(pg => pg.tables.forEach(tb => tb.rows.forEach(([id, k, v, , hi]) => { P[id] = {krw: k, hi: hi || k, vat: !!v}; })));
    const lg = html.match(/<header class="brand"><img src="(data:image\/png;base64,[^"]+)"/);
    return {rates, CUR, X, P, WHY, WHYON, logo: lg ? lg[1] : ""};
  }
  return {parse, lang, qty, readFees};
})();
