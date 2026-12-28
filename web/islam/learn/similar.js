

(function (root) {
  'use strict';
  if (root.FawzSimilar) return;
  var DATA_URL = '/islam/learn/data/similar-v1.json?v=b00766151b11';
  var TEXT_URL = '/islam/quran-data/reader-v1.json?v=7f30c647331a61100ebf24a80507dc0fcdd9f2df97f1312b5b2dfcb982a7f326';
  var AR = /[\u0621-\u064A\u0671-\u06D3]/;  
  var COUNTS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
  var OFF = [], TOTAL = 0; COUNTS.forEach(function (c) { OFF.push(TOTAL); TOTAL += c; });
  function gi(s, a) { return OFF[s - 1] + a - 1; }
  function sa(g) { var s = 1; while (s < 114 && OFF[s] <= g) s++; return [s, g - OFF[s - 1] + 1]; }

   
  var S = {
    ar: ['آيات متشابهة', 'الكلمات المعلَّمة هي مواضع الاختلاف', 'أيّهما هذه الآية؟', 'لا توجد آيات متشابهة داخل ما تحفظه. اختر نوعًا آخر.', 'آية تشبهها، ويسهل الخلط بينهما'],
    en: ['Similar ayahs', 'Marked words are where they differ', 'Which one is this ayah?', 'No similar ayahs within what you have memorized. Pick another kind.', 'A look-alike ayah: easy to mix up'],
    ur: ['ملتی جلتی آیات', 'نشان زدہ الفاظ پر دونوں میں فرق ہے', 'ان میں سے یہ آیت کون سی ہے؟', 'آپ کے حفظ میں کوئی ملتی جلتی آیات نہیں۔ دوسری قسم چنیں۔', 'ملتی جلتی آیت: دونوں آسانی سے گڈمڈ ہو جاتی ہیں'],
    id: ['Ayat-ayat serupa', 'Kata yang ditandai adalah perbedaannya', 'Yang mana ayat ini?', 'Tidak ada ayat serupa dalam hafalan Anda. Pilih jenis lain.', 'Ayat yang mirip: mudah tertukar'],
    tr: ['Benzer ayetler', 'İşaretli kelimeler farklı olan yerlerdir', 'Bu ayet hangisi?', 'Ezberinizde benzer ayet yok. Başka bir tür seçin.', 'Benzer ayet: kolayca karıştırılır'],
    bn: ['সদৃশ আয়াত', 'চিহ্নিত শব্দগুলোতেই পার্থক্য', 'এই আয়াতটি কোনটি?', 'আপনার মুখস্থ অংশে কোনো সদৃশ আয়াত নেই। অন্য ধরন বেছে নিন।', 'সদৃশ আয়াত: সহজেই গুলিয়ে যায়'],
    fa: ['آیات مشابه', 'واژه‌های نشان‌دار محل تفاوت‌اند', 'کدام یک این آیه است؟', 'در محفوظات شما آیهٔ مشابهی نیست. نوع دیگری انتخاب کنید.', 'آیهٔ مشابه: به‌آسانی با هم اشتباه می‌شوند'],
    fr: ['Versets similaires', 'Les mots marqués sont les différences', 'Lequel est ce verset ?', 'Aucun verset similaire dans ce que vous avez mémorisé. Choisissez un autre type.', 'Un verset ressemblant : facile à confondre'],
    ms: ['Ayat-ayat serupa', 'Perkataan bertanda ialah perbezaannya', 'Yang manakah ayat ini?', 'Tiada ayat serupa dalam hafalan anda. Pilih jenis lain.', 'Ayat yang mirip: mudah tertukar'],
    ha: ['Ayoyi masu kama da juna', 'Kalmomin da aka yi wa alama su ne bambancin', 'Wanne ne wannan ayar?', 'Babu ayoyi masu kama a cikin abin da ka haddace. Zaɓi wani nau\'i.', 'Aya mai kama: ana saurin rikita su'],
    sw: ['Aya zinazofanana', 'Maneno yaliyowekwa alama ndiyo tofauti', 'Ipi ni aya hii?', 'Hakuna aya zinazofanana katika ulichohifadhi. Chagua aina nyingine.', 'Aya inayofanana: ni rahisi kuzichanganya'],
    ru: ['Похожие аяты', 'Отмеченные слова — места различий', 'Какой из них этот аят?', 'Среди выученного нет похожих аятов. Выберите другой вид.', 'Похожий аят: их легко спутать'],
    de: ['Ähnliche Verse', 'Markierte Wörter sind die Unterschiede', 'Welcher ist dieser Vers?', 'In deinem Auswendiggelernten gibt es keine ähnlichen Verse. Wähle eine andere Art.', 'Ein ähnlicher Vers: leicht zu verwechseln'],
    es: ['Aleyas similares', 'Las palabras marcadas son las diferencias', '¿Cuál es esta aleya?', 'No hay aleyas similares en lo que has memorizado. Elige otro tipo.', 'Una aleya parecida: fácil de confundir'],
    hi: ['मिलती-जुलती आयतें', 'चिह्नित शब्द ही अंतर हैं', 'इनमें से यह आयत कौन-सी है?', 'आपके याद किए हिस्से में कोई मिलती-जुलती आयत नहीं। कोई दूसरा प्रकार चुनें।', 'मिलती-जुलती आयत: दोनों आसानी से गड़बड़ा जाती हैं'],
    ps: ['ورته آيتونه', 'نښه شوې کلمې د توپير ځايونه دي', 'له دې دوو کوم يو دا آيت دی؟', 'ستاسو په حفظ کې ورته آيتونه نشته. بل ډول وټاکئ.', 'ورته آيت: ژر سره ګډوډېږي'],
    so: ['Aayado isku eg', 'Erayada la calaamadiyey waa meelaha ay ku kala duwan yihiin', 'Midkee waa aayaddan?', 'Waxaad xifdisay kuma jiraan aayado isku eg. Dooro nooc kale.', 'Aayad la mid ah: si fudud ayaa loo isku qasaa'],
    ku: ['ئایەتە لێکچووەکان', 'وشە نیشانکراوەکان شوێنی جیاوازین', 'کامیان ئەم ئایەتەیە؟', 'لەوەی لەبەرت کردووە ئایەتی لێکچوو نییە. جۆرێکی تر هەڵبژێرە.', 'ئایەتێکی لێکچوو: ئاسان تێکەڵ دەبن'],
    uz: ['O‘xshash oyatlar', 'Belgilangan so‘zlar — farqli joylar', 'Qaysi biri shu oyat?', 'Yodlaganlaringiz ichida o‘xshash oyatlar yo‘q. Boshqa turni tanlang.', 'O‘xshash oyat: osongina adashtiriladi'],
    az: ['Oxşar ayələr', 'İşarələnmiş sözlər fərqli yerlərdir', 'Bu ayə hansıdır?', 'Əzbərlədiklərinizdə oxşar ayə yoxdur. Başqa növ seçin.', 'Oxşar ayə: asanlıqla qarışdırılır'],
    sq: ['Ajete të ngjashme', 'Fjalët e shënuara janë dallimet', 'Cili është ky ajet?', 'Nuk ka ajete të ngjashme në atë që keni mësuar përmendësh. Zgjidhni një lloj tjetër.', 'Ajet i ngjashëm: ngatërrohen lehtë'],
    pt: ['Versículos semelhantes', 'As palavras marcadas são as diferenças', 'Qual é este versículo?', 'Não há versículos semelhantes no que você memorizou. Escolha outro tipo.', 'Um versículo parecido: fácil de confundir'],
    it: ['Versetti simili', 'Le parole evidenziate sono le differenze', 'Quale è questo versetto?', 'Nessun versetto simile in ciò che hai memorizzato. Scegli un altro tipo.', 'Un versetto simile: facile da confondere'],
    nl: ['Gelijkende verzen', 'Gemarkeerde woorden zijn de verschillen', 'Welke is dit vers?', 'Geen gelijkende verzen in wat je uit je hoofd kent. Kies een ander soort.', 'Een gelijkend vers: makkelijk te verwarren'],
    bs: ['Slični ajeti', 'Označene riječi su razlike', 'Koji je ovaj ajet?', 'U onome što ste naučili napamet nema sličnih ajeta. Odaberite drugu vrstu.', 'Sličan ajet: lako se pomiješaju'],
    pl: ['Podobne ajaty', 'Zaznaczone słowa to różnice', 'Który to jest ten ajat?', 'W tym, czego się nauczyłeś na pamięć, nie ma podobnych ajatów. Wybierz inny rodzaj.', 'Podobny ajat: łatwo je pomylić'],
    ml: ['സമാനമായ ആയത്തുകൾ', 'അടയാളപ്പെടുത്തിയ വാക്കുകളാണ് വ്യത്യാസം', 'ഇവയിൽ ഈ ആയത്ത് ഏതാണ്?', 'നിങ്ങൾ മനഃപാഠമാക്കിയതിൽ സമാന ആയത്തുകളില്ല. മറ്റൊരു തരം തിരഞ്ഞെടുക്കുക.', 'സമാനമായ ആയത്ത്: എളുപ്പം മാറിപ്പോകും'],
    ta: ['ஒத்த வசனங்கள்', 'குறிக்கப்பட்ட சொற்களே வேறுபாடுகள்', 'இவற்றில் இந்த வசனம் எது?', 'நீங்கள் மனனம் செய்ததில் ஒத்த வசனங்கள் இல்லை. வேறு வகையைத் தேர்ந்தெடுக்கவும்.', 'ஒத்த வசனம்: எளிதில் குழப்பமாகும்'],
    te: ['పోలిన ఆయతులు', 'గుర్తించిన పదాలే తేడాలు', 'వీటిలో ఈ ఆయతు ఏది?', 'మీరు కంఠస్థం చేసిన దానిలో పోలిన ఆయతులు లేవు. వేరే రకం ఎంచుకోండి.', 'పోలిన ఆయతు: సులభంగా కలగలిసిపోతాయి'],
    gu: ['મળતી આવતી આયતો', 'ચિહ્નિત શબ્દો જ તફાવત છે', 'આમાંથી આ આયત કઈ છે?', 'તમે યાદ કરેલામાં મળતી આવતી આયતો નથી. બીજો પ્રકાર પસંદ કરો.', 'મળતી આવતી આયત: સહેલાઈથી ગૂંચવાય છે'],
    pa: ['ملدیاں جلدیاں آیتاں', 'نشان لگے لفظ فرق دیاں تھاواں نیں', 'ایہناں وچوں ایہ آیت کیہڑی اے؟', 'تہاڈے حفظ وچ کوئی ملدیاں جلدیاں آیتاں نہیں۔ کوئی ہور قسم چنو۔', 'ملدی جلدی آیت: سوکھیاں رل جاندیاں نیں'],
    sd: ['ملندڙ جلندڙ آيتون', 'نشان لڳل لفظ فرق جون جايون آهن', 'انهن مان هي آيت ڪهڙي آهي؟', 'توهان جي حفظ ۾ ملندڙ آيتون ناهن. ٻي قسم چونڊيو.', 'ملندڙ آيت: آسانيءَ سان گڏجي وينديون آهن'],
    zh: ['相似经文', '标记的词是不同之处', '哪一个是这节经文？', '你背诵的内容中没有相似经文。请选择其他类型。', '相似经文：容易混淆'],
    th: ['อายะฮ์ที่คล้ายกัน', 'คำที่ทำเครื่องหมายคือจุดที่ต่างกัน', 'ข้อใดคืออายะฮ์นี้?', 'ไม่มีอายะฮ์ที่คล้ายกันในส่วนที่คุณท่องจำ เลือกแบบอื่น', 'อายะฮ์ที่คล้ายกัน: สับสนได้ง่าย'],
    vi: ['Các câu kinh giống nhau', 'Những từ được đánh dấu là chỗ khác nhau', 'Câu nào là câu kinh này?', 'Không có câu kinh giống nhau trong phần bạn đã thuộc. Hãy chọn loại khác.', 'Câu kinh giống nhau: dễ nhầm lẫn'],
    tl: ['Magkakahawig na ayah', 'Ang mga markadong salita ang pagkakaiba', 'Alin ang ayah na ito?', 'Walang magkakahawig na ayah sa iyong naisaulo. Pumili ng ibang uri.', 'Kahawig na ayah: madaling mapagpalit'],
    am: ['ተመሳሳይ አንቀጾች', 'ምልክት የተደረገባቸው ቃላት ልዩነቶቹ ናቸው', 'ከእነዚህ ይህ አንቀጽ የትኛው ነው?', 'በሸመደዱት ውስጥ ተመሳሳይ አንቀጾች የሉም። ሌላ ዓይነት ይምረጡ።', 'ተመሳሳይ አንቀጽ፦ በቀላሉ ይምታታሉ'],
    yo: ['Àwọn ẹsẹ tó jọra', 'Àwọn ọ̀rọ̀ tí a sàmì sí ni ìyàtọ̀', 'Èwo ni ẹsẹ yìí?', 'Kò sí ẹsẹ tó jọra nínú ohun tí o ti há sórí. Yan irú mìíràn.', 'Ẹsẹ tó jọra: ó rọrùn láti dà wọ́n pọ̀'],
    kk: ['Ұқсас аяттар', 'Белгіленген сөздер — айырмашылықтар', 'Бұл аят қайсысы?', 'Жатталғандарыңызда ұқсас аят жоқ. Басқа түрін таңдаңыз.', 'Ұқсас аят: оңай шатастырылады'],
    ky: ['Окшош аяттар', 'Белгиленген сөздөр — айырмачылыктар', 'Бул аят кайсынысы?', 'Жаттагандарыңызда окшош аят жок. Башка түрүн тандаңыз.', 'Окшош аят: оңой эле чаташат'],
    tg: ['Оятҳои монанд', 'Калимаҳои ишорашуда фарқҳоянд', 'Кадомаш ҳамин оят аст?', 'Дар ҳифзи шумо оятҳои монанд нестанд. Навъи дигарро интихоб кунед.', 'Ояти монанд: зуд омехта мешаванд'],
    ug: ['ئوخشاش ئايەتلەر', 'بەلگە قويۇلغان سۆزلەر پەرقلىق جايلار', 'بۇ ئايەت قايسىسى؟', 'يادلىغانلىرىڭىزدا ئوخشاش ئايەت يوق. باشقا تۈرنى تاللاڭ.', 'ئوخشاش ئايەت: ئاسانلا ئارىلىشىپ كېتىدۇ']
  };
  var K = { title: 0, hint: 1, q: 2, none: 3, mix: 4 };
  function J() { return root.JawnaSettings || null; }
  function lang() { try { var l = J() && J().lang && J().lang(); return S[l] ? l : (l ? 'en' : 'ar'); } catch (_) { return 'ar'; } }
  function t(k) { return S[lang()][K[k]]; }
  function arDigits(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function jt(k) { try { var v = J() && J().t ? J().t(k) : null; return v && v !== k ? v : null; } catch (_) { return null; } }
  function jtx(k) { try { var v = J() && J().tExact ? J().tExact(k) : null; return v && v !== k ? v : null; } catch (_) { return null; } }

   
  var Q = null, P = null, byG = null, loading = null;
  function words(text) { var tok = String(text).split(' '), w = []; tok.forEach(function (x, i) { if (AR.test(x)) w.push(i); }); return { tok: tok, w: w }; }
  function text(g) { var p = sa(g), s = Q && Q.surahs[p[0] - 1], v = s && s.verses[p[1] - 1]; return v ? String(v[0]) : ''; }
  function surahName(s) { var x = Q && Q.surahs[s - 1]; return x ? x.name : ''; }
  function getText() {
    var R = root.FawzReader; try { if (!R && root.parent !== root) R = root.parent.FawzReader; } catch (_) {}  
    try { if (R && typeof R.fullQuran === 'function') return R.fullQuran().then(function (j) { if (j && j.surahs && j.surahs.length === 114) return j; throw 0; }).catch(fetchText); } catch (_) {}
    return fetchText();
  }
  function fetchText() { return fetch(TEXT_URL).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
   
  function check(p) {
    var A = words(text(p[0])), B = words(text(p[1]));
    if (p[2] + p[4] > A.w.length || p[3] + p[4] > B.w.length) return false;
    for (var k = 0; k < p[4]; k++) if (A.tok[A.w[p[2] + k]] !== B.tok[B.w[p[3] + k]]) return false;
    return true;
  }
  function load(quran) {
    if (quran && !Q && quran.surahs && quran.surahs.length === 114) Q = quran;
    if (loading) return loading;
    loading = Promise.all([getJSON(DATA_URL), Q ? Promise.resolve(Q) : getText()]).then(function (r) {
      Q = Q || r[1]; byG = {}; P = [];
      (r[0].p || []).forEach(function (p) { if (!check(p)) return; P.push(p); (byG[p[0]] = byG[p[0]] || []).push(p); (byG[p[1]] = byG[p[1]] || []).push(p); });
      return api;
    });
    loading.catch(function () { loading = null; });
    return loading;
  }
  function ready() { return !!byG; }
  function partners(g) { return (byG && byG[g] || []).map(function (p) { return p[0] === g ? p[1] : p[0]; }); }
   
  function pairsIn(inSet) { return (P || []).filter(function (p) { return inSet[p[0]] && inSet[p[1]]; }); }
   
  function diff(ga, gb) {
    var A = words(text(ga)), B = words(text(gb)), a = A.w.map(function (i) { return A.tok[i]; }), b = B.w.map(function (i) { return B.tok[i]; });
    var n = a.length, m = b.length, L = [], i, j;
    for (i = 0; i <= n; i++) { L.push(new Uint16Array(m + 1)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var da = a.map(function () { return 1; }), db = b.map(function () { return 1; });
    i = 0; j = 0;
    while (i < n && j < m) { if (a[i] === b[j]) { da[i] = 0; db[j] = 0; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    return { a: { tok: A.tok, w: A.w, d: da }, b: { tok: B.tok, w: B.w, d: db } };
  }
  function refLabel(g) {
    var p = sa(g), name = surahName(p[0]), lg = lang();
    if (lg === 'ar') return 'سورة ' + name + '، الآية ' + arDigits(p[1]);
    var sn = jt('سورة ' + name) || ('Surah ' + name), tpl = jtx('{s}، الآية {a}');
    if (lg !== 'en' && tpl) return tpl.split('{s}').join(sn).split('{a}').join(String(p[1]));
    return sn + ' · ' + p[0] + ':' + p[1];
  }
   
  function marked(side, cls) {
    var n = document.createElement('p'); n.className = 'sim-ay ' + (cls || ''); n.setAttribute('dir', 'rtl'); n.setAttribute('lang', 'ar'); n.setAttribute('data-no-i18n', '');
    var isW = {}; side.w.forEach(function (ti, k) { isW[ti] = k; });
    side.tok.forEach(function (x, ti) {
      if (ti) n.appendChild(document.createTextNode(' '));
      if (ti in isW && side.d[isW[ti]]) { var s = document.createElement('mark'); s.className = 'sim-d'; s.textContent = x; n.appendChild(s); }
      else n.appendChild(document.createTextNode(x));
    });
    return n;
  }
  function el(tg, c, x) { var n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  var css = el('style');
  css.textContent = '.sim-list{display:grid;gap:8px}.sim-card{padding:10px 12px;border-radius:12px;background:var(--s-cell,var(--card,var(--j-bg-2,#fff)));display:grid;gap:4px}' +
    '.sim-ref{justify-self:start;border:0;background:none;padding:2px 0;margin:0;font:inherit;font-size:13px;font-weight:700;color:var(--accent,var(--j-tint,#0a7));cursor:pointer;text-align:start}' +
    '.sim-ref.this{color:var(--muted,var(--j-label-2,#777));cursor:default}' +
    '.sim-ay{margin:0;font-family:var(--j-font-quran,inherit);font-size:clamp(19px,calc(var(--qsize,28px) * .7),28px);line-height:2;text-align:right}' +
    '.sim-ay mark.sim-d{background:color-mix(in srgb,var(--accent,var(--j-tint,#0a7)) 20%,transparent);color:inherit;border-radius:6px;padding:0 3px;box-decoration-break:clone;-webkit-box-decoration-break:clone}' +
    '.sim-hint{margin:0 0 6px;font-size:13px;color:var(--muted,var(--j-label-2,#777))}.sim-sep{height:1px;background:var(--line,rgba(127,127,127,.25));margin:4px 0}';
  (document.head || document.documentElement).appendChild(css);

   
  function card(ga, gb, onOpen) {
    var d = diff(ga, gb), c = el('div', 'sim-card');
    var r1 = el('span', 'sim-ref this', refLabel(ga)); r1.setAttribute('data-no-i18n', ''); c.appendChild(r1); c.appendChild(marked(d.a));
    c.appendChild(el('div', 'sim-sep'));
    var r2 = el(onOpen ? 'button' : 'span', 'sim-ref' + (onOpen ? '' : ' this'), refLabel(gb)); r2.setAttribute('data-no-i18n', '');
    if (onOpen) { r2.type = 'button'; r2.addEventListener('click', function () { onOpen(gb); }); }
    c.appendChild(r2); c.appendChild(marked(d.b));
    return c;
  }

   
  function sheetAddon() {
    var sheet = document.getElementById('sheet'); if (!sheet || !document.getElementById('sheet-title')) return;
    var KEY = 'jawna.quran.simOpen';
    var open = false; try { open = localStorage.getItem(KEY) === '1'; } catch (_) {}
    var sec = el('section', 'st-sec sim-sec' + (open ? '' : ' shut')); sec.hidden = true; sec.setAttribute('data-no-i18n', '');
    var head = el('button', 'st-head'); head.type = 'button';
    head.innerHTML = '<b></b><span class="st-tag"></span><svg viewBox="0 0 24 24" aria-hidden="true" class="st-ic"><path d="m15 6-6 6 6 6"/></svg>';
    var body = el('div', 'st-body'); sec.appendChild(head); sec.appendChild(body);
    head.setAttribute('aria-expanded', String(open));
    head.addEventListener('click', function () { var shut = sec.classList.toggle('shut'); head.setAttribute('aria-expanded', String(!shut)); try { localStorage.setItem(KEY, shut ? '0' : '1'); } catch (_) {} shown = ''; render(); });
    function current() { var s = Number(sheet.getAttribute('data-surah')), a = Number(sheet.getAttribute('data-ayah')); return s >= 1 && s <= 114 && a >= 1 && a <= COUNTS[s - 1] ? gi(s, a) : -1; }
    function place() { var st = sheet.querySelector('.st-sec:not(.sim-sec)'), anchor = st ? st.nextSibling : sheet.querySelector('.tx-open'); if (anchor) { if (sec.nextSibling !== anchor && anchor !== sec) sheet.insertBefore(sec, anchor); } else if (sec.parentNode !== sheet) sheet.appendChild(sec); }
    function go(g) {
      var p = sa(g);
      var bd = document.getElementById('sheet-backdrop'); if (bd) bd.click();  
      location.hash = p[0] + ':' + p[1];  
    }
    var shown = '';
    function render() {
      var g = sheet.hidden ? -1 : current(); if (g < 0) { shown = ''; return; }
      if (!ready()) { load().then(render, function () {}); return; }
      var ps = partners(g);
      if (!ps.length) { sec.hidden = true; shown = ''; return; }
      place(); sec.hidden = false;
      head.querySelector('b').textContent = t('title'); head.querySelector('.st-tag').textContent = lang() === 'ar' ? arDigits(ps.length) : String(ps.length);
      var key = g + (sec.classList.contains('shut') ? 's' : 'o') + lang(); if (key === shown) return; shown = key;
      body.textContent = '';
      if (sec.classList.contains('shut')) return;
      body.appendChild(el('p', 'sim-hint', t('hint')));
      var list = el('div', 'sim-list'); ps.forEach(function (o) { list.appendChild(card(g, o, go)); }); body.appendChild(list);
    }
    var rT = 0, kick = function () { clearTimeout(rT); rT = setTimeout(render, 80); };
    new MutationObserver(kick).observe(sheet, { attributes: true, attributeFilter: ['hidden', 'data-surah', 'data-ayah'] });
    new MutationObserver(function () { if (sec.parentNode !== sheet && !sec.hidden) place(); kick(); }).observe(sheet, { childList: true });
    kick();
  }

   
   
  function tasmee(rec, acts) {
    if (!rec || !rec.m || !rec.m.length || !acts || !acts.parentNode) return;
    var slips = rec.m.filter(function (m) { return m.a >= 1 && m.a <= COUNTS[rec.s - 1] && m.w != null && m.k !== 'extra'; });
    if (!slips.length) return;
    var box = el('div', 'sim-tasmee'); box.setAttribute('data-no-i18n', ''); acts.parentNode.insertBefore(box, acts);
    load().then(function () {
      var seen = {}, n = 0;
      slips.forEach(function (m) {
        if (n >= 3) return;
        var g = gi(rec.s, m.a);
        partners(g).forEach(function (o) {
          if (n >= 3 || seen[g + ':' + o]) return;
          var d = diff(g, o); if (!d.a.d[m.w]) return;  
          seen[g + ':' + o] = 1; n++;
          if (n === 1) { box.appendChild(el('h3', 'sim-th', t('mix'))); box.appendChild(el('p', 'sim-hint', t('hint'))); }
          box.appendChild(card(g, o, null));
        });
      });
      if (!n && box.parentNode) box.parentNode.removeChild(box);
    }, function () { if (box.parentNode) box.parentNode.removeChild(box); });
  }

  var api = { load: load, ready: ready, partners: partners, pairsIn: pairsIn, diff: diff, t: t, refLabel: refLabel, card: card, marked: marked, tasmee: tasmee, text: text, gi: gi, sa: sa };
  root.FawzSimilar = api;
   
  function rowTitle() { var n = document.querySelector('[data-fawz-sim-title]'); if (n) { n.setAttribute('data-no-i18n', ''); n.textContent = t('title'); } }
  function boot() { sheetAddon(); rowTitle(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
