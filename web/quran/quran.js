(function () {
  'use strict';
  try { history.scrollRestoration = 'manual'; } catch (_) {}  
   
   
  var RECITERS = [["7","مشاري العفاسي","Mishary Alafasy",1],["97","ياسر الدوسري","Yasser Ad Dussary",1],["3","عبد الرحمن السديس","Abdur-Rahman as-Sudais",1],["10","سعود الشريم","Sa'ud ash-Shuraim",1],["2","عبد الباسط عبد الصمد (مرتل)","AbdulBaset AbdulSamad",1],["1","عبد الباسط عبد الصمد (مجود)","AbdulBaset AbdulSamad · Mujawwad",1],["6","محمود خليل الحصري","Mahmoud Khalil Al-Husary",1],["9","محمد صديق المنشاوي","Mohamed Siddiq al-Minshawi",1],["4","أبو بكر الشاطري","Abu Bakr al-Shatri",1],["5","هاني الرفاعي","Hani ar-Rifai",1],["161","خليفة الطنيجي","Khalifah Al Tunaiji",1],["12","محمود خليل الحصري (المعلم)","Mahmoud Khalil Al-Husary · Muallim",1],["168","محمد صديق المنشاوي (للأطفال)","Mohamed Siddiq al-Minshawi · Kids repeat",1],["173","مشاري العفاسي (تسجيل آخر)","Mishary Alafasy · another recording",1],["m1","إبراهيم الأخضر","Ibrahim Al-Akdar",1],["m232","إبراهيم الدوسري","Ibrahim Aldosari",1],["m3","إبراهيم العسيري","Ibrahim Al-Asiri",1],["m6","أحمد الحواشي","Ahmad Al-Hawashi",1],["m259","أحمد النفيس","Ahmad Al Nufais",1],["m5","أحمد بن علي العجمي","Ahmad Al-Ajmy",1],["m265","أحمد ديبان","Ahmad Deban",1],["m8","أحمد صابر","Ahmad Saber",1],["m9","أحمد نعينع","Ahmad Nauina",1],["m12","إدريس أبكر","Idrees Abkr",1],["m10","أكرم العلاقمي","Akram Alalaqmi",1],["m13","الزين محمد أحمد","Alzain Mohammad Ahmad",1],["m314","أنس العمادي","Anas Alemadi",1],["m217","بندر بليله","Bandar Balilah",1],["m268","بيشه وا قادر الكردي","Peshawa Qadr Al-Kurdi",1],["m17","توفيق الصايغ","Tawfeeq As-Sayegh",1],["m181","جمعان العصيمي","Jamaan Alosaimi",1],["m10905","حسن الدغريري","Hassan Aldaghriri",1],["m20","خالد الجليل","Khalid Al-Jileel",1],["m21","خالد القحطاني","Khaled Al-Qahtani",1],["m159","خالد المهنا","Khalid Almohana",1],["m22","خالد عبدالكافي","Khalid Abdulkafi",1],["m25","داود حمزة","Dawood Hamza",1],["m221","رعد محمد الكردي","Raad Al Kurdi",1],["m33","زكي داغستاني","Zaki Daghistani",1],["m30","سعد الغامدي","Saad Al-Ghamdi",1],["m32","سهل ياسين","Sahl Yassin",1],["m300","صالح الشمراني","Saleh Alshamrani",1],["m40","صالح الصاهود","Saleh Alsahood",1],["m42","صالح الهبدان","Saleh Al-Habdan",1],["m43","صلاح البدير","Salah Albudair",1],["m44","صلاح الهاشم","Salah Alhashim",1],["m46","صلاح بو خاطر","Slaah Bukhatir",1],["m48","عادل ريان","Adel Ryyan",1],["m49","عبدالبارئ الثبيتي","Abdelbari Al-Toubayti",1],["m50","عبدالبارئ محمد","Abdulbari Mohammad",1],["m225","عبدالرحمن العوسي","Abdulrahman Aloosi",1],["m236","عبدالرحمن الماجد","Abdulrahman Al-Majed",1],["m55","عبدالعزيز الأحمد","Abdul Aziz Al-Ahmad",1],["m282","عبدالعزيز التركي","Abdulaziz Alturki",1],["m56","عبدالعزيز الزهراني","Abdulaziz Az-Zahrani",1],["m58","عبدالله البعيجان","Abdullah Albuajan",1],["m244","عبدالله الخلف","Abdullah Al-Khalaf",1],["m59","عبدالله المطرود","Abdullah Al-Mattrod",1],["m243","عبدالله الموسى","Abdullah Al-Mousa",1],["m60","عبدالله بصفر","Abdullah Basfer",1],["m61","عبدالله خياط","Abdullah Khayyat",1],["m62","عبدالله عواد الجهني","Abdullah Al-Johany",1],["m66","عبدالمحسن الحارثي","Abdulmohsin Al-Harthy",1],["m69","عبدالمحسن العبيكان","Abdulmohsin Al-Obaikan",1],["m67","عبدالمحسن القاسم","Abdulmohsen Al-Qasim",1],["m71","عبدالودود حنيف","Abdulwadood Haneef",1],["m76","علي جابر","Ali Jaber",1],["m77","علي حجاج السويسي","Ali Hajjaj Alsouasi",1],["m78","عماد زهير حافظ","Emad Hafez",1],["m81","فارس عباد","Fares Abbad",1],["m139","ماجد الزامل","Majed Al-Zamil",1],["m133","ماهر المعيقلي (مجود)","Maher Al Meaqli · Mujawwad",1],["m250","محمد البخيت","Mohammad Albukheet",1],["m106","محمد الطبلاوي","Mohammad Al-Tablaway",1],["m109","محمد أيوب","Mohammed Ayyub",1],["m340","محمد برهجي","Muhammad Burhaji",1],["m198","محمد رشاد الشريف","Mohammad Rashad Alshareef",1],["m115","محمد عبدالكريم","Mohammad Abdullkarem",1],["m119","محمود خليل الحصري (مجود)","Mahmoud Khalil Al-Hussary · Mujawwad",1],["m122","محمود علي البنا (مجود)","Mahmoud Ali  Albanna · Mujawwad",1],["m245","منصور السالمي","Mansour Al-Salemi",1],["m86","ناصر القطامي","Nasser Alqatami",1],["m87","نبيل الرفاعي","Nabil Al Rifay",1],["m88","نعمة الحسان","Neamah Al-Hassan",1],["m273","هيثم الدخين","Haitham Aldukhain",1],["m219","وديع اليمني","Wadeea Al-Yamani",1],["q115","أبو بكر الشاطري (تراويح)","Abu Bakr al-Shatri [Taraweeh]",0],["q181","أحمد طاهون","Ahmad Tahoun",0],["q55","الحسيني العزازي (مع الأطفال)","Al-Hussayni Al-'Azazy (with Children)",0],["q157","السديس والشريم (تسجيل قديم)","Sudais and Shuraym [older recitation]",0],["q167","بدر التركي","Badr Al Turki",0],["q139","حاتم فريد (تراويح ١٤٣٠)","Hatem Farid - Taraweeh 1430",0],["q87","حاتم فريد (تراويح ١٤٣١)","Hatem Farid - Taraweeh 1431",0],["q86","حاتم فريد (تراويح ١٤٣٢)","Hatem Farid - Taraweeh 1432",0],["q64","حامد سنان","Hamad Sinan",0],["q156","سعود الشريم (تسجيل قديم)","Saud Al-Shuraim · older recording",0],["q61","صدقات علي","Sadaqat Ali",0],["q81","عادل الكلباني","Adel Kalbani",0],["q138","عادل الكلباني (تسجيل آخر)","Adel Kalbani",0],["q135","عاصم عبد العليم","Asim Abdul Aleem",0],["q166","عالي جان قاري","Alijon Qari",0],["q162","عبد الرحمن الشحات","Abdulrahman al-Shahat",0],["q68","عبد الرزاق الدليمي (مجود)","Abdur-Razaq bin Abtan al-Dulaimi [Mujawwad]",0],["q109","عبد الرشيد صوفي","Abdur-Rashid Sufi",0],["q106","عبد الكريم الحازمي","AbdulKareem Al Hazmi",0],["q136","عبد الله عبدل","Abdallah Abdal",0],["q24","عبد الله علي جابر (تراويح)","Abdullah Ali Jabir [Taraweeh]",0],["q108","عبد المنعم عبد المبدي","Abdul-Mun'im Abdul-Mubdi'",0],["q125","عبد الودود حنيف (تسجيل آخر)","AbdulWadood Haneef",0],["q44","عزيز عليلي","Aziz Alili",0],["q8","علي عبدالرحمن الحذيفي","Ali Abdur-Rahman al-Huthaify",0],["q170","فرمان شواني","Farman Shawani",0],["q65","ماهر المعيقلي","Maher al-Muaiqly",0],["q159","ماهر المعيقلي (تسجيل آخر)","Maher al-Muaiqly",0],["q92","محمد إسماعيل المقدم","Mohammad Ismaeel Al-Muqaddim",0],["m107","محمد اللحيدان","Mohammed Al-Lohaidan",0],["q26","محمد المحيسني","Muhammad al-Mehysni",0],["q121","محمد المحيسني (تراويح ١٤٣٥)","Muhammad al-Mehysni - Taraweeh 1435",0],["q107","محمد أيوب (تراويح)","Muhammad Ayyoob [Taraweeh]",0],["q79","محمد حسان","Muhammad Hassan",0],["q90","محمد سليمان باتيل","Muhammad Sulaiman Patel",0],["q41","محمد صديق المنشاوي (مجود)","Muhammad Siddiq al-Minshawi [Mujawwad]",0],["q141","محمود خليل الحصري (المعلم)","Mahmoud Khaleel Al-Husary (Muallam)",0],["q142","محمود خليل الحصري (للأطفال)","Mahmoud Khaleel Al-Husary (with Children)",0],["q95","مشاري العفاسي (تراويح ١٤٣٠)","Mishary Alafasy · Taraweeh 1430",0],["q88","مصطفى إسماعيل","Mostafa Ismaeel",0],["q71","مصطفى العزاوي","Mustafa Al-Azzawi",0]];
   
  var RALIAS = {"q19":"m5","q126":"m9","q116":"m12","q127":"m10","q23":"m17","q9":"m21","q168":"m221","q13":"m30","q17":"m32","q43":"m43","q80":"m44","q18":"m46","q15":"m49","q21":"m55","q163":"m56","q124":"m59","q2":"m60","q72":"m61","q158":"m76","q1":"m62","q11":"m67","q40":"m71","q128":"m77","q93":"m78","q14":"m81","q91":"m106","q22":"m109","q70":"m115","q104":"m86","q10":"m87","q130":"m219","q160":"m217","q169":"m268"};
  var JUZ = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
  var MEDINAN = [2,3,4,5,8,9,13,22,24,33,47,48,49,55,57,58,59,60,61,62,63,64,65,66,76,98,99,110];
   
  var PAGE = [1,8,13,24,32,37,45,56,65,69,77,84,91,96,101,109,113,120,127,134,142,149,153,161,171,177,184,189,194,198,204,210,218,223,227,232,238,241,245,253,256,260,264,267,272,277,282,289,290,294,303,309,316,323,331,339,346,355,364,371,377,385,394,402,409,415,426,434,442,447,451,459,467,474,480,488,494,500,505,508,513,517,520,527,531,538,545,553,559,568,573,580,585,588,595,599,607,615,621,628,634,641,648,656,664,669,672,675,679,683,687,693,701,706,711,715,720,727,734,740,747,753,760,765,773,778,783,790,798,808,817,825,834,842,849,858,863,871,880,884,891,900,908,914,920,927,932,936,941,947,955,966,977,985,992,998,1006,1012,1022,1028,1036,1042,1050,1059,1075,1085,1092,1098,1104,1110,1114,1118,1125,1133,1142,1150,1161,1169,1177,1186,1194,1201,1206,1213,1222,1230,1236,1242,1249,1256,1262,1267,1272,1276,1283,1290,1297,1304,1308,1315,1322,1329,1335,1342,1347,1353,1358,1365,1371,1379,1385,1390,1398,1407,1418,1426,1435,1443,1453,1462,1471,1479,1486,1493,1502,1511,1519,1527,1536,1545,1555,1562,1571,1582,1591,1601,1611,1619,1627,1634,1640,1649,1660,1666,1675,1683,1692,1700,1708,1713,1721,1726,1736,1742,1750,1756,1761,1769,1775,1784,1793,1803,1818,1834,1854,1873,1893,1908,1916,1928,1936,1944,1956,1966,1974,1981,1989,1995,2004,2012,2020,2030,2037,2047,2057,2068,2079,2088,2096,2105,2116,2126,2134,2145,2156,2161,2168,2175,2186,2194,2202,2215,2224,2238,2251,2262,2276,2289,2302,2315,2327,2346,2361,2386,2400,2413,2425,2436,2447,2462,2474,2484,2494,2508,2519,2528,2541,2556,2565,2574,2585,2596,2601,2611,2619,2626,2634,2642,2651,2660,2668,2674,2691,2701,2716,2733,2748,2763,2778,2792,2802,2812,2819,2823,2828,2835,2845,2850,2853,2858,2867,2876,2888,2899,2911,2923,2933,2952,2972,2993,3016,3044,3069,3092,3116,3139,3160,3173,3182,3195,3204,3215,3223,3236,3248,3258,3266,3274,3281,3288,3296,3303,3312,3323,3330,3337,3347,3355,3364,3371,3379,3386,3393,3404,3415,3425,3434,3442,3451,3460,3470,3481,3489,3498,3504,3515,3524,3534,3540,3549,3556,3564,3569,3577,3584,3588,3596,3607,3614,3621,3629,3638,3646,3655,3664,3672,3679,3691,3699,3705,3718,3733,3746,3760,3776,3789,3813,3840,3865,3891,3915,3942,3971,3987,3997,4013,4032,4054,4064,4069,4080,4090,4099,4106,4115,4126,4133,4141,4150,4159,4167,4174,4183,4192,4200,4211,4219,4230,4239,4248,4257,4265,4273,4283,4288,4295,4304,4317,4324,4336,4348,4359,4373,4386,4399,4415,4433,4454,4474,4487,4496,4506,4516,4525,4531,4539,4546,4557,4565,4575,4584,4593,4599,4607,4612,4617,4624,4631,4646,4666,4682,4706,4727,4750,4767,4785,4811,4829,4853,4874,4896,4920,4943,4971,4996,5030,5056,5079,5087,5094,5100,5105,5111,5116,5126,5130,5136,5143,5151,5156,5162,5169,5178,5186,5193,5200,5209,5218,5223,5230,5237,5242,5254,5268,5288,5314,5332,5359,5386,5416,5430,5448,5461,5476,5495,5514,5543,5571,5597,5617,5642,5673,5703,5729,5759,5799,5830,5853,5882,5909,5932,5959,5990,6016,6042,6068,6093,6119,6136,6152,6177,6194,6208,6222];
  var HIZB = [1,33,51,67,82,99,113,131,149,165,184,196,210,226,240,250,260,270,279,290,308,326,345,368,386,406,426,446,464,479,494,505,517,529,551,567,581,593,607,628,641,656,670,681,696,710,720,736,751,766,778,802,825,848,863,884,900,916,930,940,955,985,1001,1019,1042,1071,1096,1110,1125,1143,1161,1182,1201,1221,1236,1254,1269,1281,1295,1310,1328,1346,1357,1375,1390,1417,1435,1454,1479,1497,1514,1534,1557,1581,1603,1626,1649,1673,1697,1712,1726,1742,1760,1778,1803,1852,1902,1931,1952,1976,1991,2012,2030,2052,2079,2099,2128,2157,2172,2191,2215,2239,2272,2309,2349,2403,2431,2459,2484,2512,2534,2566,2596,2614,2633,2655,2674,2709,2748,2792,2812,2826,2844,2856,2876,2908,2933,2984,3043,3113,3160,3186,3215,3241,3264,3281,3303,3328,3341,3366,3386,3410,3440,3463,3491,3514,3534,3551,3564,3584,3593,3616,3630,3652,3675,3701,3733,3765,3810,3871,3933,3991,4022,4066,4090,4111,4134,4154,4174,4199,4227,4243,4265,4285,4299,4323,4349,4382,4431,4485,4511,4531,4555,4578,4601,4613,4626,4657,4706,4759,4810,4855,4902,4980,5054,5091,5105,5118,5137,5157,5178,5192,5218,5230,5242,5272,5324,5394,5448,5495,5552,5610,5673,5759,5830,5885,5949,6024,6091,6155];
  var CACHE = 'jawna-quran-audio';
  var RATES = [1, 1.25, 1.5, 0.75];
  var $ = function (id) { return document.getElementById(id); };
  var list = $('list'), flow = $('flow'), select = $('surah'), size = $('size'), reciter = $('reciter'), pagesEl = $('pages');
  var root = document.documentElement, body = document.body;
  var data = null, current = 1, view = 'ayah';
   
  var FULL_READER_URL = '/islam/quran-data/reader-v1.json?v=7f30c647331a61100ebf24a80507dc0fcdd9f2df97f1312b5b2dfcb982a7f326';
   
  function createReaderStore({fullURL,legacyURL='/quran/data/quran.json',fetchJSON}) {
  const version=new URL(fullURL,'https://your-server.example').searchParams.get('v'),sourceHash=/^[a-f0-9]{64}$/.test(version||'')?version:null;
  const fetcher=fetchJSON||async function(url){const r=await fetch(url);if(!r.ok)throw Error('HTTP '+r.status);return r.json()};
  const store={surahs:null,tafsir:null,complete:false,fullPromise:null,sourceHash},partial=new Map(),pending=new Map();
  function validInt(n,lo,hi){return Number.isInteger(n)&&n>=lo&&n<=hi}
  function rowValid(row){return Array.isArray(row)&&typeof row[0]==='string'&&/\S/.test(row[0])}
  function validateAttribution(t){if(!t||typeof t!=='object'||Array.isArray(t)||['name','publisher','source','url'].some(k=>typeof t[k]!=='string'||!t[k].trim())||typeof t.version!=='string')throw Error('Invalid tafsir metadata')}
  function validateMeta(meta){if(!Array.isArray(meta)||meta.length!==114||meta.some(x=>!Array.isArray(x)||typeof x[0]!=='string'||!x[0].trim()||!validInt(x[1],1,286))||meta.reduce((n,x)=>n+x[1],0)!==6236)throw Error('Invalid metadata');if(store.surahs&&meta.some((x,i)=>x[0]!==store.surahs[i].name||x[1]!==store.surahs[i].count))throw Error('Metadata conflict')}
  function qCount(s){return store.surahs?.[s-1]?.count||0}
  function qRow(s,a){if(!validInt(s,1,114)||!validInt(a,1,qCount(s)))return undefined;const full=store.surahs[s-1].verses;return full?full[a-1]:partial.get(s)?.get(a)}
  function hasRange(s,from,to){if(!validInt(s,1,114)||!validInt(from,1,qCount(s))||!validInt(to,from,qCount(s)))return false;for(let a=from;a<=to;a++)if(!qRow(s,a))return false;return true}
  function metaCommit(meta,tafsir){if(!store.surahs){store.surahs=meta.map(x=>({name:x[0],count:x[1]}));store.tafsir=tafsir}}
  function adoptBoot(j,wanted){
    if(!sourceHash||j?.v!==1||j.sourceHash!==sourceHash||j.selected!==wanted)throw Error('Bootstrap source/target mismatch');validateAttribution(j.tafsir);validateMeta(j.meta);
    if(!Array.isArray(j.loaded)||!j.loaded.length)throw Error('Missing ranges');const seen=new Set();let selectedComplete=false;
    for(const r of j.loaded){if(!validInt(r.s,1,114)||seen.has(r.s)||!Array.isArray(r.rows)||!r.rows.length||!validInt(r.from,1,j.meta[r.s-1][1])||r.from+r.rows.length-1>j.meta[r.s-1][1]||r.rows.some(x=>!rowValid(x)))throw Error('Invalid real range');seen.add(r.s);if(r.s===wanted&&r.from===1&&r.rows.length===j.meta[r.s-1][1])selectedComplete=true;for(let i=0;i<r.rows.length;i++){const old=qRow(r.s,r.from+i);if(old&&old[0]!==r.rows[i][0])throw Error('Canonical overlap conflict')}}
    if(!selectedComplete)throw Error('Selected surah incomplete');metaCommit(j.meta,j.tafsir);
    for(const r of j.loaded){const s=store.surahs[r.s-1];if(s.verses)continue;if(r.from===1&&r.rows.length===s.count){s.verses=r.rows;partial.delete(r.s)}else{let rows=partial.get(r.s);if(!rows){rows=new Map();partial.set(r.s,rows)}r.rows.forEach((v,i)=>rows.set(r.from+i,v))}}
    return store;
  }
  function adoptFull(j){
    if(!j||!Array.isArray(j.surahs)||j.surahs.length!==114)throw Error('Full Quran incomplete');validateAttribution(j.tafsir);const meta=j.surahs.map(s=>[s.name,Array.isArray(s.verses)?s.verses.length:0]);validateMeta(meta);
    for(let i=0;i<114;i++)for(let a=0;a<j.surahs[i].verses.length;a++){const r=j.surahs[i].verses[a];if(!rowValid(r))throw Error('Full verse missing');const old=qRow(i+1,a+1);if(old&&old[0]!==r[0])throw Error('Canonical overlap conflict')}
    metaCommit(meta,j.tafsir);
    for(let i=0;i<114;i++){const s=store.surahs[i];if(s.verses)continue;const known=partial.get(i+1),rows=j.surahs[i].verses;if(known){s.verses=rows.slice();known.forEach((row,a)=>s.verses[a-1]=row)}else s.verses=rows}partial.clear();store.complete=true;return store;
  }
  function ensureFull(){if(store.complete)return Promise.resolve(store);if(store.fullPromise)return store.fullPromise;store.fullPromise=Promise.resolve().then(()=>fetcher(fullURL)).then(adoptFull).catch(()=>fetcher(legacyURL).then(adoptFull)).catch(e=>{store.fullPromise=null;throw e});return store.fullPromise}
  function bootURL(s){if(!sourceHash||!validInt(s,1,114))return null;return '/islam/quran-data/bootr-'+sourceHash.slice(0,16)+'-'+String(s).padStart(3,'0')+'.json'}
  function ensureSelected(s){if(!validInt(s,1,114))return Promise.reject(Error('Invalid selected surah'));if(store.complete||store.surahs?.[s-1]?.verses)return Promise.resolve(store);if(!sourceHash)return ensureFull();if(pending.has(s))return pending.get(s);const promise=Promise.resolve().then(()=>fetcher(bootURL(s))).then(j=>adoptBoot(j,s)).catch(()=>ensureFull()).finally(()=>pending.delete(s));pending.set(s,promise);return promise}
  return Object.assign(store,{qCount,qRow,hasRange,adoptBoot,adoptFull,ensureSelected,ensureFull,bootURL});
}
   
   
  function resolveReaderTarget(hash, savedSurah, savedLast, count) {
  var s = Number(savedSurah) || 1;
  if (!Number.isInteger(s) || s < 1 || s > 114) s = 1;
  var a = 0, m, fromSaved = false, explicit = false;
  if (!hash || hash === '#' + s) {
    if (savedLast && typeof savedLast.key === 'string' && /^\d{1,3}:\d{1,3}$/.test(savedLast.key || '') && Number(savedLast.key.split(':')[0]) === s) a = Number(savedLast.key.split(':')[1]);
    fromSaved = a > 1;
  } else {
    m = /^#(\d{1,3})(?::(\d{1,3}))?$/.exec(hash);
    if (m && Number(m[1]) >= 1 && Number(m[1]) <= 114) { s = Number(m[1]); a = Number(m[2]) || 0; explicit = true; }
  }
  var n = count && count(s);
  if (!Number.isInteger(a) || a < 0 || (n && a > n)) { a = 0; fromSaved = false; }
  return { surah: s, ayah: explicit ? a : a > 1 ? a : 0, fromSaved: fromSaved };
}
   
     
  var FP_KEY = 'jawna.quran.bootc', fpMem = {};
  function fpFetch(url) {
    var boot = /\/bootr-[0-9a-f]{16}-\d{3}\.json$/.test(url || '');
    if (boot) { try { var o = JSON.parse(localStorage.getItem(FP_KEY) || 'null'); if (o && o.u === url && typeof o.t === 'string') { var j0 = JSON.parse(o.t); fpMem[url] = o.t; return Promise.resolve(j0); } } catch (e) {} }
      var cached=window.FawzDeviceSync&&FawzDeviceSync.enabled()&&window.caches?caches.match(url):Promise.resolve(null);
    return cached.then(function(hit){return hit||fetch(url);}).then(function (r) { if (!r.ok) throw Error('HTTP ' + r.status); return r.text(); }).then(function (t) { var j = JSON.parse(t); if (boot) fpMem[url] = t; return j; });
  }
  var reader = createReaderStore({ fullURL: FULL_READER_URL, fetchJSON: fpFetch });
     
  (function () {
    var lay = null; try { lay = localStorage.getItem('jawna.quran.layout'); } catch (e) {}
    if (lay !== 'book') return;
    (window.fawzHolds = window.fawzHolds || []).push(new Promise(function (done) {
      var t0 = Date.now();
      function chk() {
        var b = document.body, bk = document.getElementById('book'), ok = !!b && !b.classList.contains('lay-book'), any = false, bad = false;
        if (!ok && bk && bk.querySelector('section')) {
          [0.35, 0.5, 0.65].forEach(function (f) { var e = document.elementFromPoint(innerWidth / 2, innerHeight * f), s = e && e.closest ? e.closest('#book section') : null; if (!s) return; if (s.classList.contains('mq') && s.classList.contains('ready')) any = true; else bad = true; });
          ok = (any && !bad) || navigator.onLine === false;
        }
        if (ok || Date.now() - t0 > 1500) return done(); requestAnimationFrame(chk);
      }
      requestAnimationFrame(chk);
    }));
  })();
  window.addEventListener('pagehide', function () { try { var u = reader.bootURL(current), t = u && fpMem[u]; if (!t) return; var o = JSON.parse(localStorage.getItem(FP_KEY) || 'null'); if (o && o.u === u) return; localStorage.setItem(FP_KEY, JSON.stringify({ u: u, t: t })); } catch (e) { try { localStorage.removeItem(FP_KEY); } catch (_) {} } });
  var readerNav = 0, readerLayoutIntent = 0, readerScrollIntent = 0, readerViewIntent = 0, readerSheetIntent = 0, readerMarksIntent = 0, readerSearchPending = false, readerMarksPending = false, readerPreviewPending = false;
  function qCount(s) { return reader.qCount(Number(s)); }
  function qRow(s, a) { return reader.qRow(Number(s), Number(a)); }
  function readerTarget() { return resolveReaderTarget(location.hash, read('surah'), readJSON('lastRead', null), qCount); }
  function readerError() { toast("حدث خطأ أثناء تحميل النص. تحقّق من اتصالك ثم حاول مرة أخرى."); }
  var readerRequest = null, readerPositioning = false, readerManualScroll = false;
  ['touchmove', 'wheel', 'keydown'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      if (!e.isTrusted || (e.target.closest && e.target.closest('button, input, select, textarea, .sheet, .psheet, .lsheet, .contents, .hud, .scrub'))) return;
      if (type === 'wheel' && !e.deltaY) return;
      if (type === 'keydown' && !/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key)) return;
      readerManualScroll = true;
    }, { passive: true, capture: true });
  });
  function readerNavigationPending() { return !!(readerRequest && !readerRequest.done); }
  function readerPositionHeld() {
    if (readerPositioning) return true;
    var request = readerRequest, position = request && request.position;
    if (!position || request.surah !== current) return false;
    var height = document.scrollingElement.scrollHeight;
    if (asOn) { request.position = null; return false; }
     
    if (!readerManualScroll && (height !== position.height || innerWidth !== position.width || innerHeight !== position.viewport)) {
      position.y = window.scrollY; position.height = height; position.width = innerWidth; position.viewport = innerHeight; return true;
    }
    if (Math.abs(window.scrollY - position.y) < 1) return true;
    request.position = null; readerManualScroll = false; return false;
  }
  function readerFull() { return reader.ensureFull().then(function (value) { if (readerNavigationPending()) readerShow(readerRequest, false); return value; }); }
  function readerInitial() {
    var target = readerTarget(), useBoot = layout === 'text' && !paged;
    return (useBoot ? reader.ensureSelected(target.surah) : readerFull()).then(function () {
      var latest = readerTarget();
      if (latest.surah !== target.surah || ((layout !== 'text' || paged) && !reader.complete)) return readerInitial();
      return reader;
    });
  }
  function readerBackground() {
     
    var painted = new Promise(function (resolve) { requestAnimationFrame(function () { requestAnimationFrame(resolve); }); });
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve();
    Promise.race([Promise.all([painted, fonts]), new Promise(function (resolve) { setTimeout(resolve, 1800); })]).then(function () { return readerFull(); }).catch(function () {});
  }
  function readerFailed(request) { if (request.ticket !== readerNav || request.done) return; request.done = true; readerError(); }
  function readerShow(request, keep) {
    var surah = request.surah, ayah = request.ayah;
    if (request.done || request.ticket !== readerNav || (keep && current !== surah) || !data || surah < 1 || surah > 114) return;
    function again() { readerShow(request, keep); }
    function failed() { readerFailed(request); }
    var fullMode = layout !== 'text' || paged;
    if (fullMode && !reader.complete) { readerFull().then(again).catch(failed); return; }
    if (!reader.surahs[surah - 1].verses) { reader.ensureSelected(surah).then(again).catch(failed); return; }
    var at = keep && current === surah ? visibleAyah() : ayah > 0 ? ayah : 1, from = Math.max(1, at - 8), prev = surah - 1;
    if (!fullMode && from === 1 && prev > 0 && !reader.hasRange(prev, Math.max(1, qCount(prev) - 11), qCount(prev))) { reader.ensureSelected(prev).then(again).catch(failed); return; }
    request.done = true;
    readerPositioning = true; readerManualScroll = false;
    try { showReady(surah, ayah, keep); }
    finally {
      readerPositioning = false;
      if (readerRequest && readerRequest.surah === surah && (readerRequest === request || readerRequest.position)) readerRequest.position = { y: window.scrollY, height: document.scrollingElement.scrollHeight, width: innerWidth, viewport: innerHeight };
    }
  }
  function readerReflow(ayah, keep) {
    if (readerNavigationPending()) { readerShow(readerRequest, false); return; }
    readerShow({ surah: current, ayah: ayah, ticket: readerNav, done: false }, keep);
  }
  function readerFollow(surah, ayah) { if (!readerNavigationPending()) show(surah, ayah); }
  function show(surah, ayah, keep) {
    surah = Number(surah); if (!data || surah < 1 || surah > 114 || surah % 1) return;
    if (ayah > qCount(surah)) ayah = 0;
    if (keep) { readerReflow(ayah, true); return; }
    readerRequest = { surah: surah, ayah: ayah, ticket: ++readerNav, done: false };
    readerShow(readerRequest, false);
  }
  var readerEdges = {};
  function readerEdge(s, from, to, demand, prepend) {
    if (reader.hasRange(s, from, to)) return true;
    if (!demand) return false;
    var epoch = qrEpoch, key = epoch + ':' + s + ':' + from + ':' + to;
    if (!readerEdges[key]) { readerEdges[key] = true; reader.ensureSelected(s).then(function () { if (epoch === qrEpoch && !qrBlocked()) qrExtend(true, prepend); }).finally(function () { delete readerEdges[key]; }).catch(readerError); }
    return false;
  }

   
   
   
   
  function androidReaderAudio(onTrack) {
    var cap = window.Capacitor;
    var ios = !!cap && !!cap.getPlatform && cap.getPlatform() === 'ios';
    if (!cap || !cap.getPlatform || (!ios && cap.getPlatform() !== 'android') ||
        !cap.isPluginAvailable || !cap.isPluginAvailable('FawzReader')) return null;
    var plugin = cap.Plugins.FawzReader;
    var out = new EventTarget(), id = '', started = false, pendingStart = false, timer = 0;
    var position = 0, speed = 1, sequence = 0, latest = 0, epoch = 0, error = false;
    out.src = ''; out.paused = true; out.ended = false; out.duration = 0; out.readyState = 0;
    function emit(name) { out.dispatchEvent(new Event(name)); }
    function schedule() {
      clearTimeout(timer);
      if (started && !out.paused && !document.hidden) timer = setTimeout(poll, 480);
    }
    function clear() {
      clearTimeout(timer); epoch++; id = ''; out.src = ''; started = pendingStart = false;
      out.paused = true; out.readyState = 0; out.ended = false; position = 0; out.duration = 0;
      try { localStorage.removeItem('fawz.reader.nativeActive'); } catch (_) {}
    }
    function update(state) {
      if (!state || pendingStart) return;
      var parts = /^reader:([a-zA-Z0-9_-]+):(\d+)$/.exec(state.id);
      if (!parts) {
        if (started) { clear(); emit('pause'); onTrack(null); }
        return;
      }
      var changed = id !== state.id, wasPaused = out.paused, wasReady = out.readyState >= 3, wasEnded = out.ended;
      id = state.id; out.src = '/quran/audio/' + parts[1] + '/' + pad(Number(parts[2])) + '.mp3'; started = true;
      position = state.position / 1000; speed = state.rate || 1; out.duration = state.duration / 1000;
      out.paused = !state.active || state.ended; out.ended = state.ended; out.readyState = state.ready ? 4 : 0;
      if (changed) onTrack(parts[1], Number(parts[2]));
      if (out.readyState >= 3 && (!wasReady || changed)) emit('loadedmetadata');
      if (!out.paused && wasPaused) emit('play');
      if (out.paused && !wasPaused) emit('pause');
      if (state.playing && (!wasReady || wasPaused || changed)) emit('playing');
      if (!state.ready && state.active && !state.ended && wasReady) emit('waiting');
      if (state.error && !error) { error = true; emit('error'); }
      if (!state.error) error = false;
      if (state.ended && !wasEnded) emit('ended');
      emit('timeupdate'); schedule();
    }
    function send(action, args, apply) {
      var seq = ++sequence, generation = epoch;
      return plugin.command(Object.assign({action:action,id:id}, args)).then(function (state) {
        if (generation === epoch && action === 'start') pendingStart = false;
        if (generation === epoch && seq >= latest) {
          latest = seq;
          if (apply !== false) update(state);
        }
        return state;
      });
    }
    function poll() {
      send('state').catch(schedule);
    }
    plugin.addListener('state', function () { if (started && !pendingStart && !document.hidden) poll(); });
    out.restore = function () {
      try { if (localStorage.getItem('fawz.reader.nativeActive') === '1') return send('state').catch(schedule); } catch (_) {}
    };
    out.track = function (who, surah) {
      if (started && id) send('stop', {}, false).catch(function () {});
      epoch++; pendingStart = false; started = false; error = false; clearTimeout(timer);
      id = 'reader:' + who + ':' + surah; position = 0; out.duration = 0; out.readyState = 0;
      out.src = '/quran/audio/' + who + '/' + pad(surah) + '.mp3'; out.ended = false; out.paused = true;
    };
    out.getAttribute = function (name) { return name === 'src' ? out.src : null; };
    out.play = function () {
      if (!id) return Promise.resolve();
      if (started) return send('play');
      pendingStart = true; started = true;
      try { localStorage.setItem('fawz.reader.nativeActive','1'); } catch (_) {}
      var generation = epoch;
      return send('start', Object.assign({position:Math.round(position * 1000),rate:speed}, ios && out.meta ? {meta:out.meta()} : {})).catch(function (e) {
        if (generation === epoch) { pendingStart = started = false; error = true; emit('error'); }
        throw e;
      });
    };
    out.starting = function () { return pendingStart; };
    out.pause = function () { if (started) send('pause').catch(poll); };
    out.stop = function () {
      if (id && started) send('stop', {}, false).catch(function () {});
      clear();
    };
    out.loop = function (bounds) {
      if (id && started) send('loop', {from:bounds ? bounds[0] : -1,to:bounds ? bounds[1] : -1}, false).catch(function () {});
    };
    if (ios) {
      out.label = function () { if (id && started && !pendingStart && out.meta) send('meta', {meta:out.meta()}, false).catch(function () {}); };
      out.sleep = function (at) { plugin.command({action:'sleep',at:at || 0}).catch(function () {}); };  
    }
    Object.defineProperties(out, {
      currentTime: {get:function () { return position; }, set:function (value) {
        if (!isFinite(value)) return;
        position = Math.max(0,value);
        if (started) send('seek',{position:Math.round(position*1000)}).catch(poll);
      }},
      playbackRate: {get:function () { return speed; }, set:function (value) {
        speed = value;
        if (started) send('rate',{rate:speed}).catch(poll);
      }}
    });
    document.addEventListener('visibilitychange',function () {
      clearTimeout(timer);
      if (!document.hidden && started) poll();
    });
    window.addEventListener('pagehide',function () { clearTimeout(timer); });
    window.addEventListener('pageshow',function () { if (started) poll(); });
    return out;
  }

  var phoneAudio = androidReaderAudio(followPhoneTrack);
  var audio = phoneAudio || new Audio(), loaded = null, timings = null, blob = null, playing = null, rate = 0, repeat = false, pendingAyah = null, unlocked = false, silent = null;
  audio.preload = 'auto';
   
  var digitsWest = (function () { try { var ls = localStorage, v = ls.getItem('jawna.quran.digits'); if (v === 'west' && !ls.getItem('jawna.quran.digitsPicked') && !ls.getItem('jawna.quran.digitsV2')) { v = 'ar'; ls.setItem('jawna.quran.digits', 'ar'); } ls.setItem('jawna.quran.digitsV2', '1'); return v === 'west'; } catch (_) { return false; } })();  
  if (!digitsWest && document.body) { var kd82 = 'ar'; try { kd82 = (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar'; } catch (_) {} if (kd82 === 'ar') document.body.setAttribute('data-keep-digits', ''); else [list, flow, document.getElementById('book')].forEach(function (x) { if (x) x.setAttribute('data-keep-digits', ''); }); }    
  var digits = digitsWest ? '0123456789' : '٠١٢٣٤٥٦٧٨٩';
  var mstyle = (function () { try { var v = localStorage.getItem('jawna.quran.mstyle'); return ["star","rosette","circle","octagon","brackets","plain"].indexOf(v) > 0 ? v : 'star'; } catch (_) { return 'star'; } })();  
  if (mstyle !== 'star') document.documentElement.setAttribute('data-mstyle', mstyle);
  function toArabic(n) { return String(n).replace(/\d/g, function (d) { return digits[d]; }); }
  function el(tag, cls, text) { var node = document.createElement(tag); if (cls) node.className = cls;   if (cls === 'a') node.addEventListener('click', function () {}); if (text != null) node.textContent = text; return node; }
  function store(key, value) { try { localStorage.setItem('jawna.quran.' + key, value); return true; } catch (_) { return false; } }
  function read(key) { try { return localStorage.getItem('jawna.quran.' + key); } catch (_) { return null; } }
  function forget(key) { try { localStorage.removeItem('jawna.quran.' + key); } catch (_) {} }
  function readJSON(key, fallback) { try { var v = JSON.parse(read(key)); return v == null ? fallback : v; } catch (_) { return fallback; } }
  var params = (function () { try { return new URLSearchParams(location.search); } catch (_) { return { get: function () { return null; } }; } })();
  var toastTimer = null;
  function toast(text, ms, undo) {
    var t = $('toast'); t.textContent = text; t.hidden = false;
     
    if (undo) { var ub = document.createElement('button'); ub.type = 'button'; ub.textContent = qTx('تراجع', 'Undo'); ub.setAttribute('data-no-i18n', ''); ub.style.cssText = 'margin-inline-start:10px;padding:4px 12px;min-height:30px;border:0;border-radius:999px;background:color-mix(in srgb,var(--paper) 22%,transparent);color:var(--paper);font:inherit;font-weight:700;cursor:pointer'; ub.onclick = function () { clearTimeout(toastTimer); t.hidden = true; t.style.pointerEvents = ''; undo(); }; t.appendChild(ub); t.style.pointerEvents = 'auto'; } else t.style.pointerEvents = '';
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, ms || (undo ? 5000 : 4200));
  }
  var reduceMotion = window.matchMedia && matchMedia("(width < 0px)").matches;

   
  var hapticBox = null, isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || ''));
  function haptic() {
    try {
      if (navigator.vibrate) { navigator.vibrate(10); return; }
      if (!isIOS) return;
      if (!hapticBox) {
        hapticBox = document.createElement('label'); hapticBox.setAttribute('aria-hidden', 'true');
        hapticBox.style.cssText = 'position:fixed;left:-100px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
        var i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1;
        hapticBox.appendChild(i); body.appendChild(hapticBox);
        hapticBox.addEventListener('click', function (e) { e.stopPropagation(); });
      }
      hapticBox.click();
    } catch (_) {}
  }

   
  var SHEET_MS = 420;
  function present(sh, bd) {
    asPause();  
    clearTimeout(sh._t); if (bd) clearTimeout(bd._t);
    var shown = !sh.hidden && sh.classList.contains('in');
    sh.hidden = false; if (bd) { bd.hidden = false; bd.style.opacity = ''; }
    if (shown) return;
    qsOpen(sh, true);
    sh.style.transform = '';
     
    if (sh._qsr) cancelAnimationFrame(sh._qsr);
    sh._qsr = requestAnimationFrame(function () { sh._qsr = requestAnimationFrame(function () { sh._qsr = 0; if (sh.hidden) return; sh.classList.add('in'); if (bd) bd.classList.add('in'); }); });
  }
  function dismiss(sh, bd, now) {
    if (sh.hidden) return;
    if (sh._qsr) { cancelAnimationFrame(sh._qsr); sh._qsr = 0; }  
    var dragged = !!sh.style.transform;
    sh.classList.remove('in', 'dragging'); if (bd) { bd.classList.remove('in'); bd.style.opacity = ''; }
    if (dragged) sh.style.transform = 'translateY(105%)';
    function done() { sh.hidden = true; sh.style.transform = ''; if (bd) bd.hidden = true; qsOpen(sh, false); }
    clearTimeout(sh._t);
    if (now || reduceMotion) done(); else sh._t = setTimeout(done, SHEET_MS);
  }
   
  var qsSet = [], qsPop = false;
  

  var qsHeld = false;
  function qsHold(e) {
    if (e.type === 'touchmove' && e.touches && e.touches.length > 1) return;
    var n = e.target; if (!n || !n.closest || n.closest('input, select, textarea, audio, video')) return;
    for (; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      if (n.scrollHeight <= n.clientHeight + 1 && n.scrollWidth <= n.clientWidth + 1) continue;
      var c = getComputedStyle(n);
      if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(c.overflowY) || n.scrollWidth > n.clientWidth + 1 && /auto|scroll/.test(c.overflowX)) return;
    }
    if (e.cancelable) e.preventDefault();
  }
  function qsLock() {
    var on = qsSet.length > 0; if (on === qsHeld) return; qsHeld = on;
    ['touchmove', 'wheel'].forEach(function (t) { document[on ? 'addEventListener' : 'removeEventListener'](t, qsHold, { passive: false }); });
  }
  function qsOpen(sh, on) {
    var i = qsSet.indexOf(sh); if (on && i < 0) qsSet.push(sh); else if (!on && i >= 0) qsSet.splice(i, 1); qsLock();
    var full = qsSet.some(function (x) { return /^(contents|search|marks)$/.test(x.id); });
     
    clearTimeout(qsInertT); if (full && on) qsInertT = setTimeout(function () { qsInert(true); }, SHEET_MS + 40); else qsInert(full);
    try { if (on && !(history.state && history.state.qsheet)) history.pushState({ qsheet: 1 }, ''); else if (!on && !qsSet.length && !qsPop && history.state && history.state.qsheet) history.back(); } catch (_) {}
  }
  var qsInertT = 0;
  function qsInert(full) {
    Array.prototype.forEach.call(document.body.children, function (c) { var want = full && qsSet.indexOf(c) < 0 && c.id !== 'toast' && !/backdrop/.test(c.id + ' ' + c.className) && c.tagName !== 'SCRIPT'; if (want && !c.inert) { c.inert = true; c._qi = 1; } else if (!want && c._qi) { c.inert = false; c._qi = 0; } });
  }
  window.addEventListener('popstate', function () { if (!qsSet.length) return; qsPop = true; document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); setTimeout(function () { qsPop = false; var left = qsSet.filter(function (x) { return !x.hidden && x.classList.contains('in'); }); if (left.length) try { history.pushState({ qsheet: 1 }, ''); } catch (_) {} }, 0); });
  function draggable(sh, bd, close) {
    var st = null;
    sh.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var head = e.target.closest('.grabber, .psheet-head, .sheet-head, .tx-ch-head');
      if (head && e.target.closest('button:not(.grabber), select, input')) head = null;
      var whole = sh.classList.contains('psheet') && !sh.classList.contains('qs-scrolls')   && !e.target.closest('input, select, .st-track');
      if (!head && !whole) return;
      st = { id: e.pointerId, y: e.clientY, t: Date.now(), dy: 0, moved: false };
    });
    sh.addEventListener('pointermove', function (e) {
      if (!st || e.pointerId !== st.id) return;
      var dy = e.clientY - st.y;
      if (!st.moved) {
        if (Math.abs(dy) < 8) return;
        if (dy < 0) { st = null; return; }
        st.moved = true; st.t = Date.now(); sh.classList.add('dragging');
        try { sh.setPointerCapture(e.pointerId); } catch (_) {}
      }
       
      st.dy = dy > 0 ? dy : dy / 4;
      sh.style.transform = 'translateY(' + st.dy + 'px)';
      if (bd) bd.style.opacity = String(Math.max(0, 1 - st.dy / Math.max(200, sh.offsetHeight)));
    });
    function end(e) {
      if (!st || e.pointerId !== st.id) return;
      var s = st; st = null;
      if (!s.moved) return;
      sh._dragged = true; setTimeout(function () { sh._dragged = false; }, 50);
      sh.classList.remove('dragging');
      var v = s.dy / Math.max(1, Date.now() - s.t);
      if (e.type !== 'pointercancel' && (s.dy > Math.min(150, sh.offsetHeight * 0.3) || (v > 0.55 && s.dy > 30))) close();
      else { sh.style.transform = ''; if (bd) bd.style.opacity = ''; }
    }
    sh.addEventListener('pointerup', end); sh.addEventListener('pointercancel', end);
    sh.addEventListener('click', function (e) { if (sh._dragged) { e.stopPropagation(); e.preventDefault(); sh._dragged = false; } }, true);
  }
  window.JawnaSheet = { present: present, dismiss: dismiss, draggable: draggable, haptic: haptic };

   
  function curPal() { try { var p = window.JawnaSettings && JawnaSettings.palette && JawnaSettings.palette(); if (p) return p; } catch (_) {} var q = read('theme'); return q === 'light' ? 'paper' : q === 'dark' ? 'night' : q || 'auto'; }
  function applyTheme(pick) {
    root.removeAttribute('data-theme');
    if (pick && pick !== 'auto') root.setAttribute('data-qtheme', pick); else root.removeAttribute('data-qtheme');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--paper').trim() || '#183c32');
  }
  var themePick = curPal();
  applyTheme(themePick);
  try { JawnaSettings.on('appearance', function () { themePick = curPal(); applyTheme(themePick); }); } catch (_) {}
  if (window.matchMedia) try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { applyTheme(themePick); }); } catch (_) {}

  RECITERS.forEach(function (r) { var o = el('option', '', (function () {   try { if (window.JawnaSettings && JawnaSettings.lang() === 'en') { var t = JawnaSettings.t(r[1]); return t !== r[1] ? t : String(r[2] || r[1]).replace(/`/g, '\u2018'); } } catch (_) {} return r[1]; })()); o.value = r[0]; reciter.appendChild(o); });
  (function () { var v = read('reciter'); if (RALIAS[v]) { v = RALIAS[v]; store('reciter', v); } if (RECITERS.some(function (r) { return r[0] === v; })) reciter.value = v; })();  
  function showReciter() { $('reciter-name').textContent = reciter.options[reciter.selectedIndex].text; try { localStorage.setItem('jawna.quran.reciterName', reciter.options[reciter.selectedIndex].text); } catch (_) {}   qAvatar(); }
   
  function qAvatar() {
    var box = document.querySelector('#player .pl-avatar'), A = window.FawzReciterArt; if (!box || !A) return;
    var src = A(reciter.value)[1].src, im = box.querySelector('img');
    if (!im) { im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.onload = function () { box.classList.add('has-art'); }; im.onerror = function () { box.classList.remove('has-art'); }; box.appendChild(im); }
    if (im.getAttribute('src') !== src) { box.classList.remove('has-art'); im.src = src; }
  }
  showReciter();
  var reciterDownloads = { refresh: null, open: null, close: null, isOpen: null };  
   
  (function () {
     
    var PIN_KEY = 'pins', sheet = null, pickerSeq = 0;
     
    function pickerText(ar, en) { return (window.JawnaSettings && typeof JawnaSettings.lang === 'function' ? JawnaSettings.lang() === 'en' : document.documentElement.lang === 'en') ? en : ar; }
    function pins() { try { var p = JSON.parse(read(PIN_KEY) || '[]'); return Array.isArray(p) ? p.map(function (x) { return RALIAS[x] || x; }) : []; } catch (_) { return []; } }  
    function fold(s) { return String(s || '').toLowerCase().replace(/[ً-ٰٟـ`'’.\-·()]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim(); }
    var css = '.rp-dl-choice{margin:0 14px 8px}.rp-dl-choice p{margin:0;font:13px/1.5 var(--ui);color:var(--muted)}.rp-dl-choice .dl-acts{margin-top:6px}' +  
      '.rp-scrim{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.42);opacity:0;transition:opacity .25s}.rp-scrim.on{opacity:1}' +
      '.rp{position:fixed;left:0;right:0;bottom:0;z-index:91;max-width:640px;margin:0 auto;height:min(88vh,760px);display:flex;flex-direction:column;background:var(--paper);color:var(--ink);border-radius:18px 18px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.3);transform:translateY(100%);transition:transform .32s cubic-bezier(.2,.9,.25,1);font-family:var(--ui)}.rp.on{transform:none}' +
      '.rp-head{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;padding:10px 10px 6px}.rp-head b{text-align:center;font-size:17px}' +
      '.rp-x{width:32px;height:32px;border:0;border-radius:50%;background:color-mix(in srgb,var(--ink) 10%,transparent);color:var(--muted);font-size:18px;line-height:1;justify-self:end}' +
      '.rp-q{margin:4px 14px 8px;padding:10px 14px;border:0;border-radius:12px;background:color-mix(in srgb,var(--ink) 8%,transparent);color:var(--ink);font:inherit;font-size:16px}' +
      '.rp-list{flex:1;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:0 14px calc(18px + env(safe-area-inset-bottom))}' +
      '.rp-h{margin:16px 4px 6px;font-size:13px;font-weight:700;color:var(--muted)}' +
      '.rp-g{border-radius:14px;background:var(--card,color-mix(in srgb,var(--ink) 5%,transparent));overflow:hidden}' +
      '.rp-r{display:flex;align-items:center;gap:6px;min-height:56px;padding:6px 6px 6px 4px;border-top:.5px solid color-mix(in srgb,var(--ink) 10%,transparent)}.rp-r:first-child{border-top:0}' +
      '.rp-pick{flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:4px 10px;border:0;background:none;color:inherit;font:inherit;text-align:start}' +
      '.rp-pick span{display:flex;flex-direction:column;min-width:0}.rp-pick b{font-size:16px;font-weight:600}.rp-pick small{font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.rp-ok{width:20px;flex:none;color:var(--accent);font-weight:800;text-align:center}' +
      '.rp-pin{width:40px;height:40px;flex:none;border:0;border-radius:50%;background:none;color:var(--muted)}.rp-pin[aria-pressed="true"]{color:var(--accent)}' +
      '.rp-pin svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round}.rp-pin[aria-pressed="true"] svg{fill:currentColor}' +
      '.rp-empty{padding:30px 10px;text-align:center;color:var(--muted)}' +
      '.reciter-pick select{pointer-events:none}.reciter-pick[role=button]:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:12px}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var PIN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>';
     
    var DL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 20h14"/></svg>';
    var DL_SAVED = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
    var DL_STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
    function refreshDownloads() {
      if (!sheet) return;
      var now = dlCur, supported = !!window.caches;
      sheet.el.querySelectorAll('[data-download]').forEach(function (b) {
        var who = b.getAttribute('data-download'), r = RECITERS.filter(function (v) { return v[0] === who; })[0];
        var busy = !!(now && now.who === who), saved = dlIs(who, current), name = pickerText(r[1], r[2] || r[1]);
        b.disabled = !supported || (!!now && !busy);
        b.classList.toggle('is-saved', saved); b.classList.toggle('is-downloading', busy);
        b.innerHTML = busy ? DL_STOP + '<small></small>' : saved ? DL_SAVED : DL_ICON;
        if (busy) b.querySelector('small').textContent = dlProgTxt(dlPct(now.got, now.total));
        var label = !supported ? pickerText('الحفظ دون اتصال غير متاح', 'Offline saving is unavailable') : busy ? pickerText('إلغاء تنزيل ', 'Cancel download: ') + name : saved ? pickerText('إدارة تنزيلات ', 'Manage downloads: ') + name : pickerText('تنزيل ', 'Download ') + dlSurahName(current) + ' · ' + name;
        b.setAttribute('aria-label', label); b.title = label;
      });
      var note = sheet.el.querySelector('.rp-dl-note');
      note.textContent = pickerText('تنزيل ', 'Download ') + dlSurahName(current);
      var msg = sheet.el.querySelector('.rp-dl-message');
      msg.textContent = now ? dlRec(now.who) + ' · ' + dlSurahName(now.s) + ' · ' + dlProgTxt(dlPct(now.got, now.total)) : dlTile.msg || '';
      msg.hidden = !msg.textContent;
    }
    reciterDownloads.refresh = refreshDownloads;
       
    function dlChoose(who) {
      if (!sheet) return;
      var box = sheet.el.querySelector('.rp-dl-choice'), r = RECITERS.filter(function (v) { return v[0] === who; })[0], s = current;
      box.textContent = ''; box.hidden = false;
      box.appendChild(el('p', '', pickerText('تنزيل تلاوة ', 'Download ') + pickerText(r[1], r[2] || r[1])));
      var acts = el('div', 'dl-acts');
      var one = dlBtn('dl-go', dlSurahName(s), function () { box.hidden = true; dlStartOne(who, s); });
      var all = dlBtn('dl-go', pickerText('كل السور', 'All surahs'), function () { box.hidden = true; dlOpen(who); dlAskAll(who); });
      acts.appendChild(one); acts.appendChild(all); acts.appendChild(dlBtn('dl-plain', pickerText('تراجع', 'Not now'), function () { box.hidden = true; }));
      box.appendChild(acts);
      fetch(audioUrl(s, who), { method: 'HEAD' }).then(function (x) { if (!x.ok) return; var n = Number(x.headers.get('content-length')) || 0; if (n && one.isConnected) one.textContent += ' · ' + dlSize(n); }).catch(function () {});
      dlEstimateAll(who).then(function (b) { if (b && all.isConnected) all.textContent += ' · ' + pickerText('حوالي ', 'about ') + dlSize(b); }).catch(function () {});
    }

    function row(r) {
      var cur = reciter.value === r[0], pinned = pins().indexOf(r[0]) >= 0;
      var d = el('div', 'rp-r');
      var b = el('button', 'rp-pick'); b.type = 'button'; b.setAttribute('data-id', r[0]);
      b.innerHTML = '<i class="rp-ok" aria-hidden="true">' + (cur ? '✓' : '') + '</i><span><b></b><small></small></span>';
      b.querySelector('b').textContent = r[1];
      b.querySelector('small').textContent = (function () { try { return JawnaSettings.lang() !== 'ar' && JawnaSettings.lang() !== 'en'; } catch (_) { return false; } })() ? (r[3] ? '' : 'السورة كاملة')   : pickerText((r[2] || '') + (r[3] ? '' : ' · السورة كاملة'), r[3] ? '' : 'Full surah'); b.querySelector('small').hidden = !b.querySelector('small').textContent;  
      if (cur) b.setAttribute('aria-current', 'true');
      var p = el('button', 'rp-pin'); p.type = 'button'; p.innerHTML = PIN_SVG; p.setAttribute('data-pin', r[0]);
      p.setAttribute('aria-pressed', String(pinned)); p.setAttribute('data-no-i18n', '');
      p.setAttribute('aria-label', pickerText((pinned ? 'إلغاء تثبيت ' : 'تثبيت ') + r[1], (pinned ? 'Unpin ' : 'Pin ') + (r[2] || r[1])));
      var down = el('button', 'rp-dl'); down.type = 'button'; down.setAttribute('data-download', r[0]);
      d.appendChild(b); d.appendChild(down); d.appendChild(p);
      return d;
    }
    function section(title, list, box) {
      if (!list.length) return;
      box.appendChild(el('h3', 'rp-h', title));
      var g = el('div', 'rp-g'); list.forEach(function (r) { g.appendChild(row(r)); }); box.appendChild(g);
    }
    function draw() {
      if (!sheet) return;
      var box = sheet.list, q = fold(sheet.q.value), y = box.scrollTop, active = document.activeElement;
      var attr = box.contains(active) ? active.hasAttribute('data-pin') ? 'data-pin' : active.hasAttribute('data-download') ? 'data-download' : active.hasAttribute('data-id') ? 'data-id' : '' : '', id = attr && active.getAttribute(attr);
      box.textContent = '';
      var hit = function (r) { return !q || fold(r[1] + ' ' + r[2]).indexOf(q) >= 0; };
      var p = pins(), byId = {}; RECITERS.forEach(function (r) { byId[r[0]] = r; });
      var pinned = p.map(function (id) { return byId[id]; }).filter(function (r) { return r && hit(r); });
      section('المثبّتة', pinned, box);
      section('مع تتبّع الآيات', RECITERS.filter(function (r) { return r[3] && p.indexOf(r[0]) < 0 && hit(r); }), box);
      section('قرّاء آخرون · السورة كاملة', RECITERS.filter(function (r) { return !r[3] && p.indexOf(r[0]) < 0 && hit(r); }), box);
      if (!box.children.length) box.appendChild(el('p', 'rp-empty', 'لا يوجد قارئ بهذا الاسم'));
      refreshDownloads(); box.scrollTop = y;
      if (attr) {
        var replacement = Array.prototype.find.call(box.querySelectorAll('[' + attr + ']'), function (n) { return n.getAttribute(attr) === id; });
        if (replacement) { replacement.focus({ preventScroll: true }); var a = replacement.getBoundingClientRect(), b = box.getBoundingClientRect(); if (a.top < b.top) box.scrollTop -= b.top - a.top; else if (a.bottom > b.bottom) box.scrollTop += a.bottom - b.bottom; }
        else sheet.el.querySelector('.rp-x').focus({ preventScroll: true });
      }
    }
    function visible(n) { return !!(n && n.isConnected && !n.disabled && !n.matches(':disabled') && !n.closest('[hidden], [inert], [aria-hidden="true"]') && n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden'); }
    function stops(s) { return Array.prototype.filter.call(s.el.querySelectorAll('button, input, select, textarea, a[href], [tabindex]'), function (n) { return n.tabIndex >= 0 && visible(n); }); }
    function ownsFocus(s) {
      if (sheet !== s || !s.el.isConnected) return false;
      return !Array.prototype.some.call(document.querySelectorAll('dialog[open], [role="dialog"][aria-modal="true"]'), function (n) { return n !== s.el && !s.el.contains(n) && visible(n) && (n.tagName === 'DIALOG' || !!(s.el.compareDocumentPosition(n) & 4)); });
    }
    function containFocus(ev) {
      var s = sheet; if (!s || !ownsFocus(s)) return;
      if (s.el.contains(ev.target)) { s.lastFocus = ev.target; return; }
      var target = s.el.contains(s.lastFocus) && visible(s.lastFocus) ? s.lastFocus : s.el.querySelector('.rp-x'); target.focus({ preventScroll: true });
    }
    function keys(ev) {
      var s = sheet; if (!s || !ownsFocus(s)) return;
       
      ev.stopPropagation();
      if (ev.key === 'Escape') { ev.preventDefault(); close(); return; }
      if (ev.key !== 'Tab') return;
      var a = stops(s), at = a.indexOf(document.activeElement);
      if (!a.length) { ev.preventDefault(); s.el.focus({ preventScroll: true }); }
      else if (at < 0 || (!ev.shiftKey && at === a.length - 1) || (ev.shiftKey && at === 0)) { ev.preventDefault(); a[ev.shiftKey ? a.length - 1 : 0].focus({ preventScroll: true }); }
    }
    function close() {
      if (!sheet) return; var s = sheet; sheet = null;
      document.removeEventListener('focusin', containFocus, true);
      s.el.inert = true; s.el.setAttribute('aria-hidden', 'true'); s.el.style.pointerEvents = 'none'; s.scrim.style.pointerEvents = 'none';
      s.el.classList.remove('on'); s.scrim.classList.remove('on');
      s.locks.forEach(function (lock) { if (lock.value) lock.el.style.setProperty('overflow', lock.value, lock.priority); else lock.el.style.removeProperty('overflow'); });
      if (pick) { pick.setAttribute('aria-expanded', 'false'); pick.removeAttribute('aria-controls'); if (visible(pick)) pick.focus({ preventScroll: true }); }
      setTimeout(function () { s.el.remove(); s.scrim.remove(); }, 320);
    }
    function open() {
      if (sheet) return;
      var scrim = el('div', 'rp-scrim'), e = el('div', 'rp'); e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'اختر القارئ');
      e.innerHTML = '<div class="rp-head"><button type="button" class="rp-downloads" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/><path d="M8 7h.01M8 17h.01"/></svg></button><b>اختر القارئ</b><button type="button" class="rp-x" aria-label="إغلاق">✕</button></div><input class="rp-q" type="search" placeholder="ابحث عن قارئ" aria-label="ابحث عن قارئ" autocomplete="off"><p class="rp-dl-note"></p><p class="rp-dl-message" role="status" aria-live="polite" hidden></p><div class="rp-dl-choice" hidden></div><div class="rp-list"></div>';
      var search = e.querySelector('.rp-q'), searchLabel = pickerText('ابحث عن قارئ', 'Search reciters');
      search.setAttribute('data-no-i18n', ''); search.placeholder = searchLabel; search.setAttribute('aria-label', searchLabel);
      e.id = 'quran-reciter-picker-' + (++pickerSeq); e.tabIndex = -1;
      document.body.appendChild(scrim); document.body.appendChild(e);
      sheet = { el: e, scrim: scrim, q: e.querySelector('.rp-q'), list: e.querySelector('.rp-list'), locks: [document.documentElement, document.body].map(function (n) { var lock = { el: n, value: n.style.getPropertyValue('overflow'), priority: n.style.getPropertyPriority('overflow') }; n.style.setProperty('overflow', 'hidden'); return lock; }) };
      var opened = sheet; if (pick) { pick.setAttribute('aria-expanded', 'true'); pick.setAttribute('aria-controls', e.id); }
      draw();
      var cur = e.querySelector('[aria-current="true"]'); if (cur && !$('index').hidden) cur.scrollIntoView({ block: 'center' });
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (sheet !== opened) return; scrim.classList.add('on'); e.classList.add('on'); }); });
      e.addEventListener('keydown', keys); document.addEventListener('focusin', containFocus, true);
      e.querySelector('.rp-x').focus({ preventScroll: true });
      scrim.addEventListener('click', close); e.querySelector('.rp-x').addEventListener('click', close);
      var manage = e.querySelector('.rp-downloads'); manage.setAttribute('aria-label', pickerText('إدارة التنزيلات', 'Manage downloads')); manage.title = manage.getAttribute('aria-label');
      manage.addEventListener('click', function () { dlOpen(reciter.value); });
      sheet.q.addEventListener('input', draw);
      sheet.list.addEventListener('click', function (ev) {
        var down = ev.target.closest('[data-download]');
        if (down) { var who = down.getAttribute('data-download'); if (down.disabled) return; if (dlCur) { if (dlCur.who === who) dlCancel(); } else if (dlIs(who, current)) dlOpen(who); else dlChoose(who); return; }
        var pin = ev.target.closest('[data-pin]');
        if (pin) { var id = pin.getAttribute('data-pin'), p = pins(), i = p.indexOf(id); if (i >= 0) p.splice(i, 1); else p.unshift(id); store(PIN_KEY, JSON.stringify(p)); draw(); return; }
        var b = ev.target.closest('[data-id]'); if (!b) return;
        var v = b.getAttribute('data-id');
        if (v !== reciter.value) { reciter.value = v; reciter.dispatchEvent(new Event('change')); }
        close();
      });
    }
    reciterDownloads.open = open; reciterDownloads.close = close; reciterDownloads.isOpen = function () { return !!sheet; };
    var pick = document.querySelector('.reciter-pick');
    if (pick) {
      pick.setAttribute('role', 'button'); pick.tabIndex = 0; pick.setAttribute('aria-haspopup', 'dialog'); pick.setAttribute('aria-expanded', 'false');
      reciter.tabIndex = -1; reciter.setAttribute('aria-hidden', 'true');  
      pick.addEventListener('click', function (e) { e.preventDefault(); open(); });
      pick.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); open(); } });
    }
  })();
   
  if (read('size')) size.value = read('size'); else size.value = '35';
  if (read('view') !== 'ayah') view = 'flow';

   
   
  var FONTS = ['amiri', 'sch', 'tajweed', 'lateef', 'noto'], VCOLORS = ['ink', 'theme', 'green', 'blue', 'brown', 'red', 'purple'], LEVELS = ['all', 'half', 'first'];
  var qFontEnglish = !!(window.JawnaSettings && JawnaSettings.lang() === 'en');
   
   
  function qT84(key, fb) { try { var g = JawnaSettings.lang(); if (g === 'ar' || g === 'en') return fb; var o = JawnaSettings.t(key); return o && o !== key ? o : fb; } catch (e) { return fb; } }
  function qTxtEn() { try { return !!(window.JawnaSettings && JawnaSettings.lang() !== 'ar'); } catch (e) { return false; } }
  function qTx(ar, en) { if (qFontEnglish) return en; if (!qTxtEn()) return ar; try { var J = window.JawnaSettings; if (!(J.t && J.i18nOk && J.i18nOk())) return ar;   var o = J.t(ar); return o && o !== ar ? o : en; } catch (e) { return en; } }
  document.querySelectorAll('[data-font-label-ar]').forEach(function (b) { b.textContent = b.getAttribute(qFontEnglish ? 'data-font-label-en' : 'data-font-label-ar'); });
  var font = FONTS.indexOf(read('font')) >= 0 ? read('font') : 'amiri';
   
  var tajweedOn = read('tajweed') === '1' || font === 'tajweed';
  var qFill = read('fillLines') === '1';  
  if (font === 'tajweed') { font = 'amiri'; store('font', font); store('tajweed', '1'); }
  function tcKey(c) { return c === 'ٱ' ? 'ا' : c === 'ٮ' ? 'ى' : c === '\u08F0' ? '\u064B' : c === '\u08F1' ? '\u064C' : c === '\u08F2' ? '\u064D' : c.normalize ? c.normalize('NFKD') : c; }
  function tcUnits(text, colours) { var out = [], at = 0; Array.from(text).forEach(function (c) { out.push({ c: c, k: tcKey(c), a: at, b: at + c.length, rule: colours && colours[at] }); at += c.length; }); return out; }
  var TC_MARK = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED\u08D3-\u08FF]/;
  function tcRuns(text, runs) {
    if (!runs || !runs.length) return [[text]];
    var src = '', rules = []; runs.forEach(function (r) { for (var i = 0; i < r[0].length; i++) rules.push(r[1] || ''); src += r[0]; });
    var A = tcUnits(src, rules), B = tcUnits(text), n = A.length, m = B.length, stride = m + 1, d = new Uint16Array((n + 1) * stride), paint = new Array(text.length);
     
    for (var i = n - 1; i >= 0; i--) for (var j = m - 1; j >= 0; j--) d[i * stride + j] = A[i].k === B[j].k ? 1 + d[(i + 1) * stride + j + 1] : Math.max(d[(i + 1) * stride + j], d[i * stride + j + 1]);
    var i = 0, j = 0; while (i < n && j < m) { if (A[i].k === B[j].k) { if (A[i].rule) for (var k = B[j].a; k < B[j].b; k++) paint[k] = A[i].rule; i++; j++; } else if (d[(i + 1) * stride + j] >= d[i * stride + j + 1]) i++; else j++; }
     
    for (var s0 = 0; s0 < text.length;) { var e0 = s0 + 1; while (e0 < text.length && TC_MARK.test(text[e0])) e0++; var r0 = paint[s0] || ''; for (var q0 = s0 + 1; q0 < e0; q0++) if (paint[q0] && paint[q0] !== r0 && paint[e0] !== paint[q0]) { r0 = paint[q0]; break; } for (q0 = s0; q0 < e0; q0++) paint[q0] = r0; s0 = e0; }
    var out = [], start = 0, rule = paint[0] || ''; for (var k = 1; k <= text.length; k++) { var next = paint[k] || ''; if (k === text.length || next !== rule) { out.push([text.slice(start, k), rule]); start = k; rule = next; } } return out;
  }
  window.addEventListener('jawna:i18n-ready', function () { try { tcUi(); } catch (e) {} });  
  if (!qFontEnglish && qTxtEn()) { try { JawnaSettings.whenI18nReady().then(function () { setTimeout(function () { try { tcUi(); } catch (e) {} }, 60); }); } catch (e) {} }  
  function tcUi() {
    var b = $('tajweed-toggle'), note = $('tajweed-note'); if (!b) return;
    b.setAttribute('aria-checked', String(tajweedOn));
    b.querySelector('b').textContent = qTx('التجويد الملوّن', 'Tajweed colors');
    note.textContent = msRw() ? (qTx('بيانات التجويد لحفص؛ تشغيلها يفتح مصحف حفص.', 'Tajweed data is for Hafs. Enabling it opens Hafs.')) : layout === 'book' ? (qTx('التجويد بنص عربي داخل أسطر الصفحة الـ15 نفسها؛ رموز خط الصفحة لا تتيح تلوين الحروف.', 'Tajweed uses Arabic text in the same 15 page lines; word glyphs cannot colour individual letters.')) : (qTx('تلوين حروف أحكام التجويد', 'Color the letters of each tajweed rule'));
  }

  

  var MS_BASE = '/islam/mushafs/';
  var MS = {};
  Object.keys(MS).forEach(function (k) { FONTS.push(k); });
  if (FONTS.indexOf(read('font')) >= 0) font = read('font');
  function msRw() { return !!(MS[font] && MS[font].rw); }
  function rwCount(s) { var m = MS[font]; return m && m.j ? m.j.n[s - 1] : 0; }
  function msAltText(s, a) { var m = MS[font]; if (!m || !m.alt) return null; if (!m.j) { msLoad(font); return null; } var r = m.j.s[s - 1]; return (r && r[a - 1]) || null; }
  function msShown() { return MS[font] && !MS[font].j ? 'hafs' : font; }
  function msValid(m, j) {
    if (!j || !Array.isArray(j.s) || j.s.length !== 114) return false;
    if (m.rw) { var t = 0; for (var i = 0; i < 114; i++) { if (!Array.isArray(j.s[i]) || j.s[i].length !== j.n[i]) return false; t += j.n[i]; } return t === m.total; }
    var n = 0; for (var k = 0; k < 114; k++) { if (!Array.isArray(j.s[k]) || (data && j.s[k].length !== qCount(k + 1))) return false; n += j.s[k].length; }
    return n === 6236;
  }
  function msLoad(id) {
    var m = MS[id]; if (!m || m.j) return Promise.resolve();
    if (m.p) return m.p;
    var url = MS_BASE + 'data/' + m.d;
    function net() { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); if (window.caches) { var c = r.clone(); caches.open(CACHE).then(function (ch) { return ch.put(url, c); }).catch(function () {}); } return r.json(); }); }
    var src = window.caches ? caches.open(CACHE).then(function (ch) { return ch.match(url); }).then(function (hit) { return hit ? hit.json() : net(); }, net) : net();
    var fp = window.FontFace && document.fonts ? fontFile(m.fam, MS_BASE + 'fonts/' + m.f, 'block') : Promise.reject(new Error('fontface'));
    m.p = Promise.all([src, fp]).then(function (r) {
      var j = r[0];
      if (!msValid(m, j)) throw new Error('count');
      m.j = j; m.p = null;
      if (font !== id) return;
      applyFont(); if (data) show(current, 0, true); renderPreview(); if (m.alt && sheetAyah) fillSheetVerse();
    }).catch(function () {
      m.p = null; if (window.caches) caches.open(CACHE).then(function (ch) { return ch.delete(url); }).catch(function () {});
      if (font !== id) return;
      toast(qTx('تعذّر تحميل هذا المصحف، يُعرض مصحف حفص.', 'Could not load this mushaf. Showing Hafs.'));
      font = 'amiri'; store('font', font); var ch = msSwitch(); applyFont(); if (data) { if (ch) readerReflow(0, false); else show(current, 0, true); }
    });
    return m.p;
  }
  

  function msForce() {
    var m = MS[font], L = LAYOUTS.indexOf(read('layout')) >= 0 ? read('layout') : 'text', V = read('view') === 'ayah' ? 'ayah' : 'flow', P = qSpread() || read('scroll') === 'h';
    if (m && m.rw) { L = 'text'; V = 'flow'; P = false; } else if (m && L === 'book') L = 'text';
    if (!(m && m.rw)) P = qPagedFor(L);  
    var ch = L !== layout || V !== view || P !== paged; layout = L; view = V; paged = P; return ch;
  }
  function msSwitch() {
    var ch = msForce(); applyLayout(); applyScrollMode();
    if (msRw()) { if (playing) stop(); if (hifz) { $('hifz-bar').hidden = true; } } else applyHifz();
    return ch;
  }
  function msUi() {
    var m = MS[font], n = $('ms-note');
    body.classList.toggle('ms-rw', msRw()); body.classList.toggle('ms-alt', !!(m && m.alt));
    if (m) msLoad(font);
    if (!n) return;
    var t = '';
    if (m && m.rw) t = qFontEnglish ? m.en + ' · read only: ayah numbers follow the ' + m.cnt[1] + ' (' + m.total + ' ayat). Audio, tafsir, bookmarks and memorization use Hafs.' : m.ar + ' · للقراءة فقط: ترقيم الآيات حسب ' + m.cnt[0] + ' (' + toArabic(m.total) + ' آية). الصوت والتفسير والعلامات والحفظ لرواية حفص.';
    else if (m) t = qFontEnglish ? m.en + ' (Hafs). Shown as text; the printed Madani pages keep their own font.' : m.ar + ' (رواية حفص). يُعرض نصًّا؛ الصفحات المطبوعة بخطّها المدني.';
    n.textContent = t; n.hidden = !t;
  }
  

  function rwShow(surah, ayah, keep) {
    var m = MS[font];
    $('bismillah').hidden = true; var sh = $('shead'); sh.textContent = ''; sh.hidden = true;
    qrEpoch++; fzOff();
    if (!m.j) {
      flow.appendChild(el('p', 'ms-wait', qFontEnglish ? 'Loading ' + m.en + '…' : 'جارٍ تحميل ' + m.ar + '…')); var msp = msLoad(font);
      if (performance.now() < 2500) (window.fawzHolds = window.fawzHolds || []).push(msp);  
    } else {
      var frag = document.createDocumentFragment(), head = el('div', 'qr-heading'); head.setAttribute('data-qr-surah', surah); head.appendChild(frame(surah));
      var note = el('p', 'ms-rwnote', qFontEnglish ? m.en : m.ar); note.setAttribute('data-no-i18n', ''); head.appendChild(note);
      if (surah !== 9 && !(surah === 1 && m.b1)) head.appendChild(bsm('p', 'qr-basmala'));
      frag.appendChild(head);
      m.j.s[surah - 1].forEach(function (t, i) {
        var sp = el('span', 'a'); sp.setAttribute('data-rk', surah + ':' + (i + 1));
        wqText(sp, t); sp.appendChild(document.createTextNode(' ')); sp.appendChild(markEl('span', i + 1));
        frag.appendChild(sp); frag.appendChild(document.createTextNode(' '));
      });
      flow.appendChild(frag);
      qrEndCard(flow, surah + 1, true);
    }
    fzFit();
    $('prev').disabled = surah === 1; $('next').disabled = surah === 114;
    surahHead(data.surahs[surah - 1].name);
    store('surah', surah);
    if (!keep) window.scrollTo(0, 0);
    track();
  }
   
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-layout],[data-scroll],[data-view]'), m = MS[font]; if (!b || !m) return;
    var lay = b.getAttribute('data-layout'), vw = b.getAttribute('data-view'), sc = b.getAttribute('data-scroll');
    if (!(m.rw ? (lay && lay !== 'text') || vw === 'ayah' || sc === 'h' : lay === 'book')) return;
    font = 'amiri'; store('font', font); msSwitch(); applyFont();
    toast(qTx('عُدنا إلى مصحف حفص', 'Back to the Hafs mushaf'), 1600);
    if (data) readerReflow(0, false);
  }, true);
  var vcolor = VCOLORS.indexOf(read('verseColor')) >= 0 ? read('verseColor') : 'ink';
  var paged = read('scroll') === 'h';
  

  var qSpMq = window.matchMedia ? matchMedia('(orientation: landscape) and (min-width: 1000px) and (min-height: 600px)') : null;
  function qSpread() { return !!(qSpMq && qSpMq.matches); }
  function qColW() { var W = pagesEl.clientWidth || 320; return body.classList.contains('q-spread') ? (W - GAP) / 2 : W; }
  if (qSpread()) paged = true;
   
  function qBigOn(L) { if (L == null) L = typeof layout === 'string' ? layout : read('layout'); return L !== 'book' && Number(size.value) >= 48; }
  function qPagedFor(L) { return qBigOn(L) ? read('scrollBig') === 'h' : (qSpread() || read('scroll') === 'h'); }
  function qBigRe() { if (!msRw() && qPagedFor(layout) !== paged) qSpOn(); }
  if (qBigOn()) paged = read('scrollBig') === 'h';
  var hifz = read('hifz') === '1', level = LEVELS.indexOf(read('hifzLevel')) >= 0 ? read('hifzLevel') : 'all';
   
  var recite = params.get('recite') === '1';
  if (params.get('hifz') === '1' && !recite) { hifz = true; if (read('hifz') !== '1') store('hifz', '1'); }
  else if (params.get('hifz') === '0') { hifz = false; if (read('hifz') !== '0') store('hifz', '0'); }
   
  var LAYOUTS = !window.FawzOpen ? ['book', 'text', 'tx'] : ['book', 'text', 'tx'].filter(function (l) { return l === 'text' || FawzOpen.has(l === 'book' ? 'mushaf' : 'translations'); }), LAYOUT_NAMES = { book: 'كتاب', text: 'نص القرآن', tx: 'الترجمة' };
  var layout = LAYOUTS.indexOf(read('layout')) >= 0 ? read('layout') : 'text';  
  var arabicOn = read('arabicOn') !== '0', translit = read('translit') === '1', txOn = read('txOn') !== '0';
  var txSize = Math.max(13, Math.min(30, parseFloat(read('txSize')) || 17));
  var book = $('book');

  var DEFAULT_SIZE = font === 'hafs13' ? 35 : 36, DL_HINT = 'بصوت القارئ المختار';
  function applySize() { root.style.setProperty('--qsize', size.value + 'px'); fzSoon();   $('size-reset').setAttribute('aria-pressed', String(Number(size.value) === DEFAULT_SIZE)); }
  function setSize(v) { size.value = Math.min(Number(size.max), Math.max(Number(size.min), v)); applySize(); store('size', size.value); relayout(); updateSteps(); renderPreview(); qBigRe();   }
  $('size-reset').addEventListener('click', function () { setSize(DEFAULT_SIZE); });
   
  window.fawzPinchFont = {
    get: function () { return Number(size.value); }, base: function () { return DEFAULT_SIZE; },
    live: function (v) { size.value = Math.min(Number(size.max), Math.max(Number(size.min), v)); applySize(); return Number(size.value); },
    set: function (v) { setSize(v); }
  };
  window.addEventListener('storage', function (e) { if (e.key === 'jawna.quran.size' && window.JawnaLab && JawnaLab.on('fontplus')) setSize(parseFloat(e.newValue) || DEFAULT_SIZE); });
   
  function openSettings() {
    $('tafsir-choose').hidden = !(window.JawnaTafsirChooser && typeof window.JawnaTafsirChooser.open === 'function');
    present($('settings'), $('settings-backdrop')); body.classList.add('locked'); settingsTouchArm(true); requestAnimationFrame(function () { if (!$('settings').hidden) qsFitSettings(); });     if (qsLayTabOn()) qsLayFill();  
    setTimeout(function () { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;   if (!$('settings').hidden && !$('settings').contains(document.activeElement)) $('settings-close').focus({ preventScroll: true }); }, 60);
  }
  function qsFitSettings() {   var st = $('settings'); st.classList.remove('qs-scrolls'); if (st.scrollHeight > st.clientHeight + 2) st.classList.add('qs-scrolls'); }
  window.addEventListener('resize', function () { if (!$('settings').hidden) qsFitSettings(); });
  function closeSettings(fromDrag) {
    var lay = $('layout');
    if (!lay.hidden && fromDrag === true) { lay.style.transform = $('settings').style.transform || 'translateY(105%)'; }
    closeLayout(fromDrag === true); dlClose(fromDrag === true);  
    dismiss($('settings'), $('settings-backdrop')); body.classList.remove('locked'); settingsTouchArm(false);
  }
  draggable($('settings'), $('settings-backdrop'), function () { closeSettings(true); });
   
   
  

  function settingsTouchMove(e) {
    var st = $('settings');
    if (st.hidden || !st.classList.contains('in') || (e.target.closest && e.target.closest('#layout, #dlm, .tx-ch'))) return;
    if (st.scrollHeight > st.clientHeight + 2 && st.contains(e.target)) return;
    e.preventDefault();
  }
  function settingsTouchArm(on) { if (on) document.addEventListener('touchmove', settingsTouchMove, { passive: false }); else document.removeEventListener('touchmove', settingsTouchMove, { passive: false }); }
  $('settings-open').addEventListener('click', openSettings);
   
  function qtbDestinations(){
    if(!data)return;var a=visibleAyah()||1,s=current;
    $('qtb-tasmee').href='/islam/quran/?recite=1';  
    var pg=pageOfG(gIndex(s,a)),lo=Math.max(SURAH_START[s-1],PAGE[pg-1]),hi=Math.min(SURAH_START[s-1]+qCount(s)-1,(PAGE[pg]||TOTAL+1)-1);
    $('qtb-hifz').href='/islam/hifz/?tab=player&s='+s+'&a='+fromG(lo)[1]+'&to='+fromG(hi)[1]+'&page='+pg+'&fromReader=1';
    var pal=document.documentElement.getAttribute('data-qtheme')||document.documentElement.getAttribute('data-pal')||'',map={black:'dark',night:'dark',dusk:'dark',emerald:'green',white:'sage',paper:'sage',mint:'sage',rose:'pink',lavender:'pink',sepia:'antique',navy:'navy'},theme=map[pal]||'dark';
    ['hifz','tasmee'].forEach(function(id){var img=$('qtb-'+id).querySelector('img'),url='/islam/home/tiles/'+theme+'/'+id+'.webp';if(window.FawzQuick)FawzQuick.image(img,url);else img.src=url;});
  }
  $('tools-go').addEventListener('click',qtbDestinations,true);
  ['hifz','tasmee'].forEach(function(id){$('qtb-'+id).addEventListener('click',qtbDestinations);});
  $('qtb-settings').addEventListener('click', function () { $('qtb-box').hidden = true; $('tools-go').setAttribute('aria-expanded', 'false'); openSettings(); });
  (function () {
    var row = el('button', 'ig-row ig-nav'); row.type = 'button'; row.id = 'reader-reciter'; row.setAttribute('aria-haspopup', 'dialog');
     
    row.innerHTML = '<i class="ic" style="--ic:#af52de"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13v-1a9 9 0 0 1 18 0v1"/><rect x="3" y="13" width="4.5" height="7" rx="1.6"/><rect x="16.5" y="13" width="4.5" height="7" rx="1.6"/></svg></i><span class="ig-label"></span><span class="ig-val reader-reciter-name" style="min-width:0;overflow:hidden;text-overflow:ellipsis"></span><svg class="ig-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
    row.querySelector('.ig-label').textContent = L('القارئ', 'Reciter');
    var anchor = $('settings').querySelector('.ig'); anchor.insertBefore(row, anchor.firstChild);
    function draw() { row.querySelector('.reader-reciter-name').textContent = reciter.options[reciter.selectedIndex].text; }
    reciter.addEventListener('change', draw); draw();
    row.addEventListener('click', function () { closeSettings(); reciterDownloads.open(); });
    document.querySelectorAll('[data-reader-ar]').forEach(function (n) { n.textContent = L(n.dataset.readerAr, n.dataset.readerEn); });
  })();
  $('settings-close').addEventListener('click', closeSettings);
  $('settings-backdrop').addEventListener('click', closeSettings);
  $('tafsir-choose').addEventListener('click', function () { if (window.JawnaTafsirChooser && window.JawnaTafsirChooser.open) { closeSettings(); window.JawnaTafsirChooser.open(); } });
  function applyView() {
    document.querySelectorAll('[data-view]').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-view') === view)); });
    list.hidden = !(layout === 'tx' || (layout === 'text' && view === 'ayah'));
    flow.hidden = !(layout === 'text' && view === 'flow');
    book.hidden = layout !== 'book';
  }
   
  function container() { return layout === 'book' ? book : (layout === 'tx' || view === 'ayah') ? list : flow; }
  function applyLayout() {
    LAYOUTS.forEach(function (l) { body.classList.toggle('lay-' + l, layout === l); });
    body.classList.toggle('no-ar', !arabicOn);
    checkAll('data-layout', layout);
    $('layout-name').textContent = LAYOUT_NAMES[layout];
    $('lay-view').hidden = layout !== 'text';
    root.style.setProperty('--txsize', txSize + 'px');
    $('t-ar').setAttribute('aria-checked', String(arabicOn));
    $('t-tl').setAttribute('aria-checked', String(translit));
    $('t-tx').setAttribute('aria-checked', String(txOn));
    applyView();
  }
  function checkAll(attr, value) { document.querySelectorAll('[' + attr + ']').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute(attr) === value)); }); }
  function applyFont() {
    if (tajweedOn && msRw()) {
      store('tajweedFrom', font); font = 'amiri'; store('font', font); msSwitch();
      toast(qTx('بيانات التجويد لرواية حفص؛ يُعرض مصحف حفص الملوّن.', 'Tajweed data is for Hafs; showing the Hafs mushaf.'));
    }
    root.setAttribute('data-qfont', msShown());  
    body.classList.toggle('tj', tajweedOn);
    checkAll('data-font', font);
    $('legend-open').hidden = !tajweedOn || msRw();
    $('sheet-legend').hidden = !tajweedOn || msRw(); msUi();  
    tcUi();
  }
  function applyVColor() { if (vcolor === 'ink') root.removeAttribute('data-vcolor'); else root.setAttribute('data-vcolor', vcolor); checkAll('data-vcolor', vcolor); }
  function applyHifz() {
    body.classList.toggle('hifz', hifz);
    LEVELS.forEach(function (l) { body.classList.toggle('hzl-' + l, level === l); });
    $('hifz-bar').hidden = !hifz;
    $('hifz-toggle').setAttribute('aria-checked', String(hifz));
    $('hifz-state').textContent = hifz ? 'مُفعّل' : 'مُطفأ';
    checkAll('data-hz-level', level);
    if (!hifz) { micStop(); if (!MK || !MK.keep) document.querySelectorAll('.w.qerr').forEach(function (w) { w.classList.remove('qerr'); }); hzErrSync(); }  
  }
  function applyScrollMode() {
    body.classList.toggle('paged', paged);
    checkAll('data-scroll', paged ? 'h' : 'v');
    $('pageno').hidden = !paged;
    if (!paged) body.classList.remove('mq-paged');
    body.classList.toggle('q-spread', paged && qSpread());  
    if (!paged) { pagesEl.style.transform = ''; pagesEl.style.columnWidth = ''; pagesEl.style.columnCount = ''; book.style.fontSize = ''; }
  }
  msForce();   applySize(); applyLayout(); applyFont(); applyVColor(); applyHifz(); applyScrollMode();
  (function () { var b = $('fill-toggle'); if (!b) return; b.setAttribute('aria-checked', String(qFill));  
    b.addEventListener('click', function () { qFill = !qFill; store('fillLines', qFill ? '1' : '0'); b.setAttribute('aria-checked', String(qFill)); qjClear(); qjSoon(); }); })();
  $('tajweed-toggle').addEventListener('click', function () { tajweedOn = !tajweedOn; store('tajweed', tajweedOn ? '1' : '0'); applyFont(); if (data) show(current, 0, true); renderPreview(); });
  document.querySelectorAll('[data-font]').forEach(function (b) { b.addEventListener('click', function () {
    font = b.getAttribute('data-font');
    if (font === 'hafs' && b.hasAttribute('data-previous-font')) {
      var old = readJSON('previousDefault25', {size:'36', layout:'text', view:'flow', scroll:'v'});
      ['layout','view','scroll'].forEach(function (k) { if (old[k] != null) store(k, old[k]); });
      size.value = old.size || '36'; store('size', size.value);
    }
    DEFAULT_SIZE = font === 'hafs13' ? 35 : 36; applySize(); store('font', font); var msCh = msSwitch(); applyFont(); if (data) { if (msCh) readerReflow(0, false); else show(current, 0, true); } renderPreview();  
  }); });
    (function () {
    var l7 = document.getElementById('hs2css');   function hs2on() { if (!l7 || l7._on) return; l7._on = 1; var u = l7.getAttribute('data-href'); if (u && !l7.getAttribute('href')) l7.setAttribute('href', u); l7.media = 'all'; } window.fzHs2 = function (cb) { if (!l7 || l7._on) return cb(); var t = setTimeout(cb, 1500); l7.addEventListener('load', function () { clearTimeout(t); setTimeout(cb, 50); }, { once: true }); l7.addEventListener('error', function () { clearTimeout(t); cb(); }, { once: true }); hs2on(); };     document.addEventListener('pointerdown', hs2on, { once: true, passive: true, capture: true });
    var HS = ['qul', 'gild', 'arch', 'vine', 'geo', 'line', 'cairo', 'rumi', 'naqsh', 'andalus', 'panel'], hs = HS.indexOf(read('hstyle')) >= 0 ? read('hstyle') : 'qul';  
    function apply() { if (hs === 'gild') document.documentElement.removeAttribute('data-hstyle'); else document.documentElement.setAttribute('data-hstyle', hs); document.querySelectorAll('[data-hstyle-pick]').forEach(function (x) { x.setAttribute('aria-checked', String(x.getAttribute('data-hstyle-pick') === hs)); }); }
    if (HS.indexOf(hs) > 5) hs2on();     apply(); document.querySelectorAll('[data-hstyle-pick]').forEach(function (b) { b.addEventListener('click', function () { hs = b.getAttribute('data-hstyle-pick'); store('hstyle', hs); hs2on(); apply(); haptic(); }); });
    if (document.querySelector('.hs-pick')) { var io = window.IntersectionObserver && new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { mqNames(); hs2on(); io.disconnect(); } }); if (io) io.observe(document.querySelector('.hs-pick')); }
  })();
    document.querySelectorAll('[data-mstyle-pick]').forEach(function (b) {
    b.setAttribute('aria-checked', String(b.getAttribute('data-mstyle-pick') === mstyle));
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-mstyle-pick'); if (v === mstyle) return;
      var wasOwn = digitsWest || mstyle !== 'star', nowOwn = digitsWest || v !== 'star';
      mstyle = v; store('mstyle', v);
      if (v === 'star') document.documentElement.removeAttribute('data-mstyle'); else document.documentElement.setAttribute('data-mstyle', v);
      document.querySelectorAll('[data-mstyle-pick]').forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
      if (wasOwn !== nowOwn && document.querySelector('.mq')) show(current, 0, true);
    });
  });
    document.querySelectorAll('[data-digits]').forEach(function (b) {
    b.setAttribute('aria-checked', String((b.getAttribute('data-digits') === 'west') === digitsWest));
    b.addEventListener('click', function () { var w = b.getAttribute('data-digits') === 'west'; if (w === digitsWest) return; store('digits', w ? 'west' : 'ar'); store('digitsPicked', '1'); location.reload(); });  
  });
  document.querySelectorAll('[data-vcolor]').forEach(function (b) { b.addEventListener('click', function () { vcolor = b.getAttribute('data-vcolor'); store('verseColor', vcolor); applyVColor(); }); });
   
  function qSpOn() {
    var want = !msRw()   && qPagedFor(layout);  
    if (want === paged) { applyScrollMode(); if (paged && data) relayout(); return; }
    if (data && want && !reader.complete) { readerFull().then(qSpOn).catch(readerError); return; }
    var a = data ? (tkHeld() || visibleAyah()) : 0;  
    paged = want; applyScrollMode();
    if (data) readerReflow(a > 1 ? a : 0, false);
  }
  

  window.addEventListener('load', function () { fzSoon(); setTimeout(fzSoon, 900); setTimeout(fzSoon, 2500); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(fzSoon, 150); });
  if (qSpMq) { if (qSpMq.addEventListener) qSpMq.addEventListener('change', qSpOn); else if (qSpMq.addListener) qSpMq.addListener(qSpOn); }
  document.querySelectorAll('[data-scroll]').forEach(function (b) { b.addEventListener('click', function () {
    var want = b.getAttribute('data-scroll') === 'h', ticket = ++readerScrollIntent; if (want === paged) return;
    if (data && want && !reader.complete) { readerFull().then(function () { if (ticket === readerScrollIntent) b.click(); }).catch(readerError); return; }
    var a = data ? visibleAyah() : 0;
    paged = want; if (qBigOn()) store('scrollBig', paged ? 'h' : 'v'); else store('scroll', paged ? 'h' : 'v');   applyScrollMode();
    if (data) readerReflow(a > 1 ? a : 0, false);
  }); });
  $('hifz-toggle').addEventListener('click', function () {
    hifz = !hifz; store('hifz', hifz ? '1' : '0'); applyHifz(); haptic();
    if (data) show(current, 0, true);
    if (hifz) allLabel(false);
  });
  document.querySelectorAll('[data-hz-level]').forEach(function (b) { b.addEventListener('click', function () {
    var was = level; level = b.getAttribute('data-hz-level'); store('hifzLevel', level); applyHifz();
    if (data && (was === 'first' || level === 'first')) show(current, 0, true);
    else { document.querySelectorAll('.w.rv').forEach(function (w) { w.classList.remove('rv'); }); allLabel(false); if (listening) buildSeq(); }
  }); });

  function pad(n) { return ('00' + n).slice(-3); }
  function audioUrl(surah, who, ext) { return '/quran/audio/' + (who || reciter.value) + '/' + pad(surah) + '.' + (ext || 'mp3'); }
  

  var TV_N = 2, TV = {}, TV_A = { '97/50': 7988750, '97/92': 1062354 }, tvBusy = false;
  (function (list) { Object.keys(list).forEach(function (who) { list[who].split(' ').forEach(function (s) { TV[who + '/' + s] = TV_N; }); }); })({
    2: '1 2 4 6 23 25', 3: '3 4 5 28 29', 4: '10 17 41 59',
    5: '2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 25 26 27 28 29 30 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 50 51 52 53 54 55 56 57 61 65 68 69 70 71 74 75 76 77 78 79 80 81 83 89',
    7: '37 78 82', 9: '13', 97: '50 92', 161: '10 13 14 72', 168: '101', m42: '10', m181: '39'
  });
  ['m12/25', 'm55/36', 'm55/43', 'm259/21', 'm55/25', 'm181/44'].forEach(function (k) { TV[k] = 2; });  
  ['m42/55', 'm42/56'].forEach(function (k) { TV[k] = 2; });  
  ['161/13', '161/14'].forEach(function (k) { TV[k] = 3; });  
  function netUrl(url, words) {  
    var m = /^\/quran\/audio\/([^/]+)\/(\d{3})\.(mp3|json)$/.exec(url), k = m && m[1] + '/' + Number(m[2]), v = k && (m[3] === 'json' || TV_A[k]) ? TV[k] : 0;
    return url + (words ? '?w=1' : '') + (v ? (words ? '&' : '?') + 'v=' + v : '');
  }
  function nodesFor(surah, ayah) { return document.querySelectorAll('[data-key="' + surah + ':' + ayah + '"]'); }

   
  function markEl(tag, ayah) {
    var b = el(tag, 'mark' + (ayah > 99 ? ' n3' : ayah > 9 ? ' n2' : ''));
    b.appendChild(el('span', '', toArabic(ayah)));
    return b;
  }
  function setPlayVerseLabel(node, ayah) {
    var settings = window.JawnaSettings;
    var label = settings && settings.lang() === 'en' ? 'Play verse' : settings ? settings.t('استماع للآية') : 'استماع للآية';
    node.setAttribute('data-play-ayah', ayah);
    node.setAttribute('aria-label', label + ' ' + ayah);
  }
  window.addEventListener('jawna:i18n-ready', function () {
    document.querySelectorAll('[data-play-ayah]').forEach(function (node) {
      setPlayVerseLabel(node, node.getAttribute('data-play-ayah'));
    });
  });
  function mark(surah, ayah) {
    var b = markEl('button', ayah); b.type = 'button';
    setPlayVerseLabel(b, ayah);
    b.addEventListener('click', function (e) { e.stopPropagation(); play(surah, ayah); });
    return b;
  }
  

  var QSR_OFF = read('noSr') === '1';
  function qSr(v, s, a) {
    if (hifz || QSR_OFF) return;
    for (var c = v.firstElementChild; c; c = c.nextElementSibling) c.setAttribute('aria-hidden', 'true');
    var r = qRow(s, a); if (!r) return;
    var t = el('span', 'sr qsr', String(msAltText(s, a) || r[0]).trim()); t.lang = 'ar'; t.dir = 'rtl';
    

    var w = v.classList.contains('a') && v.firstElementChild;
    if (w && w === v.firstChild && /(^| )(qw|w)( |$)/.test(w.className)) { t.className = 'qsr qsi'; w.after(t); }
    else v.insertBefore(t, v.firstChild);
  }

  

  var QM_THROAT = /[ءأإؤئٱاآهعحغخ]/, QM_OPEN = { 'ً': 'ٗ', 'ٌ': 'ٞ', 'ٍ': 'ٖ' };
  function qmFirst(t) { var m = /[ء-يٱ]/.exec(t || ''); return m ? m[0] : null; }
  function qmText(t, next) {
    t = String(t).replace(/[ْ۟]/g, function (c) { return c === 'ْ' ? 'ۡ' : 'ْ'; })
      .replace(/ً(?=ۢ)/g, 'َ').replace(/ٌ(?=ۢ)/g, 'ُ').replace(/ٍ(?=ۭ)/g, 'ِ')
      .replace(/ـٰ/g, 'ٰ')
      .replace(/(ِ)ى|ى(?=[ً-ٟۡٓٔ])/g, function (m, k) { return (k || '') + 'ي'; })
      .replace(/(ل[َِۡ]?)ـَٔا/g, '$1أٓ')
      .replace(/ ([ۖ-ۜ])(?= |$)/g, '$1');
    var ws = t.split(' '), i, j, m, nw, f;
    for (i = 0; i < ws.length; i++) {
      m = /[ً-ٍ]/.exec(ws[i]); if (!m) continue;
      nw = null; for (j = i + 1; j < ws.length && nw == null; j++) if (ws[j]) nw = ws[j];
      if (nw == null) nw = next;
      f = qmFirst(nw); if (!f || QM_THROAT.test(f)) continue;
      ws[i] = ws[i].slice(0, m.index) + QM_OPEN[m[0]] + ws[i].slice(m.index + 1);
    }
    return ws.join(' ');
  }
  var QM_C = {};
  function qmOn() { return font === 'hafs13' || font === 'hafs' || (typeof msShown === 'function' && msShown() === 'hafs' && !tajweedOn); }  
  function qmShown(surah, ayah) { return !msAltText(surah, ayah) && qmOn() && qRow(surah, ayah) ? qmRow(surah, ayah) : shownText(surah, ayah); }
  function qmRow(surah, ayah) {
    var k = surah + ':' + ayah; if (QM_C[k]) return QM_C[k];
    var r = qRow(surah, ayah); if (!r) return r;
    var nx = qRow(surah, ayah + 1), out = qmText(r[0], nx ? nx[0] : null);
    if (nx || ayah === qCount(surah)) QM_C[k] = out;  
    return out;
  }
   
  var QT = { api: !!(window.CSS && CSS.highlights && window.Highlight && window.Range), rules: {}, raf: 0 };
  if (QT.api) root.classList.add('qt-ranges');
   
   
  function qtShut(t) { var box = t.parentElement && t.parentElement.closest('.legend,#sheet'); return !!(box && box.closest('[hidden]')); }
  function qtFlush() {
    QT.raf = 0;
    Object.keys(QT.rules).forEach(function (rule) {
      var live = QT.rules[rule].filter(function (r) { return r.t.isConnected && r.b <= r.t.length; });
      QT.rules[rule] = live;
      var h = new Highlight(); live.forEach(function (p) { if (qtShut(p.t)) return; var mw = p.t.parentElement && p.t.parentElement.closest('.mq .w'); if (mw && isHidden(mw)) return; var r = new Range(), a = p.a, b = p.b, old = p.t._qtBase; if (old && old !== p.t.data && p.t.data.length > old.length) { var at = 0, extra = p.t.data.length - old.length; while (at < old.length && old[at] === p.t.data[at]) at++; if (a >= at) a += extra; if (b > at) b += extra; } r.setStart(p.t, a); r.setEnd(p.t, b); h.add(r); });
      if (h.size) CSS.highlights.set('fz-tj-' + rule, h); else CSS.highlights.delete('fz-tj-' + rule);
    });
  }
  function qtSoon() { if (QT.api && !QT.raf) QT.raf = requestAnimationFrame(qtFlush); }
  function qtPut(box, text, rule) {
    if (!text) return;
     
    if (!box._qtClick) { box.addEventListener('click', function () {}); box._qtClick = true; }
    if (!QT.api && rule) { var colour = el('span', '', text); colour.setAttribute('data-t', rule); box.appendChild(colour); return; }
    var t = box.lastChild;
    if (!t || t.nodeType !== 3) { t = document.createTextNode(''); box.appendChild(t); }
    var at = t.length; t.appendData(text); t._qtBase = t.data;
     
    if (QT.api && rule) {
      if (!QT.rules[rule]) QT.rules[rule] = [];
      QT.rules[rule].push({ t: t, a: at, b: at + text.length }); qtSoon();
    }
  }
   
  document.addEventListener('selectstart', function (e) {
    var t = e.target.nodeType === 1 ? e.target : e.target.parentElement;
    if (QT.api && body.classList.contains('tj') && t && t.closest('.qw,.w')) e.preventDefault();
  });
  if (window.MutationObserver && QT.api) new MutationObserver(qtSoon).observe($('pages'), { childList: true, characterData: true, subtree: true });
  if (window.MutationObserver && QT.api) ['legend', 'sheet', 'sheet-legend'].forEach(function (id) { if ($(id)) new MutationObserver(qtSoon).observe($(id), { attributes: true, attributeFilter: ['hidden'] }); });

   
  var MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭ‌‍]/, LETTER = /[ء-يٮ-ۓۺ-ۿ]/;
  function words(target, runs, split) {
    var word = null, f = null, r = null, need = 0, i = 0;
    function open() {
      word = el('span', 'w'); word.setAttribute('data-i', i); if (i % 2) word.classList.add('alt'); i++; target.appendChild(word);
      if (split) { f = el('span', 'f'); r = el('span', 'r'); word.appendChild(f); word.appendChild(r); need = 1; }
    }
    function put(box, text, rule) {
      if (!text) return;
      qtPut(box, text, rule);
    }
    runs.forEach(function (run) {
      var rule = run[1] || '';
      String(run[0]).split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { if (word || target.lastChild) target.appendChild(document.createTextNode(' ')); word = null; return; }
        if (!word && !LETTER.test(part)) { put(target, part, rule); return; }  
        if (!word) open();
        if (!split) { put(word, part, rule); return; }
        var k = 0;
        while (need > 0 && k < part.length) {
          var g = part[k++];
          while (k < part.length && MARKS.test(part[k])) g += part[k++];
          if (g[0] === 'ٱ' && !f.firstChild) need++;  
          put(f, g, rule); need--;
        }
        put(r, part.slice(k), rule);
      });
    });
    while (target.lastChild && target.lastChild.nodeType === 3 && /^\s*$/.test(target.lastChild.nodeValue)) target.removeChild(target.lastChild);
  }

   
   
   
  function wqText(target, text) {
    var re = /(\S+)( [\u06D6-\u06DC](?=\s|$))?/g, i = 0, m, w;
    while ((m = re.exec(text))) { if (m.index > i) target.appendChild(document.createTextNode(text.slice(i, m.index))); w = el('span', 'qw', m[1]); if (m[2]) w.appendChild(el('span', 'wqm', m[2]));   target.appendChild(w); i = m.index + m[0].length; }
    if (i < text.length) target.appendChild(document.createTextNode(text.slice(i)));
  }
   
  function tjWords(target, runs) {
    var w = null, gap = false;
    runs.forEach(function (run) {
      var rule = run[1] || '';
      String(run[0]).replace(/\s+/g, ' ').split(/( )/).forEach(function (part) {
        if (!part) return;
        if (part === ' ') { gap = true; return; }
        if (w && gap && !LETTER.test(part)) { w.appendChild(el('span', 'wqm', ' ' + part)); gap = false; return; }
        if (gap || !w) { if (w) target.appendChild(document.createTextNode(' ')); w = el('span', 'qw'); target.appendChild(w); gap = false; }
        qtPut(w, part, rule);
      });
    });
  }
  function verseText(target, runs, split) {
    if (hifz) { words(target, runs, split); return; }
    if (runs.some(function (r) { return r[1]; })) { tjWords(target, runs); return; }  
    runs.forEach(function (run) {
      var text = String(run[0]).replace(/\s+/g, ' ');
      if (!text) return;
      if (run[1]) { var c = el('span', '', text); c.setAttribute('data-t', run[1]); target.appendChild(c); }
      else wqText(target, text);  
    });
    var last = target.lastChild;
    if (last && last.nodeType === 3) last.nodeValue = last.nodeValue.replace(/\s+$/, '');
  }

   
  var TJ = {}, tjLoading = {}, tjWarned = false;
  function tajweed(surah) {
    if (msRw()) return null;  
    if (TJ[surah]) return TJ[surah];
    if (!tjLoading[surah]) {
      tjLoading[surah] = fetch('/quran/data/tajweed/' + pad(surah) + '.json?v=1').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
        if (!Array.isArray(j) || !data || j.length !== qCount(surah)) throw new Error('count');
        TJ[surah] = j;
        if (!tajweedOn) return;
        if (current === surah || (layout === 'book' && book.querySelector('[data-key^="' + surah + ':"]'))) show(current, 0, true);
        if (sheetAyah && sheetAyah[0] === surah) fillSheetVerse();
        if (surah === 73) renderPreview();
      }).catch(function () {
        tjLoading[surah] = null;
        if (!tjWarned && tajweedOn) { tjWarned = true; toast('تعذر تحميل ألوان التجويد، يُعرض النص دون تلوين.'); }
      });
    }
    return null;
  }
  function shownText(surah, ayah) { return msAltText(surah, ayah)   || qRow(surah, ayah)[0]; }
  function runsFor(surah, ayah, tj) { var text = msAltText(surah, ayah) || (qmOn() ? qmRow(surah, ayah) : qRow(surah, ayah)[0]); return tajweedOn && tj && tj[ayah - 1] ? tcRuns(text, tj[ayah - 1]) : [[text]]; }

   
   
  var txIndex = null, txIndexP = null, TX = {};
  function parseIndex(j) {
    var arr = Array.isArray(j) ? j : (j && (j.translations || j.items || j.list || j.sources)) || null;
    if (!arr && j && typeof j === 'object') arr = Object.keys(j).map(function (k) { return typeof j[k] === 'object' && j[k] ? Object.assign({ id: k }, j[k]) : { id: k, name: String(j[k]) }; });
    return (arr || []).filter(function (x) { return x && x.id != null; }).map(function (x) {
      var lang = String(x.lang || x.language || x.languageCode || x.code || '').toLowerCase(), name = String(x.name || x.title || x.label || x.id);
      var type = /translit/i.test(String(x.type || '') + ' ' + x.id + ' ' + name) ? 'transliteration' : 'translation';
      return { id: String(x.id), name: name, lang: lang, type: type, human: x.type === 'translation' && !x.machine && ['en-sahih', 'ur-jalandhry', 'id-kemenag', 'fr-hamidullah', 'tr-diyanet', 'bn-khan'].indexOf(String(x.id)) >= 0, rev: x.rev || '', dir: x.dir || (/^(ar|ur|fa|he|ps|ku|ug|dv|sd|yi)\b/.test(lang) ? 'rtl' : 'ltr') };
    });
  }
  function parseTx(j) {
    var a = Array.isArray(j) ? j : (j && (j.verses || j.ayahs || j.ayat || j.text || j.translations || j.result)) || j;
    function clean(x) {
      if (x == null) return '';
      if (typeof x === 'object') x = Array.isArray(x) ? x[x.length - 1] : (x.text || x.t || x.translation || x.tr || '');
      return String(x).replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
    }
    if (Array.isArray(a)) return a.map(clean);
    if (a && typeof a === 'object') { var out = []; Object.keys(a).forEach(function (k) { var n = parseInt(String(k).split(':').pop(), 10); if (n > 0) out[n - 1] = clean(a[k]); }); return out; }
    return [];
  }
  function loadTxIndex() {
    if (!txIndexP) txIndexP = fetch('/quran/data/tx/index.json?v=acb4d7892a59').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })  
      .then(function (j) { txIndex = parseIndex(j); }, function () { txIndex = []; setTimeout(function () { txIndex = null; txIndexP = null; }, 8000);   })
      .then(addOwnLangTx)
      .then(function () { fillTxUI(); if (layout === 'tx' && data) show(current, 0, true); renderPreview(); return txIndex; });
    return txIndexP;
  }
  

  function uiLangQ() { try { return (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || ''; } catch (_) { return ''; } }
  function addOwnLangTx() {
    var L = uiLangQ(); if (!L || L === 'ar' || L === 'en' || !txIndex) return;
    var ready = document.readyState === 'loading' ? new Promise(function (r) { document.addEventListener('DOMContentLoaded', r); }) : Promise.resolve();
    return ready.then(function () { return window.JawnaTr ? JawnaTr.entry(L) : null; }).then(function (e) {
      var q = e && e.items && e.items.quran, list = q && q.editions;
      if (!list || q.machine) return;
      var first = JawnaTr.quranEdition(e); list = list.slice().sort(function (a, b) { return (b === first) - (a === first); });
      list.forEach(function (ed) {
        if (ed.machine || !/^\/quran\/data\/dorar-tr\/[a-z]{2,3}\/[A-Za-z0-9_.-]+\/$/.test(String(ed.path || ''))) return;
        var nm = String(ed.title || ed.id).replace(/^[^-]*\btranslation\s+-\s+/i, '');
        txIndex.push({ id: 'qe-' + ed.id, name: nm, lang: L, type: 'translation', human: false, rev: ed.rev || q.rev || e.rev || '', fixed: !!ed.rev, dir: e.dir === 'rtl' ? 'rtl' : 'ltr', path: ed.path });
      });
    }).catch(function () {});
  }
  function txEntry() {
    if (!txIndex) return null;
    var tr = txIndex.filter(function (x) { return x.type === 'translation'; }), id = read('txId'), L = uiLangQ();
    return tr.filter(function (x) { return x.id === id; })[0] || (L && L !== 'ar' && L !== 'en' && tr.filter(function (x) { return x.lang.indexOf(L) === 0; })[0]) || tr.filter(function (x) { return x.lang.indexOf('en') === 0; })[0] || tr[0] || null;
  }
  function translitEntry() { return txIndex ? txIndex.filter(function (x) { return x.type === 'transliteration'; })[0] || null : null; }
  function txGroup(a, surah) { if ([78, 82, 94, 102].indexOf(surah) >= 0) return; for (var i = 0; i < a.length - 1; i++) if (a[i] && a[i].length > 40 && a[i] === a[i + 1]) a[i] = ''; }
  function txFor(id, surah) {
    var k = id + ':' + surah;
    if (TX[k] !== undefined) return TX[k];
    TX[k] = null;
    var own = txIndex && txIndex.filter(function (x) { return x.id === id && x.path; })[0];  
    (own && own.fixed && window.FawzFresh ? FawzFresh(own.path + pad(surah) + '.json', own.rev) : Promise.resolve(true)).then(function () { return fetch(own ? own.path + pad(surah) + '.json' + (own.rev ? '?v=' + encodeURIComponent(own.rev) : '') : '/quran/data/tx/' + encodeURIComponent(id) + '/' + pad(surah) + '.json'); }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { TX[k] = own ? (Array.isArray(j) ? j.map(function (row, i) { var t = String(Array.isArray(row) ? row[0] || '' : row || '').trim(); return (window.JawnaTr && JawnaTr.dropNum ? JawnaTr.dropNum(t, i + 1) : t).replace(/\s*\[\d{1,3}\]/g, ''); }) : []) : parseTx(j); if (own && TX[k].length) txGroup(TX[k], surah);     }, function () { TX[k] = false; setTimeout(function () { if (TX[k] === false) delete TX[k]; }, 8000);   })
      .then(function () { if (layout === 'tx' && current === surah) show(current, 0, true); if (surah === 73) renderPreview(); }).catch(function () {});
    return null;
  }
   
  function txLines(surah) {
    if (!txIndex) { loadTxIndex(); return {}; }
    var t = txEntry(), l = translitEntry(), out = { dir: t ? t.dir : 'ltr' };
    if (txOn) {
      if (!t) out.note = 'الترجمة غير متاحة بعد';
      else { var a = txFor(t.id, surah); if (a) out.tx = a; else if (a === false) out.note = 'تعذر تحميل الترجمة. تحقق من الاتصال.'; }
    }
    if (translit && l) { var b = txFor(l.id, surah); if (b) out.tl = b; }
    return out;
  }

   
  var SURAH_START = [], TOTAL = 6236;
  function gIndex(s, a) { return SURAH_START[s - 1] + a - 1; }
  function bsearch(arr, g) { var lo = 0, hi = arr.length - 1; while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (arr[mid] <= g) lo = mid; else hi = mid - 1; } return lo; }
  function fromG(g) { var i = bsearch(SURAH_START, g); return [i + 1, g - SURAH_START[i] + 1]; }
  function pageOfG(g) { return bsearch(PAGE, g) + 1; }
  function hizbLabel(g) { var q = bsearch(HIZB, g); return 'الحزب ' + toArabic(Math.floor(q / 4) + 1) + (q % 4 ? ' ' + ['', '¼', '½', '¾'][q % 4] : ''); }
  var BASMALA = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
   
  var BASMALA_IP = 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ';
  function bsmTxt() { return font === 'indopak' ? BASMALA_IP : BASMALA; }
  var STAR_PATH = 'M20 2 25.27 7.27 32.73 7.27 32.73 14.73 38 20 32.73 25.27 32.73 32.73 25.27 32.73 20 38 14.73 32.73 7.27 32.73 7.27 25.27 2 20 7.27 14.73 7.27 7.27 14.73 7.27Z';
  var END = '<svg viewBox="0 0 40 40" aria-hidden="true"><path class="st" d="' + STAR_PATH + '"/><circle class="ci" cx="20" cy="20" r="4.2"/></svg>';
  var FRAME = '<svg class="sf-box" viewBox="0 0 300 50" preserveAspectRatio="none" aria-hidden="true">' +
    '<path class="o" vector-effect="non-scaling-stroke" d="M18 1.5H282L298.5 25 282 48.5H18L1.5 25Z"/>' +
    '<path class="i" vector-effect="non-scaling-stroke" d="M21 5.5H279L292.5 25 279 44.5H21L7.5 25Z"/></svg>' +
    '<i class="sf-end sf-r">' + END + '</i><i class="sf-end sf-l">' + END + '</i>';
  function frame(s) {
    var f = el('div', 'sframe'); f.setAttribute('data-s', s);
    f.className = 'sframe sf7';  
    var nm = 'سورة ' + data.surahs[s - 1].name, b7 = el('b', MQ.names === 2 ? 'glyph' : '', MQ.names === 2 ? surahGlyph(s) : nm); b7.setAttribute('aria-label', nm); f.appendChild(b7); mqNames();
    f.setAttribute('role', 'heading'); f.setAttribute('aria-level', '2'); f.setAttribute('aria-label', nm); f.lang = 'ar';  
    return f;
  }
   
   
   
  var MQ = { off: false, pages: {}, loading: {}, bad: {}, fonts: {}, ready: {}, fontBad: {}, names: 0 };
  var MQ_BASE = '/islam/mushaf/', MQ_K = 19;  
  var MQ_BSM = 'ﱁ ﱂ ﱃ ﱄ';  
  var CENTER_LINES = { 255: [2], 528: [9], 534: [6], 545: [6], 586: [1], 593: [2], 594: [5], 600: [10], 602: [5, 15], 603: [10, 15], 604: [4, 9, 14, 15] };
  function mqOn() { return layout === 'book' && !MQ.off; }
   
  var MQ_CACHE = 'jawna-mushaf-v1';
  function mqNet(url) {
    var ac = window.AbortController ? new AbortController() : null, t = ac ? setTimeout(function () { ac.abort(); }, 10000) : 0;
    return fetch(url, ac ? { signal: ac.signal } : {}).then(function (r) {
      clearTimeout(t);
      if (r.ok && window.caches) { var c = r.clone(); caches.open(MQ_CACHE).then(function (ch) { return ch.put(url, c); }).catch(function () {}); }
      return r;
    }, function (e) { clearTimeout(t); throw e; });
  }
  function mqGet(url) {
    if (!window.caches) return mqNet(url);
    return caches.open(MQ_CACHE).then(function (ch) { return ch.match(url); }).then(function (hit) { return hit || mqNet(url); }, function () { return mqNet(url); });
  }
   
  

  function mqKeepAll(from) {
    if (MQ.all || !window.caches) return; MQ.all = 1;
    try { if (localStorage.getItem('jawna.mushaf.all') === '1') return; } catch (e) {}
    if (navigator.connection && navigator.connection.saveData) return;
    from = Math.max(1, Math.min(604, Number(from) || 1));
    var order = [], next = 0, bad = 0, live = 0;
    for (var k = 0; k < 604; k++) order.push((from - 1 + k) % 604 + 1);
    var idle = window.requestIdleCallback ? function (f) { requestIdleCallback(f, { timeout: 3000 }); } : function (f) { setTimeout(f, 150); };
    function one() {
      if (next >= order.length) { if (!live && !bad) { try { localStorage.setItem('jawna.mushaf.all', '1'); } catch (e) {} } return; }
      var p = order[next++];
      if (MQ.pages[p]) { one(); return; }
      live++;
      mqLoad(p).then(null, function () { bad++; }).then(function () { live--; idle(one); });
    }
    var font = MQ.fonts[from] ? MQ.fonts[from].then(null, function () {}) : Promise.resolve();
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready.then(null, function () {}) : Promise.resolve();
    Promise.all([font, ready]).then(function () { setTimeout(function () { idle(function () { one(); one(); }); }, 3000); });
  }
  function mqLoad(p) {
    if (MQ.pages[p]) return Promise.resolve(MQ.pages[p]);
    if (!MQ.loading[p]) MQ.loading[p] = (p === 589 && window.FawzFresh ? FawzFresh(MQ_BASE + 'p589.json', '3') : Promise.resolve(true)).then(function (ok) { return mqGet(MQ_BASE + 'p' + pad(p) + '.json' + (p === 589 && ok ? '?v=3' : '')); }).catch(function (e) { if (p !== 589) throw e; return mqGet(MQ_BASE + 'p589.json'); })  .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { if (!j || !Array.isArray(j.l) || j.l.length !== 15) throw new Error('bad'); MQ.pages[p] = j; return j; })
      .catch(function (e) { MQ.loading[p] = null; MQ.bad[p] = true; throw e; });
    return MQ.loading[p];
  }
  function mqFontFace(name, file, disp) {  
    return fontFile(name, MQ_BASE + 'fonts/' + file, disp || 'block');
  }
   
  function fontFile(name, url, disp) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(function (b) { return new FontFace(name, b, { display: disp }).load(); }).then(function (ff) { document.fonts.add(ff); return ff; });
  }
   
  function mqFont(p) {
    if (!MQ.fonts[p]) {
      if (!window.FontFace || !document.fonts) { MQ.fontBad[p] = true; return Promise.reject(); }
      MQ.fonts[p] = mqFontFace('qcf' + p, 'p' + p + '.woff2').then(function () { MQ.ready[p] = true; }, function (e) { MQ.fontBad[p] = true; throw e; });
    }
    return MQ.fonts[p];
  }
  function mqNames() {
    if (MQ.names || !(window.FawzOpen && FawzOpen.has('mushaf')) || !window.FontFace || !document.fonts) return;
    MQ.names = 1;
    mqFontFace('qcfnames', 'sura_names.woff2?v=0d8576e3f343a2a01f56cf12af27acad16e01ab023251d6fd368f5165843878b', 'swap').then(function () {
      MQ.names = 2;
      book.querySelectorAll('.mh-name').forEach(function (b) { b.textContent = surahGlyph(Number(b.parentNode.parentNode.getAttribute('data-s'))); b.classList.add('glyph'); });
      document.querySelectorAll('.sf7[data-s]>b').forEach(function (b) { b.textContent = surahGlyph(Number(b.parentNode.getAttribute('data-s'))); b.classList.add('glyph'); });  
    }, function () { MQ.names = 3; });
  }
   
  function surahGlyph(s) { return String.fromCharCode(parseInt('E' + pad(s), 16)) + String.fromCharCode(0xE000); }
   
  function mqWarm(center) {
    var secs = book.querySelectorAll('.mq'); if (!secs.length) return;
    var i0 = Math.max(0, center - 2), i1 = Math.min(secs.length - 1, center + 2);
    for (var i = i0; i <= i1; i++) mqUse(secs[i]);
  }
  function mqUse(sec) {
    if (sec._warm) return; sec._warm = true;
    if (tajweedOn || MQ.fontBad[Number(sec.getAttribute('data-page'))]) { sec.classList.add('ready'); mqFitLines(sec); return; }
    var p = Number(sec.getAttribute('data-page')), need = [mqFont(p)];
    if (sec.querySelector('.mb')) need.push(mqFont(1));
      if (performance.now() < 2500) (window.fawzHolds = window.fawzHolds || []).push(Promise.all(need));  
    Promise.all(need).then(function () { mqShowPage(sec, p); }, function () {
      if (!sec.parentNode) return;
       
      var fresh = mqPage(p, true); sec.parentNode.replaceChild(fresh, sec); fresh._warm = true; fresh.classList.add('ready');
       
      fresh.querySelectorAll('.ml').forEach(function (l) { if (l.scrollWidth > l.clientWidth + 1) l.style.fontSize = (l.clientWidth / l.scrollWidth * 0.98).toFixed(3) + 'em'; });
      showBookmark(); if (playing) highlight(); relayout();
    });
  }
  function mqShowPage(sec, p) {
    if (sec._pendingGlyph && MQ.ready[p] && !tajweedOn) {
      var fresh = mqPage(p, false); sec.textContent = ''; sec.className = fresh.className;
      while (fresh.firstChild) sec.appendChild(fresh.firstChild); sec._pendingGlyph = false;
    }
    if (!sec.classList.contains('mq-fb')) sec.querySelector('.mq-body').style.fontFamily = 'qcf' + p;
    sec.classList.add('ready'); mqFitLines(sec);
  }
  function mqFitLines(sec) {
    var secs = sec ? [sec] : book.querySelectorAll('.mq-fb');
    Array.prototype.forEach.call(secs, function (s) {
      if (!s.classList.contains('mq-fb')) return;
      s.querySelectorAll('.ml:not(.mh)').forEach(function (line) {
        line.style.fontSize = ''; var width = line.clientWidth;
        if (width > 0 && line.scrollWidth > width + 1) line.style.fontSize = (width / line.scrollWidth * 0.98).toFixed(3) + 'em';
      });
    });
  }
  var mqIO = null;
  function mqObserve() {
    if (mqIO) mqIO.disconnect();
    if (!window.IntersectionObserver) { book.querySelectorAll('.mq').forEach(mqUse); return; }
    mqIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) mqUse(e.target); }); }, { rootMargin: '150% 0px 150% 0px' });
    book.querySelectorAll('.mq').forEach(function (s) { mqIO.observe(s); });
  }
   
  function mqFit() {
    if (!book.querySelector('.mq')) return;
    body.classList.toggle('mq-paged', paged);  
    var fs, lh;
    if (paged) {
      var W = qColW(), H = pagesEl.clientHeight || 600, chrome = 58;
      book.querySelectorAll('.mq').forEach(function (sec) {
        var top = sec.querySelector('.mp-top'), no = sec.querySelector('.mp-no'), cs = getComputedStyle(sec), ts = top && getComputedStyle(top), ns = no && getComputedStyle(no);
        chrome = Math.max(chrome, (top ? top.offsetHeight + (parseFloat(ts.marginBottom) || 0) : 0) + (no ? no.offsetHeight + (parseFloat(ns.marginTop) || 0) : 0) + (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0) + 4);
      });
      var avail = Math.max(60, H - chrome);  
      fs = Math.min(W / MQ_K, avail / (15 * 1.62));
      lh = Math.min(avail / 15, fs * 2.5);
    } else {
      var w = Math.min(book.clientWidth || pagesEl.clientWidth || 320, 620) - 18;  
      fs = Math.min(w / MQ_K, 34); lh = fs * 2.35;
    }
    book.style.setProperty('--mqf', fs.toFixed(2) + 'px');
    book.style.setProperty('--mql', lh.toFixed(2) + 'px'); mqFitLines();
  }
  function juzLabel(j) { return window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en' ? 'Part ' + j : 'الجزء ' + toArabic(j); }
  var ROSETTE = (function () {
    var s = '<svg viewBox="-20 -20 40 40" aria-hidden="true"><circle class="r0" r="18.6"/><circle class="r1" r="15.6"/>';
    for (var i = 0; i < 8; i++) s += '<ellipse class="pt" rx="3.6" ry="7.4" cy="-7.6" transform="rotate(' + (i * 45 + 22.5) + ')"/>';
    for (var k = 0; k < 8; k++) s += '<circle class="dt" r="1.15" cy="-13.2" transform="rotate(' + (k * 45) + ')"/>';
    return s + '<circle class="c1" r="4.6"/><circle class="c2" r="1.9"/></svg>';
  })();
  var MH_BOX = '<svg class="mh-box" viewBox="0 0 400 48" preserveAspectRatio="none" aria-hidden="true">' +
    '<rect class="o" x="1" y="1" width="398" height="46" rx="3" vector-effect="non-scaling-stroke"/>' +
    '<rect class="i" x="5" y="5" width="390" height="38" rx="2" vector-effect="non-scaling-stroke"/></svg>';
  function mqHeader(s) {
    var line = el('div', 'ml mh'); line.setAttribute('data-s', s);
    var box = el('div', 'mh-frame'); box.innerHTML = MH_BOX + '<i class="mh-rose mh-r">' + ROSETTE + '</i><i class="mh-rose mh-l">' + ROSETTE + '</i>';
    var name = el('b', 'mh-name' + (MQ.names === 2 ? ' glyph' : ''), MQ.names === 2 ? surahGlyph(s) : 'سورة ' + data.surahs[s - 1].name);
    box.appendChild(name); line.appendChild(box);
    line.setAttribute('role', 'heading'); line.setAttribute('aria-level', '2'); line.setAttribute('aria-label', 'سورة ' + data.surahs[s - 1].name); line.lang = 'ar';  
    return line;
  }
  function mqColourWords(j) {
    var by = {}, result = [];
    j.l.forEach(function (slot, li) { if (!slot || !slot.w) return; result[li] = []; slot.w.forEach(function (w, wi) { if (w[3]) return; (by[w[1]] || (by[w[1]] = [])).push({ text: w[2], li: li, wi: wi }); }); });
    Object.keys(by).forEach(function (key) {
      var k = key.split(':'), tj = tajweed(+k[0]), words = by[key], text = words.map(function (w) { return w.text; }).join(' '), runs = tj && tj[+k[1] - 1] ? tcRuns(text, tj[+k[1] - 1]) : [[text]], offset = 0;
      words.forEach(function (word) {
        var at = 0, out = [];
        runs.forEach(function (run) { var end = at + run[0].length, lo = Math.max(at, offset), hi = Math.min(end, offset + word.text.length); if (hi > lo) out.push([text.slice(lo, hi), run[1]]); at = end; });
        result[word.li][word.wi] = out; offset += word.text.length + 1;
      });
    });
    return result;
  }
   
  function mqPage(p, fallback) {
    var pendingGlyph = !fallback && !tajweedOn && !MQ.ready[p];
    fallback = fallback || tajweedOn || pendingGlyph;
    var coloured = tajweedOn ? mqColourWords(MQ.pages[p]) : null;
    var j = MQ.pages[p], g0 = PAGE[p - 1], g1 = p < PAGE.length ? PAGE[p] - 1 : TOTAL, f0 = fromG(g0);
    var sec = el('section', 'mpage mq' + (p <= 2 ? ' special' : '') + (fallback ? ' mq-fb' : '')); sec.setAttribute('data-page', p); sec._pendingGlyph = pendingGlyph;
    var top = el('header', 'mp-top');
    top.appendChild(el('span', 'mt-s', data.surahs[f0[0] - 1].name));
    var q = bsearch(HIZB, g1), hz = '';
    for (var k = q; k >= 0 && HIZB[k] >= g0; k--) if (k % 4 === 0) hz = 'الحزب ' + toArabic(k / 4 + 1);
    top.appendChild(el('span', 'mt-h', hz));
    top.appendChild(el('span', 'mt-j', juzLabel(juzOf(f0[0], f0[1]))));
    sec.appendChild(top);
    var bd = el('div', 'mq-body mushaf'); bd.setAttribute('data-no-i18n', ''); bd.dir = 'rtl';
    var centred = CENTER_LINES[p] || [], wi = 0;
    j.l.forEach(function (slot, li) {
      if (!slot) { if (p > 2) bd.appendChild(el('div', 'ml')); return; }
      if (slot.h) { bd.appendChild(mqHeader(slot.h)); return; }
      if (slot.b) { var b = el('div', 'ml mb'), bg1 = !fallback && MQ.ready[1], bg = el('span', 'bsm', bg1 ? MQ_BSM : BASMALA); if (!fallback && !bg1) { bg.style.fontFamily = 'var(--qfont)'; (function (g) { mqFont(1).then(function () { g.textContent = MQ_BSM; g.style.fontFamily = ''; }, function () {}); })(bg); }   bg.setAttribute('role', 'img'); bg.setAttribute('aria-label', BASMALA); bg.lang = 'ar'; b.appendChild(bg); bd.appendChild(b); return; }  
      var line = el('div', 'ml' + (p <= 2 || centred.indexOf(li + 1) >= 0 ? ' mc' : ''));
      if (slot.n > MQ_K && !fallback) line.style.fontSize = (MQ_K / slot.n).toFixed(3) + 'em';
      var seg = null, segKey = null;
      slot.w.forEach(function (w, wordIndex) {
        if (w[1] !== segKey) {
          if (seg) line.appendChild(document.createTextNode(' '));
          seg = el('span', 'a'); seg.setAttribute('data-key', w[1]);
          if (bd.querySelector('[data-key="' + w[1] + '"]')) seg.classList.add('cont');  
          else { var wk = w[1].split(':'); qSr(seg, +wk[0], +wk[1]); }  
          segKey = w[1]; line.appendChild(seg);
        } else seg.appendChild(document.createTextNode(' '));
        if (w[3]) {
          var ownMark = !fallback && (digitsWest || mstyle !== 'star');  
          var e = el('button', 'qe' + (ownMark ? ' qe-w' : ''), fallback ? '﴿' + toArabic(w[1].split(':')[1]) + '﴾' : ownMark ? toArabic(w[1].split(':')[1]) : w[0]); e.type = 'button';  
          setPlayVerseLabel(e, w[1].split(':')[1]);
          seg.appendChild(e);
        } else {
          var sp = el('span', 'w' + (wi++ % 2 ? ' alt' : ''), fallback ? w[2] : w[0]); sp.setAttribute('data-u', w[2]); if (!hifz && !QSR_OFF) sp.setAttribute('aria-hidden', 'true');
          if (coloured && coloured[li] && coloured[li][wordIndex]) { sp.textContent = ''; coloured[li][wordIndex].forEach(function (run) { qtPut(sp, run[0], run[1]); }); }
          seg.appendChild(sp);
        }
      });
      bd.appendChild(line);
    });
    sec.appendChild(bd);
    var no = el('footer', 'mp-no'); no.appendChild(el('span', '', toArabic(p))); sec.appendChild(no);
    return sec;
  }
   
  var qrEpoch = 0, qrLastY = 0, qrExtending = false;
  

  var qkBox = null, qkMO = null, qkMap = null, qkAll = null, qkCur = null, qkCurS = 0;
  function qkFresh() {
    var c = container();
    if (!window.MutationObserver) { qkBox = null; qkAll = qkCur = null; return false; }
    if (qkBox !== c) { if (qkMO) qkMO.disconnect(); qkMO = qkMO || new MutationObserver(function () { qkAll = qkCur = null; }); qkMO.observe(c, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-key', 'class'] }); qkBox = c; qkAll = qkCur = null; }
    else if (qkMO.takeRecords().length) qkAll = qkCur = null;
    return true;
  }
  function qrKeyNodes() { if (!qkFresh()) return container().querySelectorAll('[data-key]'); if (!qkAll) { qkAll = qkBox.querySelectorAll('[data-key]'); qkMap = null; } return qkAll; }
  function qrKeyFirst(key) {  
    if (!qkFresh()) return container().querySelector('[data-key="' + key + '"]');
    var ns = qrKeyNodes();
    if (!qkMap) { qkMap = new Map(); for (var i = 0; i < ns.length; i++) { var k = ns[i].getAttribute('data-key'); if (!qkMap.has(k)) qkMap.set(k, ns[i]); } }
    return qkMap.get(key) || null;
  }
  function qrAnchor() {
    var ns = qrKeyNodes();
    if (!ns.length) return null; var lo = 0, hi = ns.length - 1;
    while (lo < hi) { var m = (lo + hi) >> 1; if (ns[m].getBoundingClientRect().bottom > 72) hi = m; else lo = m + 1; }
    return ns[lo];
  }
  

  var qrTopEl = null, qrTopH = 0, qrTouching = false, qrScrollT = 0, qrTopT = 0;
  function qrTopSet(h) {
    h = Math.max(0, h); if (Math.abs(h - qrTopH) < .01) return; qrTopH = h;
    if (!qrTopEl) { qrTopEl = document.createElement('div'); qrTopEl.id = 'qr-top'; qrTopEl.setAttribute('aria-hidden', 'true'); list.parentNode.insertBefore(qrTopEl, list); }
    qrTopEl.style.height = h ? h + 'px' : '';
  }
  function qrShift(dy) {  
    quietUntil = Date.now() + 400;
    if (!paged && ((dy > 0 && qrTopH >= dy) || (dy < 0 && qrTopH > 0))) qrTopSet(qrTopH - dy);
    else window.scrollBy(0, dy);
  }
  function qrTopWant() {
    if (qrBlocked()) return 0;
    var box = container(), f = box.firstElementChild; if (!f || f.classList.contains('qr-end')) return 0;
    if (layout === 'book') return Number(f.getAttribute('data-page')) > 1 ? innerHeight * 24 : 0;
    var k = box.querySelector('[data-key]'); return k && k.getAttribute('data-key') !== '1:1' ? innerHeight * 24 : 0;
  }
  function qrTopFix(want) {  
    var a = qrAnchor(), t = a && a.getBoundingClientRect().top;
    qrTopSet(want);
    var dy = a ? a.getBoundingClientRect().top - t : 0; if (Math.abs(dy) > .5) { quietUntil = Date.now() + 400; window.scrollBy(0, dy); }
  }
  function qrTopIdle() {
    qrTopT = 0;
    if (!asOn && (qrTouching || performance.now() - qrScrollT < 250 || QJ.holdAnchor)) { qrTopT = setTimeout(qrTopIdle, 300); return; }
    var want = qrTopWant();
    if (want && !qrTopH && container().getBoundingClientRect().top > -innerHeight / 2) { qrExtend(true); return; }  
    if (want ? qrTopH < innerHeight * 12 || qrTopH > innerHeight * 40 : qrTopH > 0) qrTopFix(want);
  }
  function qrTopSoon() { qrScrollT = performance.now(); if (!qrTopT) qrTopT = setTimeout(qrTopIdle, 300); }
  function qrTopCheck() {  
    if (qrTopH > 0 && qrTopEl.getBoundingClientRect().bottom > -innerHeight / 2) qrTopFix(0);
  }
  ['touchstart', 'touchend', 'touchcancel'].forEach(function (t) { document.addEventListener(t, function (e) { qrTouching = e.touches.length > 0; if (!qrTouching) qrTopSoon(); }, { passive: true }); });
  function qrKeep(fn) {
    var a = qrAnchor(), top = a && a.getBoundingClientRect().top, key = a && a.getAttribute('data-key');
    var index = key ? Array.prototype.indexOf.call(container().querySelectorAll('[data-key="' + key + '"]'), a) : 0;
    fn();
    if (a && !a.isConnected && key) { var matches = container().querySelectorAll('[data-key="' + key + '"]'); a = matches[Math.min(index, matches.length - 1)]; }
    if (a && a.isConnected) { var dy = a.getBoundingClientRect().top - top; if (Math.abs(dy) > .5) qrShift(dy); }
  }
  function qrTextPage(p, split) {
    var g0 = PAGE[p - 1], g1 = p < PAGE.length ? PAGE[p] - 1 : TOTAL, f0 = fromG(g0);
    var sec = el('section', 'mpage' + (p <= 2 ? ' special' : '')); sec.setAttribute('data-page', p);
    var top = el('header', 'mp-top'); top.appendChild(el('span', '', 'سورة ' + data.surahs[f0[0] - 1].name));
    top.appendChild(el('span', '', 'الجزء ' + toArabic(juzOf(f0[0], f0[1])) + ' · ' + hizbLabel(g0))); sec.appendChild(top);
    var bd = el('div', 'mp-body');
    for (var g = g0; g <= g1; g++) {
      var sa = fromG(g), ss = sa[0], a = sa[1];
      if (a === 1) { bd.appendChild(frame(ss)); if (ss !== 1 && ss !== 9) bd.appendChild(el('span', 'mp-bsm', bsmTxt()));   }
      var span = el('span', 'a'); span.setAttribute('data-key', ss + ':' + a);
      verseText(span, runsFor(ss, a, tajweedOn ? tajweed(ss) : null), split); qSr(span, ss, a);
      span.appendChild(document.createTextNode(' ')); span.appendChild(mark(ss, a)); bd.appendChild(span); bd.appendChild(document.createTextNode(' '));
    }
    sec.appendChild(bd); var no = el('footer', 'mp-no'); no.appendChild(el('span', '', toArabic(p))); sec.appendChild(no); return sec;
  }
  function qrPage(p) {
    var epoch = qrEpoch, split = hifz && level === 'first';
    var sec = mqOn() && MQ.pages[p] && (MQ.ready[p] || MQ.fontBad[p]) ? mqPage(p, !!MQ.fontBad[p]) : qrTextPage(p, split);
    if (sec.classList.contains('mq')) { sec._warm = true; if (!MQ.fontBad[p]) mqShowPage(sec, p); else sec.classList.add('ready'); }
    else if (mqOn() && navigator.onLine !== false) {
       
      var mqp = Promise.all([mqLoad(p), mqFont(p).catch(function () {})]);
      if (performance.now() < 2500) (window.fawzHolds = window.fawzHolds || []).push(mqp);  
      mqp.then(function () {
        if (epoch !== qrEpoch || paged || layout !== 'book' || !sec.isConnected || !mqOn()) return;
        qrKeep(function () { var fresh = mqPage(p, !!MQ.fontBad[p]); fresh._warm = true; if (MQ.fontBad[p]) fresh.classList.add('ready'); else mqShowPage(fresh, p); sec.parentNode.replaceChild(fresh, sec); mqFit(); showBookmark(); if (playing) highlight(); });
      }, function () {});
    }
    return sec;
  }
  function qrBook(surah, ayah) {
    qrEpoch++; qrLastY = window.scrollY;
    if (mqIO) mqIO.disconnect();
    var center = pageOfG(gIndex(surah, Math.max(1, ayah || 1))), lo = Math.max(1, center - 1), hi = Math.min(PAGE.length, center + 2);
    mqNames();
    for (var p = lo; p <= hi; p++) book.appendChild(qrPage(p));
    mqFit();
  }
   
  var BSM_OK = false, BSM_TRY = false;
  function bsmUp(n) { n.textContent = '\uFDFD'; n.classList.add('bsm-g'); }
  function bsm(tag, cls) {
    var n = el(tag, cls ? cls + ' bsmx' : 'bsmx', bsmTxt()); n.setAttribute('role', 'img'); n.setAttribute('aria-label', bsmTxt()); n.lang = 'ar';  
    if (BSM_OK && cls !== 'qr-basmala') bsmUp(n);  
    else if (!BSM_TRY && document.fonts && document.fonts.load) {
      BSM_TRY = true;
      document.fonts.load('28px "Fawz Bsml"', '\uFDFD').then(function (l) {
        if (!l || !l.length || !document.fonts.check('28px "Fawz Bsml"', '\uFDFD')) return;
        BSM_OK = true; Array.prototype.forEach.call(document.querySelectorAll('.bsmx:not(.bsm-g):not(.qr-basmala)'), bsmUp);
      }, function () {});
    }
    return n;
  }
   
  var QR_CHUNK = 12;
  function qrAppend(s, from, to, box, prepend) {
    if (!qjIncremental()) { box.appendChild(qrSurah(s, from, to)); showBookmark(); if (listening) buildSeq(); return; }
    if (QJ.append) return;
     
    if (prepend) from = Math.max(from, to - 3); else to = Math.min(to, from + 3);
    var pending = QJ.append = { frag: document.createDocumentFragment(), prepend: !!prepend, epoch: qrEpoch, rules: {}, next: from, to: Math.min(qCount(s), to) };
    function build() {
      if (QJ.append !== pending) return;
      if (pending.epoch !== qrEpoch) { QJ.append = null; return; }
      var t = performance.now();
       
      var liveRules = QT.rules; QT.rules = {};
      try {
        do { pending.frag.appendChild(qrSurah(s, pending.next, pending.next)); pending.next++; } while (pending.next <= pending.to && performance.now() - t < 3);
        Object.keys(QT.rules).forEach(function (rule) { pending.rules[rule] = (pending.rules[rule] || []).concat(QT.rules[rule]); });
      } finally { QT.rules = liveRules; }
      if (pending.next <= pending.to) setTimeout(build, 0);
      else { qGlue(pending.frag); pending.ready = true; qjSoon(); }
    }
    setTimeout(build, 0);
  }
  var qrAheadT = 0;
  function qrAhead() { if (qrAheadT || !qjActive() || hifz) return; qrAheadT = setTimeout(function () { qrAheadT = 0; qrExtend(true); if (!QJ.append) qrIdleFill(); }, 0); }
  

  var qrIdleT = 0;
  function qrIdleFill() {
    if (qrIdleT || !qjIncremental() || hifz) return;
    var ric = window.requestIdleCallback || function (f) { return setTimeout(f, 300); };
    qrIdleT = ric(function () {
      qrIdleT = 0;
      if (!qjIncremental() || hifz || QJ.append) return;
      if (Date.now() - (QJ.scrollAt || 0) < 700 || QJ.work || (QJ.jobs && QJ.jobs.length)) { setTimeout(qrIdleFill, 400); return; }
      if (window.fzHs2 && !qrIdleFill.hs) { qrIdleFill.hs = 1; window.fzHs2(qrIdleFill); return; }
      qrExtend('idle');
    }, { timeout: 2000 });
  }
  function qrSurah(surah, from, to) {
    var s = data.surahs[surah - 1], asText = layout === 'text' && view === 'flow', tj = tajweedOn ? tajweed(surah) : null;
    var tx = layout === 'tx' ? txLines(surah) : null, frag = document.createDocumentFragment();
    from = Math.max(1, from || 1); to = Math.min(qCount(surah), to || qCount(surah));
    if (from === 1) {
    var head = el(asText ? 'div' : 'li', 'qr-heading'); head.setAttribute('data-qr-surah', surah); head.appendChild(frame(surah));
    if (surah !== 1 && surah !== 9) head.appendChild(bsm('p', 'qr-basmala')); frag.appendChild(head);
    if (tx && tx.note) frag.appendChild(el('li', 'tx-note', tx.note));
    }
    for (var i = from - 1; i < to; i++) {
      var a = i + 1, n = el(asText ? 'span' : 'li', asText ? 'a' : 'ayah'), verse = asText ? n : el('p', 'verse'); n.setAttribute('data-key', surah + ':' + a);
      verseText(verse, runsFor(surah, a, tj), hifz && level === 'first');
      if (surah === 1 && a === 1 && font !== 'hafs13' && !hifz && !tx) { verse.textContent = ''; verse.classList.add('qr-fbsm'); verse.appendChild(bsm('span', '')); }  
      qSr(verse, surah, a);
      verse.appendChild(document.createTextNode(' ')); verse.appendChild(mark(surah, a));
      if (!asText) { n.id = surah + ':' + a; n.appendChild(verse); }
      if (tx) { if (tx.tl && tx.tl[i]) { var tl = el('p', 'tl', tx.tl[i]); tl.dir = 'ltr'; n.appendChild(tl); } if (tx.tx && tx.tx[i]) { var tr = el('p', 'txl', tx.tx[i]); tr.dir = tx.dir; n.appendChild(tr); } }
      frag.appendChild(n); if (asText) frag.appendChild(document.createTextNode(' '));
    }
    return frag;
  }
   
  var qEndMode = read('surahEnd'), juzMode = qEndMode === 'juz', surahStop = qEndMode !== 'flow' && !juzMode;  
  function isJuzStart(s, a) { var j = juzOf(s, a); return j > 1 && JUZ[j - 1][0] === s && JUZ[j - 1][1] === a; }
  function juzClampEnd(s, a0, a1) { if (!juzMode) return a1; var j = juzOf(s, a0); if (j < 30) { var n = JUZ[j]; if (n[0] === s && n[1] > a0 && n[1] <= a1) return n[1] - 1; } return a1; }
  function juzClampStart(s, a0, a1) { if (!juzMode) return a0; var j = juzOf(s, a1), st = JUZ[j - 1]; if (st[0] === s && st[1] > a0) return st[1]; return a0; }
  function qrJuzCard(box, J, after) {
    var edge = after ? box.lastElementChild : box.firstElementChild; if (edge && edge.classList.contains('qr-end')) return;
    var E = !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en');
    var tag = box.tagName === 'OL' || box.tagName === 'UL' ? 'li' : 'div', c = el(tag, 'qr-end' + (after ? '' : ' qr-end-top'));
    function btn(k, next) { var b = el('button', 'qr-next' + (next ? '' : ' qr-prev')); b.type = 'button'; b.appendChild(el('small', '', next ? (E ? 'Next part' : 'الجزء التالي') : (E ? 'Previous part' : 'الجزء السابق'))); b.appendChild(el('b', '', juzLabel(k)));
      b.addEventListener('click', function (e) { e.stopPropagation(); haptic(); var st = JUZ[k - 1]; history.replaceState(null, '', '#' + st[0] + ':' + st[1]); show(st[0], st[1]); }); return b; }
    if (after) { c.appendChild(el('p', 'qr-end-done', (E ? 'End of ' : 'نهاية ') + juzLabel(J))); var row = el('div', 'qr-end-row'); if (J < 30) row.appendChild(btn(J + 1, true)); if (J > 1) row.appendChild(btn(J - 1, false)); c.appendChild(row); box.appendChild(c); fzSoon(); }
    else if (J > 1) { c.appendChild(btn(J - 1, false)); qrKeep(function () { box.insertBefore(c, box.firstChild); }); fzSoon(); }
  }
  function qrEndCard(box, s, after) {
    if (s < 1 || s > (after ? 115 : 114)) return;  
    var edge = after ? box.lastElementChild : box.firstElementChild; if (edge && edge.classList.contains('qr-end')) return;
    var tag = box.tagName === 'OL' || box.tagName === 'UL' ? 'li' : 'div', c = el(tag, 'qr-end' + (after ? '' : ' qr-end-top'));
    var bt = el('button', 'qr-next'); bt.type = 'button';
    bt.appendChild(el('small', '', after ? 'السورة التالية' : 'السورة السابقة')); if (s <= 114) bt.appendChild(el('b', '', 'سورة ' + data.surahs[s - 1].name));  
    bt.addEventListener('click', function (e) { e.stopPropagation(); haptic(); if (after) go(s); else { history.replaceState(null, '', '#' + s + ':' + qCount(s)); show(s, qCount(s)); } });
    if (after) {  
      c.appendChild(el('p', 'qr-end-done', 'صدق الله العظيم'));
      var row = el('div', 'qr-end-row'), p = s - 2;
      if (s <= 114) row.appendChild(bt);
      else { var fb = el('button', 'qr-next'); fb.type = 'button'; var E8 = !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); if (E8) fb.setAttribute('data-no-i18n', ''); fb.appendChild(el('small', '', E8 ? 'Start again' : 'ابدأ من جديد')); fb.appendChild(el('b', '', E8 ? 'Al-Fatihah' : 'سورة ' + data.surahs[0].name)); fb.addEventListener('click', function (e) { e.stopPropagation(); haptic(); go(1); }); row.appendChild(fb); }  
      if (p >= 1) { var pb = el('button', 'qr-next qr-prev'); pb.type = 'button'; pb.appendChild(el('small', '', 'السورة السابقة')); pb.appendChild(el('b', '', 'سورة ' + data.surahs[p - 1].name));
        pb.addEventListener('click', function (e) { e.stopPropagation(); haptic(); go(p); }); row.appendChild(pb); }
      c.appendChild(row); box.appendChild(c); fzSoon();   }
    else { c.appendChild(bt); if (readerRequest && readerRequest.ayah <= 0 && readerRequest.surah === s + 1 && !readerManualScroll && window.scrollY < 60) { box.insertBefore(c, box.firstChild); window.scrollTo(0, 0); }   else qrKeep(function () { box.insertBefore(c, box.firstChild); }); fzSoon();   }
  }
   
  if (qFontEnglish) (function () {
    var se = document.querySelector('[data-surah-end="flow"]'), g = se && se.parentNode, lb = g && g.parentNode.querySelector('.ig-label');
    if (se) se.textContent = 'Continue'; var sj = document.querySelector('[data-surah-end="juz"]'); if (sj) sj.textContent = 'By juz';   if (g) g.setAttribute('aria-label', 'End of surah'); if (lb) lb.textContent = 'End of surah';
    ['tools-go', 'qtb-box'].forEach(function (id) { var n = $(id); if (!n) return; n.setAttribute('aria-label', 'Memorization tools'); if (n.hasAttribute('title')) n.setAttribute('title', 'Memorization tools'); });
  })();
  document.querySelectorAll('[data-surah-end]').forEach(function (b) {
    function qMode() { return juzMode ? 'juz' : surahStop ? 'stop' : 'flow'; }  
    b.setAttribute('aria-checked', String(b.getAttribute('data-surah-end') === qMode()));
    b.addEventListener('click', function () { var m = b.getAttribute('data-surah-end'); if (m === qMode()) return; juzMode = m === 'juz'; surahStop = m === 'stop'; store('surahEnd', m); haptic();
      document.querySelectorAll('[data-surah-end]').forEach(function (x) { x.setAttribute('aria-checked', String(x.getAttribute('data-surah-end') === qMode())); });
      if (data && !paged) show(current, visibleAyah()); });
  });
   
  var fzT = null;
  function fzSoon() { clearTimeout(fzT); fzT = setTimeout(function () { if (!paged) fzFit(); }, 80); }
  

  var fzS = 0;
  function fzOff() { root.classList.remove('fz-fit'); root.style.removeProperty('--fzq'); root.style.removeProperty('--fzlh'); if (fzBx) { fzBx.style.removeProperty('--fzq'); fzBx.style.removeProperty('--fzlh'); fzBx = null; }   fzS = 0; document.querySelectorAll('.fzs').forEach(function (n) { n.classList.remove('fzs'); }); }
  

  var QJ = { gen: 0, units: null, k: [], m: [], raf: 0, kw: {}, w: 0, perf: { runs: 0, ms: 0, lines: 0 } };
  var QJ_ON = 0.42, QJ_T = 0.2, QJ_MAX = 2.5;    
  var QJ_NOK = {};  
  var QJ_RJ = 'آأؤإاةدذرزوٱٲٳٵٶٷڈډڊڋڌڍڎڏڐڑڒړڔڕږڗژڙۀۃۄۅۆۇۈۉۊۋۍۏےۓەۮۯ';
  function qjMk(c) { return (c >= 0x610 && c <= 0x61A) || (c >= 0x64B && c <= 0x65F) || c === 0x670 || (c >= 0x6D6 && c <= 0x6DC) || (c >= 0x6DF && c <= 0x6E4) || c === 0x6E7 || c === 0x6E8 || (c >= 0x6EA && c <= 0x6ED) || (c >= 0x8D3 && c <= 0x8FF); }
  function qjCl(c) {  
    if (c === 0x640) return 3;
    if (QJ_RJ.indexOf(String.fromCharCode(c)) >= 0) return 1;
    return (c >= 0x620 && c <= 0x64A && c !== 0x621) || (c >= 0x66E && c <= 0x6D3 && c !== 0x670 && c !== 0x674) || (c >= 0x6FA && c <= 0x6FC) || c === 0x6FF ? 2 : 0;
  }
  var QJ_LAM = { 0x644: 1, 0x6B5: 1, 0x6B6: 1, 0x6B7: 1, 0x6B8: 1 }, QJ_ALF = { 0x622: 1, 0x623: 1, 0x625: 1, 0x627: 1, 0x671: 1, 0x672: 1, 0x673: 1, 0x675: 1 };
   
  function qjPoint(s) {
    var cl = [], i;
    for (i = 0; i < s.length; i++) { var c = s.charCodeAt(i); if (qjMk(c) && cl.length) { cl[cl.length - 1].e = i + 1; continue; } cl.push({ c: c, k: qjCl(c), s: i, e: i + 1 }); }
    var lastL = -1; for (i = 0; i < cl.length; i++) if (cl[i].k) lastL = i;
    for (i = 0; i + 2 < cl.length; i++) if (QJ_LAM[cl[i].c] && QJ_LAM[cl[i + 1].c] && cl[i + 2].c === 0x647) return null;  
    var best = null;
    for (i = 0; i + 1 < cl.length; i++) {
      var A = cl[i], B = cl[i + 1], p = 0;
      if (A.k !== 2) continue;
      if (B.k === 3) { if (B.e - B.s > 1 && i + 2 < cl.length && cl[i + 2].k) p = 5; else continue; }  
      else if (!B.k) continue;
      else if (QJ_LAM[A.c] && QJ_ALF[B.c]) continue;
      else if (A.c >= 0x633 && A.c <= 0x636) p = 5;
      else if (i + 1 === lastL) {
        var b = B.c;
        p = (b === 0x629 || b === 0x647 || b === 0x62F || b === 0x630 || b === 0x6C1 || b === 0x6D5 || b === 0x6C0) ? 4
          : (QJ_ALF[b] || b === 0x637 || b === 0x638 || b === 0x644 || b === 0x643 || b === 0x6A9 || b === 0x6AF) ? 3
          : (b === 0x64A || b === 0x649 || b === 0x626 || b === 0x6CC || b === 0x6D2) ? 1 : 2;
      } else if (B.k === 2 && !QJ_LAM[A.c]) p = 0;  
      else continue;
      if (!best || p >= best.p) best = { i: A.e, p: p };
    }
    var nL = 0; for (i = 0; i < cl.length; i++) if (cl[i].k === 1 || cl[i].k === 2) nL++;
    if (best && nL < 3 && best.p < 5) best.p = 0;  
    return best;
  }
  var qjT = null;
  function qjActive() { return   !!data && !paged && (layout === 'text' || (layout === 'tx' && arabicOn)); }
  function qjIncremental() { return qjActive() && !hifz && !msRw(); }
  function qjSoon() { if (!qjIncremental()) { clearTimeout(qjT); qjT = setTimeout(function () { QJ.units = null; qjGo(); }, 60); return; } QJ.dirty = true; qjGo(); }
  function qjGo() {
    if (QJ.raf) return;
    if (!qjIncremental()) { QJ.raf = requestAnimationFrame(qjRun); return; }
     
     
    var near = !QJ.initialDone || QJ.hold || !QJ.append || QJ.lead < 3;
    QJ.raf = !near && window.requestIdleCallback ? requestIdleCallback(qjRun, { timeout: 40 }) : setTimeout(qjRun, 0);
  }
  function qjClear() {
    var hadLines = QJ.segments && QJ.segments.length; if (hadLines && QJ.reading && !QJ.holdAnchor) QJ.holdAnchor = Object.assign({}, QJ.reading); if (QJ.measureBox) { QJ.measureBox.remove(); QJ.measureBox = null; }
    QJ.perf.clears = (QJ.perf.clears || 0) + 1;
    QJ.gen++; QJ.units = null; QJ.kw = {}; QJ.off = 0; QJ.prepared = new WeakSet(); QJ.initialDone = false; QJ.append = null; QJ.work = null; QJ.jobs = null; QJ.segments = []; QJ.dirty = true; QJ.hold = !!hadLines;
    QJ.k.forEach(function (t) { if (t._qo != null) { t.data = t._qo; t._qo = null; } var q = t.parentNode; if (q && q._qu) { q.removeAttribute('data-u'); q._qu = 0; } }); QJ.k = [];
    QJ.m.forEach(function (n) { n.style.marginLeft = ''; }); QJ.m = [];
    if (QCUT) flow.querySelectorAll('.qcut').forEach(function (n) { n.remove(); });
  }
  

  var QCUT = /AppleWebKit/.test(navigator.userAgent) && !/Chrome\//.test(navigator.userAgent);
  function qjCut(plan) {
    if (!QCUT || layout !== 'text' || view !== 'flow') return;
    plan.forEach(function (l) {
      var it = l.last ? null : l[l.length - 1], o = it && (it.origin || it), a = o && o.e.closest('.a'); if (!a || a.classList.contains('qr-fbsm')) return;
      var ms = a.querySelectorAll('.mark'), m = ms[ms.length - 1]; if (!m || !(o.e === m || o.e.contains(m))) return;
      var sp = a.nextSibling; if (sp && sp.nodeType === 3 && !sp.data.trim()) a = sp; else sp = null;
      var nx = a.nextSibling; if (nx && nx.nodeType === 1 && nx.classList.contains('qcut')) return;
      var c = document.createElement('i'); c.className = 'qcut'; c.setAttribute('aria-hidden', 'true');
      if (!QJ.prepared) QJ.prepared = new WeakSet(); QJ.prepared.add(c); a.parentNode.insertBefore(c, nx);
    });
  }
  function qjCollect(scope) {
    var us = [], seg = 0;
    function add(host, scope) { var ns = scope.querySelectorAll('.qw,.w,.mark'); for (var j = 0; j < ns.length; j++) { var n = ns[j]; if (n.parentNode.closest('.w')) continue; us.push({ n: n, s: seg, h: host }); } }
    if (layout === 'text' && view === 'flow') { var kids = (scope || flow).children; for (var i = 0; i < kids.length; i++) { var k = kids[i]; if (k.classList.contains('qcut')) continue; if (!k.classList.contains('a') || k.classList.contains('qr-fbsm')) { seg++; continue; } add(flow, k); } }
    else (scope || list).querySelectorAll('.verse').forEach(function (v) { seg++; if (!v.classList.contains('qr-fbsm')) add(v, v); });
    return us;
  }
  function qjKw(h, em) {  
    var cs = getComputedStyle(h), key = cs.fontFamily + '|' + em;
    if (QJ.kw[key] != null) return QJ.kw[key];
    var p = document.createElement('span'); p.textContent = 'ب' + 'ـ'.repeat(20) + 'ب'; p.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:0;top:0;direction:rtl'; p.style.fontFamily = cs.fontFamily; p.style.fontSize = em + 'px'; p.style.fontFeatureSettings = cs.fontFeatureSettings; p.style.fontWeight = cs.fontWeight;
    var q = p.cloneNode(true); q.textContent = 'بب'; document.body.appendChild(p); document.body.appendChild(q);  
    var w = (p.getBoundingClientRect().width - q.getBoundingClientRect().width) / 20; p.remove(); q.remove();
    return (QJ.kw[key] = w > em * 0.05 && w < em ? w : 0);
  }
  

  function qjItems(scope) {
    var segs = [], cur = null, last = -1, us = qjCollect(scope);
    for (var i = 0; i < us.length; i++) {
      var u = us[i], n = u.n, g = n.parentNode && n.parentNode.classList && n.parentNode.classList.contains('qwe') ? n.parentNode : null;
      if (u.s !== last) { cur = []; cur.h = u.h; segs.push(cur); last = u.s; }
      var p = cur[cur.length - 1];
      if (g) { if (p && p.e === g) p.ns.push(n); else cur.push({ e: g, m: g, ns: [n] }); continue; }
      if (n.classList.contains('mark') && p) { p.ns.push(n); p.m = n; p.bm = 1; continue; }  
      cur.push({ e: n, m: n, ns: [n] });
    }
    return segs.filter(function (s) { return s.length; });
  }
  function qjKset(it) { var t = it.k.t, o = t._qo; t.data = it.kc > 0 ? o.slice(0, it.k.i) + 'ـ'.repeat(it.kc) + o.slice(it.k.i) : o; }
  function qjMeasure(it) {
    if (it.e.classList.contains('qwe') || it.ns.length < 2) { var r = it.e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top }; }
    var L = 1e9, R = -1e9, T = 1e9; it.ns.forEach(function (n) { var q = n.getBoundingClientRect(); L = Math.min(L, q.left); R = Math.max(R, q.right); T = Math.min(T, q.top); });
    return { l: L, r: R, t: T };
  }
  function qjLegacyRun() {
    QJ.raf = 0;
    var on = qjActive() && !QJ.off;
    if (!on) { body.classList.remove('qj-on'); return; }
    var box = container(); if (!box || box.hidden || !box.offsetWidth) { qjRetry(); return; }  
    body.classList.add('qj-on');
    if (box.offsetWidth !== QJ.w) { if (QJ.w) qjClear(); QJ.w = box.offsetWidth; }
    if (QJ.units) return;  
    var t0 = performance.now(), gen = QJ.gen;
    var segs = QJ.units = qjItems(); if (!segs.length) return;
    var kOk = !QJ_NOK[msShown()] && !QJ_NOK[font];
    var kOn = qFill ? 0.12 : QJ_ON, kT = qFill ? 0.25 : QJ_T, kMax = qFill ? 3.5 : QJ_MAX, pad = QJ.pad || 1;
     
    var hs = [], gapsEm = [];
    segs.forEach(function (sg) {
      var h = sg.h;
      if (hs.indexOf(h) < 0) { hs.push(h); var cs = getComputedStyle(h), br = h.getBoundingClientRect(); h._qjL = br.left + parseFloat(cs.paddingLeft) + (parseFloat(cs.borderLeftWidth) || 0); h._qjA = br.right - parseFloat(cs.paddingRight) - (parseFloat(cs.borderRightWidth) || 0) - h._qjL; h._qjE = parseFloat(cs.fontSize) || 36; h._qjK = kOk ? qjKw(h, h._qjE) : 0; }
      var pv = null;
      sg.forEach(function (it) {
        var r = qjMeasure(it); it.w = r.r - r.l; it.t = r.t; it.bl = 0;
        if (it.bm) { it.bl = parseFloat(getComputedStyle(it.m).marginLeft) || 0; it.w += it.bl; }
        if (pv && Math.abs(r.t - pv.t) < 2 && pv.l > r.r) gapsEm.push((pv.l - r.r - it.bl) / h._qjE);
        pv = { l: r.l, t: r.t };
        it.k = null;
        if (h._qjK) it.ns.forEach(function (n) { var t = n.firstChild; if (it.k || !n.classList.contains('qw') || !t || t.nodeType !== 3 || (t.nextSibling && !(t.nextSibling.classList && t.nextSibling.classList.contains('wqm')))) return; var pt = qjPoint(t.data); if (pt) it.k = { t: t, i: pt.i, p: pt.p }; });
      });
    });
    gapsEm.sort(function (a, b) { return a - b; });
    var sEm = gapsEm.length ? gapsEm[gapsEm.length >> 1] : 0.25;
     
    var plan = [];
    segs.forEach(function (sg) {
      var h = sg.h, em = h._qjE, A = h._qjA - pad, s = sEm * em, kw = h._qjK, n = sg.length;
      var cap = kw ? Math.max(2, Math.round(em * kMax / kw)) * kw : 0;
      var W = [0], C = [0], P = [0];
      for (var i = 0; i < n; i++) { var it = sg[i], c = it.k ? (it.k.p >= 2 ? cap : Math.min(cap, Math.max(1, Math.round(em * 0.6 / kw)) * kw)) : 0; W.push(W[i] + it.w); C.push(C[i] + c); P.push(P[i] + (c ? 1 : 0)); }
      var best = [0], from = [0];
      for (var j = 1; j <= n; j++) {
        best[j] = Infinity; from[j] = j - 1;
        for (i = j - 1; i >= 0; i--) {
          var g = j - i - 1, w = W[j] - W[i] + s * g;
          if (w > A && g > 0) break;
          var cost;
          if (j === n) cost = w > A ? 1e6 : 0;  
          else if (w > A) cost = 1e6;  
          else {
            var S = A - w, k = 0, kc = C[j] - C[i];
            if (kc && S / Math.max(g, 0.01) > em * kOn) k = Math.min(kc, Math.max(0, S - em * kT * g));
            var r = S - k, x = (g ? r / g : r * 2) / em, kp = k / em / Math.max(1, P[j] - P[i]);
            cost = 100 * x * x * x + 3 * kp * kp + 1;
          }
          if (best[i] + cost < best[j]) { best[j] = best[i] + cost; from[j] = i; }
        }
      }
      var ls = []; for (j = n; j > 0; j = from[j]) ls.unshift([from[j], j]);
      ls.forEach(function (b, z) { var l = sg.slice(b[0], b[1]); l.h = h; l.last = z === ls.length - 1; l.A = A; l.s = s; l.cap = cap; plan.push(l); });
    });
     
    plan.forEach(function (l) {
      l.ks = [];
      if (l.last) return;
      var h = l.h, em = h._qjE, kw = h._qjK, g = l.length - 1, w = l.s * g;
      l.forEach(function (it) { w += it.w; });
      var S = l.A - w; l.S = S;
      if (!kw || S <= 0 || S / Math.max(g, 0.01) <= em * kOn) return;
      var K = Math.floor(Math.max(0, S - em * kT * g) / kw); if (K < 1) return;
      var cand = []; l.forEach(function (it, z) { if (it.k) cand.push({ it: it, p: it.k.p, c: 0, o: (z * 0.618) % 1, cap: it.k.p >= 2 ? Math.round(l.cap / kw) : Math.max(1, Math.round(em * 0.6 / kw)) }); });
      if (!cand.length) return;
      cand.sort(function (a, b) { return b.p - a.p || a.o - b.o; });
      [2, 0].forEach(function (pmin) { for (var round = 0; round < 99 && K > 0; round++) { var any = 0; for (var c = 0; c < cand.length && K > 0; c++) if (cand[c].p >= pmin && cand[c].c < cand[c].cap) { if (!cand[c].c) K -= 0.5; cand[c].c++; K--; any = 1; } if (!any) break; } });  
      cand.forEach(function (c) { if (!c.c) return; var t = c.it.k.t, q = t.parentNode; t._qo = t.data; if (q && !q.hasAttribute('data-u')) { q.setAttribute('data-u', t.data); q._qu = 1; } c.it.kc = c.c; c.it.kcap = c.cap; qjKset(c.it); QJ.k.push(t); l.ks.push(c.it); });
    });
    

    function lw(l) { var w = l.s * (l.length - 1); l.ks.forEach(function (it) { var r = qjMeasure(it); it.w = r.r - r.l + it.bl; }); l.forEach(function (it) { w += it.w; }); return w; }
    var kl = plan.filter(function (l) { return l.ks.length; });
    for (var round = 0; round < 4 && kl.length; round++) {
      var ch = [];
      kl.forEach(function (l) {
        var w = lw(l), kw = l.h._qjK, g = l.length - 1; l.S = l.A - w;
        if (round === 3) return;
        if (w > l.A) { var over = Math.ceil((w - l.A) / kw) + (round > 1 ? 1 : 0); while (over > 0) { var big = null; l.ks.forEach(function (it) { if (it.kc && (!big || it.kc > big.kc)) big = it; }); if (!big) break; big.kc--; over--; } ch.push(l); return; }
        var add = Math.floor((l.S - l.h._qjE * kT * g) / kw - 0.3); if (round > 1 || add < 1) return;
        while (add > 0) { var sm = null; l.ks.forEach(function (it) { if (it.kc < it.kcap && (!sm || it.kc < sm.kc)) sm = it; }); if (!sm) break; sm.kc++; add--; } ch.push(l);
      });
      if (!ch.length) break;
      ch.forEach(function (l) { l.ks.forEach(qjKset); });
      kl = ch;
    }
    kl.forEach(function (l) { if (round >= 3 || l.S == null) l.S = l.A - lw(l); });
     
    plan.forEach(function (l) {
      if (l.last || !(l.S > 0)) return;
      var g = l.length - 1, per = g ? l.S / g : 0;
      l.forEach(function (it, z) { var b = it.bl; it.m.style.marginLeft = (z < g ? b + per : b + (g ? 0 : l.S) - 3).toFixed(2) + 'px'; QJ.m.push(it.m); });
    });
     
    var bad = 0;
    for (var z = 0; z < plan.length && !bad; z++) { var l = plan[z], t1 = qjMeasure(l[0]).t; if (Math.abs(qjMeasure(l[l.length - 1]).t - t1) > 2) bad = 1; else if (z && plan[z - 1].h === l.h && t1 <= plan[z - 1].t1 + 2) bad = 1; l.t1 = t1; }
    var dt = performance.now() - t0; QJ.perf.runs++; QJ.perf.ms += dt; QJ.perf.max = Math.max(QJ.perf.max || 0, dt); QJ.perf.lines += plan.length; QJ.perf.units = segs.reduce(function (a, s) { return a + s.length; }, 0); window.__qjPerf = QJ.perf;
    if (bad) {
      QJ.perf.bad = (QJ.perf.bad || 0) + 1; qjClear();
      if ((QJ.pad || 1) < 9) { QJ.pad = (QJ.pad || 1) + 4; qjGo(); } else { QJ.units = []; QJ.off = 1; body.classList.remove('qj-on'); }  
    } else QJ.pad = 1;
  }
   
  function qjRememberReading() {
    if (!qjIncremental() || QJ.holdAnchor) return;
    var a = qrAnchor(); if (a) QJ.reading = { node: a, key: a.getAttribute('data-key'), top: a.getBoundingClientRect().top, y: scrollY };
  }
  function qjKeepReading(fn) {
    var saved = QJ.holdAnchor;
    if (!saved) return qrKeep(fn);
    var expected = saved.top - (scrollY - saved.y);
    fn();
    var a = saved.node;
    if (!a || !a.isConnected) a = container().querySelector('[data-key="' + saved.key + '"]');
    if (a) { var dy = a.getBoundingClientRect().top - expected; if (Math.abs(dy) > .05) { var beforeY = scrollY; qrShift(dy); saved.y += scrollY - beforeY; } }
  }
  function qjRestore(items) {
    items.forEach(function (it) {
      it.ns.forEach(function (n) { var t = n.firstChild; if (t && t._qo != null) { t.data = t._qo; t._qo = null; } if (n._qu) { n.removeAttribute('data-u'); n._qu = 0; } });
      it.m.style.marginLeft = ''; it.k = null;
    });
  }
  function qjFontReady() {
    var h = layout === 'text' && view === 'flow' ? flow : list.querySelector('.verse');
    if (!h || !document.fonts || !document.fonts.load) return true;
    var cs = getComputedStyle(h), key = cs.fontFamily + '|' + cs.fontWeight;
    if (QJ.font === key) return true;
     
    var spec = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily, txt = 'بِسْمِ ٱللَّهِ ۣ';
    

    var have = false; try { have = document.fonts.check(spec, txt); } catch (e) {}
    if (have) Promise.resolve().then(function () { qjFontDone(key); });
    if (QJ.loading === key) return false;
    QJ.loading = key;
    document.fonts.load(spec, txt).then(function () { qjFontDone(key); }, function () { if (QJ.loading === key) { QJ.font = key; QJ.loading = ''; qjGo(); } });
    return false;
  }
  function qjFontDone(key) { if (QJ.loading !== key) return; QJ.font = key; QJ.loading = ''; qjRememberFonts(); fzSig = ''; fzFit(); qjGo(); }
  function qjQueue() {
    var previous = QJ.segments || [], segs, jobs = [], pending = QJ.append;
    if (previous.length && previous[0][0].e.isConnected && pending && pending.ready) {
      var fresh = qjItems(pending.frag); segs = previous.slice();
      if (layout === 'text' && view === 'flow' && fresh.length) {
        var edge = pending.prepend ? 0 : segs.length - 1, old = segs[edge];
        var joins = pending.prepend ? flow.firstElementChild && flow.firstElementChild.classList.contains('a') : pending.frag.firstElementChild && pending.frag.firstElementChild.classList.contains('a');
        if (joins) { var next = pending.prepend ? fresh.pop().concat(old) : old.concat(fresh.shift()); next.h = old.h; next.lines = old.lines; segs[edge] = next; }
      }
      segs = pending.prepend ? fresh.concat(segs) : segs.concat(fresh);
    } else { segs = qjItems(); if (segs.length && pending && pending.ready) { QJ.segments = segs; return qjQueue(); } }
    segs.forEach(function (sg) {
      var old = previous.find(function (o) { return o.h === sg.h && o.some(function (it) { return it.e === sg[0].e || it.e === sg[sg.length - 1].e; }); });
      if (!old) { jobs.push({ sg: sg, whole: sg, before: [], after: [] }); return; }
      var offset = sg.findIndex(function (it) { return it.e === old[0].e; });
      if (offset < 0) { jobs.push({ sg: sg, whole: sg, before: [], after: [] }); return; }
      for (var i = 0; i < old.length; i++) sg[offset + i] = old[i];
      sg.lines = old.lines || [];
      if (offset) {
         
        var first = sg.lines[0], count = first ? first.length : old.length;
        var prefix = sg.slice(0, offset + count); prefix.h = sg.h; prefix.closed = true;
        jobs.push({ sg: prefix, whole: sg, before: [], after: sg.lines.slice(1), restore: first || [], anchored: true });
      } else if (sg.length > old.length) {
        var last = sg.lines[sg.lines.length - 1], count = last ? last.length : old.length;
        var tail = sg.slice(old.length - count); tail.h = sg.h;
        jobs.push({ sg: tail, whole: sg, before: sg.lines.slice(0, -1), after: [], restore: last || [] });
      }
    });
    QJ.segments = segs;
     
    var direction = QJ.direction || 1;
    jobs.sort(function (a, b) {
      function score(j) { var r = j.sg[0].e.getBoundingClientRect(), d = r.top < -innerHeight * 2 ? -innerHeight * 2 - r.top : r.top > innerHeight * 3 ? r.top - innerHeight * 3 : 0; return d + (direction * r.top < 0 ? innerHeight : 0); }
      return score(a) - score(b);
    });
    return jobs;
  }
  function* qjSample(sg) {
    var h = sg.h, measured = h.isConnected ? h : list.querySelector('.verse'), cs = getComputedStyle(measured), r = measured.getBoundingClientRect(), box = h.cloneNode(false);
    if (!QJ.reading) qjRememberReading();
    if (!QJ.lab) { var host = document.createElement('div'); host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;contain:strict'; QJ.lab = host.attachShadow({ mode: 'closed' }); var style = document.createElement('style'); style.textContent = '.qw,.qwe{white-space:nowrap}'; QJ.lab.appendChild(style); document.body.appendChild(host); }
    box.removeAttribute('id'); box.classList.add('flow');
    box.style.cssText = 'position:fixed;left:0;top:0;height:0;visibility:hidden;pointer-events:none;contain:strict;padding:0;margin:0;border:0;box-sizing:content-box;text-align:start;';
    box.style.width = (r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - (parseFloat(cs.borderLeftWidth) || 0) - (parseFloat(cs.borderRightWidth) || 0)) + 'px';
    ['fontFamily','fontSize','fontWeight','fontStyle','fontFeatureSettings','lineHeight','wordSpacing','letterSpacing','direction'].forEach(function (k) { box.style[k] = cs[k]; });
    var copy = [];
    for (var qi = 0; qi < sg.length; qi++) {
      var it = sg[qi];
      var e = it.e.cloneNode(true), ns;
      if (it.bm) { e = document.createElement('span'); it.ns.forEach(function (n, i) { if (i) e.appendChild(document.createTextNode(' ')); e.appendChild(n.cloneNode(true)); }); }
      var marks = e.matches('.mark') ? [e] : e.querySelectorAll('.mark');
       
      var realMarks = it.bm ? [it.m] : it.e.matches('.mark') ? [it.e] : it.e.querySelectorAll('.mark');
      for (var mi = 0; mi < marks.length; mi++) { var mc = getComputedStyle(realMarks[mi].isConnected ? realMarks[mi] : container().querySelector('.mark')); ['display','position','width','height','minWidth','padding','margin','border','boxSizing','fontFamily','fontSize','fontWeight','lineHeight','verticalAlign','alignItems','justifyContent','fontFeatureSettings'].forEach(function (k) { marks[mi].style[k] = mc[k]; }); }
      if (e.matches('.qw,.w,.mark')) ns = [e]; else ns = Array.prototype.slice.call(e.querySelectorAll('.qw,.w,.mark'));
      var c = { e: e, m: it.bm ? ns[ns.length - 1] : e, ns: ns, bm: it.bm, origin: it };
      c.m.style.marginLeft = '';
      ns.forEach(function (n, i) { var t = it.ns[i] && it.ns[i].firstChild; if (t && t._qo != null && n.firstChild) n.firstChild.data = t._qo; });
      box.appendChild(e); box.appendChild(document.createTextNode(' ')); copy.push(c);
      if (qi % 16 === 15) yield;
    }
    copy.h = box; copy.closed = sg.closed;
    QJ.lab.appendChild(box); QJ.measureBox = box;
    return copy;
  }
  function qjCommit(line) {
    line.forEach(function (sample) {
      var it = sample.origin;
      sample.ns.forEach(function (n, i) {
        var from = n.firstChild, to = it.ns[i] && it.ns[i].firstChild;
        if (!from || from._qo == null || !to || to.nodeType !== 3) return;
        to._qo = from._qo; to.data = from.data; QJ.k.push(to);
        var q = to.parentNode; if (!q.hasAttribute('data-u')) { q.setAttribute('data-u', to._qo); q._qu = 1; }
      });
      if (sample.m.style.marginLeft) { it.m.style.marginLeft = sample.m.style.marginLeft; QJ.m.push(it.m); }
    });
  }
  function* qjBuild(job) {
    var sg = yield* qjSample(job.sg), segs = [sg];
    yield;
    var kOk = !QJ_NOK[msShown()] && !QJ_NOK[font];
    var kOn = qFill ? 0.12 : QJ_ON, kT = qFill ? 0.25 : QJ_T, kMax = qFill ? 3.5 : QJ_MAX, pad = QJ.pad || 1;
     
    var hs = [], gapsEm = [];
    for (var si = 0; si < segs.length; si++) {
      var sg = segs[si];
      var h = sg.h;
      if (hs.indexOf(h) < 0) { hs.push(h); var cs = getComputedStyle(h), br = h.getBoundingClientRect(); h._qjL = br.left + parseFloat(cs.paddingLeft) + (parseFloat(cs.borderLeftWidth) || 0); h._qjA = br.right - parseFloat(cs.paddingRight) - (parseFloat(cs.borderRightWidth) || 0) - h._qjL; h._qjE = parseFloat(cs.fontSize) || 36; h._qjK = kOk ? qjKw(h, h._qjE) : 0; }
      var pv = null;
      for (var ui = 0; ui < sg.length; ui++) {
        var it = sg[ui];
        var r = qjMeasure(it); it.w = r.r - r.l; it.t = r.t; it.bl = 0;
        if (it.bm) { it.bl = parseFloat(getComputedStyle(it.m).marginLeft) || 0; it.w += it.bl; }
        if (pv && Math.abs(r.t - pv.t) < 2 && pv.l > r.r) gapsEm.push((pv.l - r.r - it.bl) / h._qjE);
        pv = { l: r.l, t: r.t };
        it.k = null;
        if (h._qjK) it.ns.forEach(function (n) { var t = n.firstChild; if (it.k || !n.classList.contains('qw') || !t || t.nodeType !== 3 || (t.nextSibling && !(t.nextSibling.classList && t.nextSibling.classList.contains('wqm')))) return; var pt = qjPoint(t.data); if (pt) it.k = { t: t, i: pt.i, p: pt.p }; });
        if (ui % 24 === 23) yield;
      }
    }
    gapsEm.sort(function (a, b) { return a - b; });
    var sEm = gapsEm.length ? gapsEm[gapsEm.length >> 1] : 0.25;
     
    var plan = [];
    for (var sj = 0; sj < segs.length; sj++) {
      var sg = segs[sj];
      var h = sg.h, em = h._qjE, A = h._qjA - pad, s = sEm * em, kw = h._qjK, n = sg.length;
      var cap = kw ? Math.max(2, Math.round(em * kMax / kw)) * kw : 0;
      var W = [0], C = [0], P = [0];
      for (var i = 0; i < n; i++) { var it = sg[i], c = it.k ? (it.k.p >= 2 ? cap : Math.min(cap, Math.max(1, Math.round(em * 0.6 / kw)) * kw)) : 0; W.push(W[i] + it.w); C.push(C[i] + c); P.push(P[i] + (c ? 1 : 0)); }
      var best = [0], from = [0];
      for (var j = 1; j <= n; j++) {
        if (j % 32 === 0) yield;
        best[j] = Infinity; from[j] = j - 1;
        for (i = j - 1; i >= 0; i--) {
          var g = j - i - 1, w = W[j] - W[i] + s * g;
          if (w > A && g > 0) break;
          var cost;
          if (j === n && !sg.closed) cost = w > A ? 1e6 : 0;  
          else if (w > A) cost = 1e6;  
          else {
            var S = A - w, k = 0, kc = C[j] - C[i];
            if (kc && S / Math.max(g, 0.01) > em * kOn) k = Math.min(kc, Math.max(0, S - em * kT * g));
            var r = S - k, x = (g ? r / g : r * 2) / em, kp = k / em / Math.max(1, P[j] - P[i]);
            cost = 100 * x * x * x + 3 * kp * kp + 1;
          }
          if (best[i] + cost < best[j]) { best[j] = best[i] + cost; from[j] = i; }
        }
      }
      var ls = []; for (j = n; j > 0; j = from[j]) ls.unshift([from[j], j]);
      ls.forEach(function (b, z) { var l = sg.slice(b[0], b[1]); l.h = h; l.last = !sg.closed && z === ls.length - 1; l.A = A; l.s = s; l.cap = cap; plan.push(l); });
    }
    yield;

     
    plan.forEach(function (l) {
      l.ks = [];
      if (l.last) return;
      var h = l.h, em = h._qjE, kw = h._qjK, g = l.length - 1, w = l.s * g;
      l.forEach(function (it) { w += it.w; });
      var S = l.A - w; l.S = S;
      if (!kw || S <= 0 || S / Math.max(g, 0.01) <= em * kOn) return;
      var K = Math.floor(Math.max(0, S - em * kT * g) / kw); if (K < 1) return;
      var cand = []; l.forEach(function (it, z) { if (it.k) cand.push({ it: it, p: it.k.p, c: 0, o: (z * 0.618) % 1, cap: it.k.p >= 2 ? Math.round(l.cap / kw) : Math.max(1, Math.round(em * 0.6 / kw)) }); });
      if (!cand.length) return;
      cand.sort(function (a, b) { return b.p - a.p || a.o - b.o; });
      [2, 0].forEach(function (pmin) { for (var round = 0; round < 99 && K > 0; round++) { var any = 0; for (var c = 0; c < cand.length && K > 0; c++) if (cand[c].p >= pmin && cand[c].c < cand[c].cap) { if (!cand[c].c) K -= 0.5; cand[c].c++; K--; any = 1; } if (!any) break; } });  
      cand.forEach(function (c) { if (!c.c) return; var t = c.it.k.t, q = t.parentNode; t._qo = t.data; if (q && !q.hasAttribute('data-u')) { q.setAttribute('data-u', t.data); q._qu = 1; } c.it.kc = c.c; c.it.kcap = c.cap; qjKset(c.it);  l.ks.push(c.it); });
    });
    yield;
    

    function lw(l) { var w = l.s * (l.length - 1); l.ks.forEach(function (it) { var r = qjMeasure(it); it.w = r.r - r.l + it.bl; }); l.forEach(function (it) { w += it.w; }); return w; }
    var kl = plan.filter(function (l) { return l.ks.length; });
    for (var round = 0; round < 4 && kl.length; round++) {
      var ch = [];
      for (var ki = 0; ki < kl.length; ki++) {
        if (ki % 12 === 11) yield;
        var l = kl[ki];
        var w = lw(l), kw = l.h._qjK, g = l.length - 1; l.S = l.A - w;
        if (round === 3) continue;
        if (w > l.A) { var over = Math.ceil((w - l.A) / kw) + (round > 1 ? 1 : 0); while (over > 0) { var big = null; l.ks.forEach(function (it) { if (it.kc && (!big || it.kc > big.kc)) big = it; }); if (!big) break; big.kc--; over--; } ch.push(l); continue; }
        var add = Math.floor((l.S - l.h._qjE * kT * g) / kw - 0.3); if (round > 1 || add < 1) continue;
        while (add > 0) { var sm = null; l.ks.forEach(function (it) { if (it.kc < it.kcap && (!sm || it.kc < sm.kc)) sm = it; }); if (!sm) break; sm.kc++; add--; } ch.push(l);
      }
      if (!ch.length) break;
      ch.forEach(function (l) { l.ks.forEach(qjKset); });
      kl = ch;
      yield;
    }
    kl.forEach(function (l) { if (round >= 3 || l.S == null) l.S = l.A - lw(l); });
     
    plan.forEach(function (l) {
      if (l.last || !(l.S > 0)) return;
      var g = l.length - 1, per = g ? l.S / g : 0;
      l.forEach(function (it, z) { var b = it.bl; it.m.style.marginLeft = (z < g ? b + per : b + (g ? 0 : l.S) - 3).toFixed(2) + 'px';  });
    });
    yield;
    for (var li = 0; li < plan.length; li++) {
      if (li % 12 === 11) yield;
      var line = plan[li], t = qjMeasure(line[0]).t;
      if (Math.abs(qjMeasure(line[line.length - 1]).t - t) > 2) QJ.perf.bad = (QJ.perf.bad || 0) + 1;
      QJ.perf.lines++;
    }
    function commit() { qjRestore(job.restore || []); plan.forEach(qjCommit); if (job.anchored && QJ.append && QJ.append.prepend) qjInsertPending(true); }
    if (QJ.holdAnchor) qjKeepReading(commit); else if (job.anchored || QJ.hold) qrKeep(commit); else commit();
    job.whole.lines = job.before.concat(plan.map(function (l) { var line = l.map(function (it) { return it.origin; }); line.h = job.whole.h; line.last = l.last; return line; }), job.after);
    qjCut(plan);
    sg.h.remove(); QJ.measureBox = null;
  }
  function qjInsertPending(insideCommit) {
    var pending = QJ.append;
    if (!pending || !pending.ready) return;
    QJ.append = null;
    if (pending.epoch !== qrEpoch) return;
    if (!QJ.prepared) QJ.prepared = new WeakSet();
    Array.prototype.forEach.call(pending.frag.children, function (n) { QJ.prepared.add(n); });
    function insert() {
      if (pending.prepend) container().insertBefore(pending.frag, container().firstChild);
      else container().appendChild(pending.frag);
    }
     
    if (insideCommit) insert();
    else if (QJ.holdAnchor) qjKeepReading(insert);
    else if (pending.prepend) qrKeep(insert);
    else insert();
    Object.keys(pending.rules).forEach(function (rule) { QT.rules[rule] = (QT.rules[rule] || []).concat(pending.rules[rule]); });
    qtSoon(); showBookmark(); if (listening) buildSeq();
    if (!pending.prepend) qrJumpSettle();
  }
   
  function qrJumpSettle() {
    var w = QJ.want; if (!w) return;
    if (readerManualScroll || Date.now() - w.at > 8000 || w.epoch !== qrEpoch) { QJ.want = null; return; }
    var n = container().querySelector('[data-key="' + w.key + '"]'); if (!n) return;
    var dy = n.getBoundingClientRect().top - w.top; if (Math.abs(dy) < 1) { QJ.want = null; return; }
    var b = scrollY; quietUntil = Date.now() + 400; window.scrollBy(0, dy); if (Math.abs(scrollY - b - dy) < 1) QJ.want = null;
  }
  function qjRun() {
    var t0 = performance.now();
    body.classList.toggle('qj-incremental', qjIncremental());
    if (!qjIncremental()) { if (QJ.dirty) { QJ.units = null; QJ.dirty = false; } return qjLegacyRun(); }
    QJ.raf = 0;
    var on = qjActive() && !QJ.off;
    

    if (!on) body.classList.remove('qj-on');
     
    if (on && !QJ.initialDone && !QJ.waitDone && !body.classList.contains('qj-wait')) { body.classList.add('qj-wait'); QJ.waitT = setTimeout(qjUnwait, 1500); }
    if (!on) return;
    var box = container();
    if (!qjFontReady() || !box || box.hidden || !box.offsetWidth) { if (!QJ.initialDone) qjRetry(); return; }
    body.classList.add('qj-on'); QJ.retryN = 0;
    if (!QJ.initialDone && !QJ.jobs) { qrExtend(false); if (QJ.append && !QJ.append.ready) return; }
    if (!QJ.jobs) {
      if (!QJ.dirty && QJ.units) return;
      QJ.dirty = false; QJ.units = true;
      QJ.jobs = qjQueue(); QJ.perf.runs++;
    }
    function slice() {
      do {
        if (!QJ.work) { var job = QJ.jobs.shift(); if (!job) break; QJ.anchored = job.anchored || QJ.hold; QJ.work = qjBuild(job); }
        if (QJ.work.next().done) QJ.work = null;
      } while (performance.now() - t0 < 4);
    }
    slice();
    if (!QJ.work && !QJ.jobs.length) qjInsertPending(false);
    var dt = performance.now() - t0;
    QJ.perf.ms += dt; QJ.perf.max = Math.max(QJ.perf.max || 0, dt); window.__qjPerf = QJ.perf;
    if (QJ.work || QJ.jobs.length) qjGo();
    else { if (QJ.holdAnchor) qjKeepReading(function () {}); qrJumpSettle();   qjUnwait(); var reflowed = QJ.hold || QJ.holdAnchor || QJ.anchored; QJ.initialDone = true; QJ.hold = false; QJ.holdAnchor = null; QJ.anchored = false; QJ.jobs = null; if (reflowed) qjRememberReading(); QJ.k = QJ.k.filter(function (t) { return t.isConnected && t._qo != null; }); QJ.m = QJ.m.filter(function (n) { return n.isConnected && n.style.marginLeft; }); if (QJ.dirty) qjGo(); else qrAhead(); }
  }
  function qjRetry() { if (QJ.retryT || (QJ.retryN = (QJ.retryN || 0) + 1) > 60) return; QJ.retryT = setTimeout(function () { QJ.retryT = 0; qjGo(); }, 250); }
  function qjUnwait() { QJ.waitDone = true; clearTimeout(QJ.waitT); body.classList.remove('qj-wait'); }
  function qJustify() { qjSoon(); }
   
  var qjScrollRaf = 0;
  window.addEventListener('scroll', function () { if (!qjScrollRaf) qjScrollRaf = requestAnimationFrame(function () { qjScrollRaf = 0; QJ.scrollAt = Date.now(); var y = window.scrollY; QJ.direction = y >= (QJ.y || 0) ? 1 : -1; QJ.y = y; qjRememberReading(); if (QJ.work || QJ.dirty) qjGo(); }); }, { passive: true });
  window.addEventListener('resize', function () { if (!qjIncremental()) { qjClear(); qjSoon(); } else fzSoon(); });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function (e) {
    if (!qjIncremental()) { qjClear(); qjSoon(); return; }
    if (QJ.loading) { qjGo(); return; }  
    if (!QJ.font) return;
    var family = QJ.font.split('|')[0];
    if (!(e.fontfaces || []).some(function (f) { return family.indexOf(f.family.replace(/["']/g, '')) >= 0; })) return;
     
    var fresh = (e.fontfaces || []).some(function (f) { return !QJ.faces || !QJ.faces.has(f); });
    if (fresh) { qjRememberFonts(); fzSig = ''; fzSoon(); }
  });
  function qjRememberFonts() { QJ.faces = new Set(); if (document.fonts) document.fonts.forEach(function (f) { if (f.status === 'loaded') QJ.faces.add(f); }); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (!qjIncremental()) { qjClear(); qjSoon(); } else { fzSoon(); qjGo(); } } });
  window.addEventListener('pageshow', function () { if (!qjIncremental()) { qjClear(); qjSoon(); } else { fzSoon(); qjGo(); } });
  document.addEventListener('copy', function (e) {  
    if (!QJ.k.length || !e.clipboardData) return;
    var sel = getSelection(), s = sel ? sel.toString() : '';
    var c = s.replace(/ـ{2,}/g, 'ـ').replace(/ـ(?=[ؠ-ؿف-يٮ-ۓۺ-ۿ])/g, '');
    if (c === s) return;
    e.clipboardData.setData('text/plain', c); e.preventDefault();
  });
   
  function qGlue(scope) { scope.querySelectorAll('.mark').forEach(function (m) { var sp = m.previousSibling, w = sp && sp.previousSibling, q = null; if (w && w.classList && w.classList.contains('qsi')) { q = w; w = q.previousSibling; } if (!sp || sp.nodeType !== 3 || !/^\s*$/.test(sp.nodeValue) || !w || !w.classList || !w.classList.contains('qw') || m.parentNode.classList.contains('qwe')) return; var g = el('span', 'qwe'); m.parentNode.insertBefore(g, w); g.appendChild(w); if (q) g.appendChild(q); g.appendChild(sp); g.appendChild(m); }); }
  if (window.MutationObserver) {
    var qMo = new MutationObserver(function (ms) {
      var growth = false, external = false;
      ms.forEach(function (mu) { mu.addedNodes.forEach(function (n) {
        if (n.nodeType !== 1) return;
        if (QJ.prepared && QJ.prepared.has(n)) { QJ.prepared.delete(n); return; }
        external = true; qGlue(n);
        if (n.matches('.a,.ayah') || n.querySelector('.qw,.w,.mark')) growth = true;
      }); });
      if (qjIncremental() && growth) qjSoon();
      if (!qjIncremental() || external) fzSoon();
    });
    qMo.observe(flow, { childList: true }); qMo.observe(list, { childList: true });
  }
   
  var fzSig = '';
  function fzLegacySigNow() {
    try {
      var b = layout === 'text' && data ? container() : null, ff = 0, at = '';
      if (document.fonts && document.fonts.forEach) document.fonts.forEach(function (x) { if (x.status === 'loaded') ff++; });
      for (var i = 0; i < root.attributes.length; i++) at += root.attributes[i].name + '=' + root.attributes[i].value + ';';
      for (var j = 0; j < body.attributes.length; j++) at += body.attributes[j].name + '=' + body.attributes[j].value.replace(/(^|\s)qj-on(?=\s|$)/, '') + ';';
      return [paged, layout, view, msRw(), innerWidth, innerHeight, size.value, size.min, ff, document.fonts ? document.fonts.status : '', document.styleSheets.length, at,
        b ? b.className + '|' + b.childElementCount + '|' + b.getElementsByTagName('*').length + '|' + b.clientWidth : '-'].join('#');
    } catch (e) { return ''; }
  }
  function fzLegacyFit() { var g = fzLegacySigNow(); if (g && g === fzSig) { return; } qjClear(); var r = fzFitCore(); fzSig = fzLegacySigNow(); qjSoon(); return r; }
  function fzSigNow() {
    var b = data ? container() : null, fit = '';
     
    if (!paged && layout === 'text' && font !== 'hafs13' && read('largeText25') !== '1' && b) {
      var first = b.querySelector('[data-key]'), tail = b.lastElementChild, last = tail;
      while (last && !last.hasAttribute('data-key')) last = last.previousElementSibling;
      var a = first && first.getAttribute('data-key').split(':'), z = last && last.getAttribute('data-key').split(':');
      if (a && z && a[1] === '1' && a[0] === z[0] && Number(z[1]) === qCount(Number(a[0])) && (a[0] === '1' || last.getBoundingClientRect().bottom - first.getBoundingClientRect().top < innerHeight * 2)) fit = a[0] + '|' + (tail && tail.classList.contains('qr-end'));
    }
    var cs = b && getComputedStyle(b);
    return [paged, layout, view, msRw(), b && b.clientWidth, fit ? innerHeight : '', size.value, size.min, font, arabicOn, qFill, mstyle, digitsWest, read('largeText25'), fit ? root.getAttribute('data-hstyle') : '', fit.split('|')[0] === '1' ? BSM_OK : '',
      cs && cs.fontFamily, cs && cs.getPropertyValue('--qlh'), fit].join('#');
  }
  function fzFit() {
    if (!qjIncremental()) return fzLegacyFit();
    var g = fzSigNow();
    if (g && g === fzSig) return;
    if (!paged && qjActive() && !qjFontReady()) return;
    var r;
    if (!paged && layout !== 'book') { qjClear(); qjKeepReading(function () { r = fzFitCore(); }); }
    else { qjClear(); r = fzFitCore(); }
    fzSig = fzSigNow(); qjSoon(); return r;
  }
  var fzM = null, fzB = 0, fzBx = null, fzWait = false;
  function fzEndComing() {  
    try { if (qrBlocked()) return false; var b = container(), l = b && b.lastElementChild; if (!l || l.classList.contains('qr-end')) return false;
      var ns = b.querySelectorAll('[data-key]'), k = ns.length && ns[ns.length - 1].getAttribute('data-key').split(':'); return !!k && Number(k[1]) >= qCount(Number(k[0])); } catch (e) { return false; }
  }
   
  function fzG(lo, hi, n, j) { if (j >= (1 << n)) return hi; for (var i = n - 1; i >= 0; i--) { var m = (lo + hi) / 2; if ((j >> i) & 1) lo = m; else hi = m; } return lo; }
  

  function fzFind(n, lo, hi, test, lim, S, g0) {
    var N = 1 << n, g = 0, kept = 0;
    function at(j) { var r = test(fzG(lo, hi, n, j)); if (r) { S.jL = j; S.yL = fzB; S.vL = true; kept = kept > 0 ? kept + 1 : 1; } else { S.jH = j; S.yH = fzB; S.vH = true; kept = kept < 0 ? kept - 1 : -1; } return r; }
    if (g0 != null && isFinite(g0)) { g0 = Math.max(0, Math.min(N - 1, g0)); if (at(g0)) { if (g0 + 1 < S.jH) at(g0 + 1); } else if (g0 > 0) at(g0 - 1); }
    if (S.jH - S.jL > 1 && S.yL == null) { if (!at(0)) return -1; }
    if (S.jH - S.jL > 1 && S.yH == null) { if (at(N)) return N; }
    var wL = 1, wH = 1;
    while (S.jH - S.jL > 1) {
      var j = (S.jL + S.jH) >> 1, guess = false;
      if (g < 5 && S.yH > S.yL) { g++; guess = true; if (kept >= 2) wH /= 2; else if (kept <= -2) wL /= 2; else if (kept === 1) wH = 1; else wL = 1;
        var dL = (lim - S.yL) * wL, dH = (S.yH - lim) * wH; j = S.jL + Math.floor(dL / (dL + dH) * (S.jH - S.jL)); }
      if (!(j > S.jL)) j = S.jL + 1; if (!(j < S.jH)) j = S.jH - 1;
      var r = at(j);
      if (guess && S.jH - S.jL > 1) { if (r) at(j + 1); else at(j - 1); }
    }
    if (S.jL === 0 && !S.vL && !test(lo)) return -1;
    if (S.jH === N && !S.vH && test(hi)) return N;
    return S.jL;
  }
  function fzMem(k, v) {  
    if (!fzM) { fzM = {}; try { fzM = JSON.parse(localStorage.getItem('fawz.qfit.v2') || '{}') || {}; } catch (e) {} }
    if (v === undefined) return fzM[k] || null;
    var o = fzM[k]; if (o && o.j === v.j && o.f === v.f && o.ja === v.ja) return;
    delete fzM[k]; fzM[k] = v; var ks = Object.keys(fzM); while (ks.length > 40) delete fzM[ks.shift()];
    try { localStorage.setItem('fawz.qfit.v2', JSON.stringify(fzM)); } catch (e) {}
  }
  function fzFitCore() { if ((font === 'hafs13' || read('largeText25') === '1') && !paged) { fzOff(); return; }  
    if (paged) { fzOff(); if (layout === 'text' && data) { var pb = container(); pb.classList.add('fzs'); pb.querySelectorAll('[data-key^="1:"]').forEach(function (n) { n.classList.add('fzs'); }); } return fzFitOld(); }
    var box = layout === 'text' && data ? container() : null;
    var kA = msRw() ? 'data-rk' : 'data-key', ks = box ? box.querySelectorAll('[' + kA + ']') : [], k0 = ks.length ? ks[0].getAttribute(kA).split(':') : null, k1 = ks.length ? ks[ks.length - 1].getAttribute(kA).split(':') : null;  
    var s = k0 ? Number(k0[0]) : 0, whole = !!s && k0[1] === '1' && k1[0] === k0[0] && Number(k1[1]) === (msRw() ? rwCount(s) : qCount(s));
    var pills = whole ? box.querySelectorAll('.qr-end:not(.qr-end-top) .qr-next') : [], tail = pills.length ? pills[pills.length - 1] : (s === 1 && whole ? ks[ks.length - 1] : null);
    var head = whole ? box.querySelector('[data-qr-surah="' + s + '"]') : null;
    if (!tail || !head || !(innerHeight > innerWidth && innerHeight > 360)) { if (fzS || root.classList.contains('fz-fit')) fzOff(); return; }
    var cap = Number(size.value) || 36, mn = document.querySelector('main');
    function bot() { return tail.getBoundingClientRect().bottom + window.scrollY; }
    var top0 = box.firstElementChild && box.firstElementChild.classList.contains('qr-end-top') ? box.firstElementChild : head;  
    function lim() {  
      var y0 = Math.max(0, top0.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(head).scrollMarginTop) || 0));
      return y0 + innerHeight - Math.max(0, mn.getBoundingClientRect().bottom + window.scrollY - bot());
    }
    if (fzS !== s) { fzOff(); if (s !== 1 && bot() - lim() > innerHeight * 0.6) return; }  
    fzS = s; root.classList.add('fz-fit'); box.classList.add('fzs'); head.classList.add('fzs'); ks.forEach(function (n) { n.classList.add('fzs'); });
    var limit = lim() - 1;
    fzBx = box; root.style.removeProperty('--fzq'); root.style.removeProperty('--fzlh');  
    function fits(f, lh) { box.style.setProperty('--fzq', f + 'px'); box.style.setProperty('--fzlh', String(lh || 1)); fzB = bot(); return fzB <= limit; }
    var lo = s === 1 ? Math.min(Number(size.min) || 20, cap) : cap * 0.8, hi = Math.min(Math.max(cap * 1.25, (innerWidth - 40) / 14), 72);
    

    var lo0 = lo, hi0 = hi, fk = s + '|' + innerWidth + 'x' + innerHeight + '|' + lo0 + '|' + hi0 + '|' + kA, P = fzMem(fk), f, a;
    var S1 = { jL: 0, yL: null, jH: 512, yH: null };
    var jf = fzFind(9, lo0, hi0, function (x) { return fits(x); }, limit, S1, P && P.j >= 0 ? P.j : null);
    if (jf < 0) { fzOff(); return; }
    lo = jf >= 512 ? hi0 : fzG(lo0, hi0, 9, jf);
    f = Math.floor(lo * 10) / 10;
    var ja = fzFind(7, 1, 2, function (x) { return fits(f, x); }, limit, { jL: 0, yL: S1.yL, jH: 128, yH: null, vL: true }, P && P.f === f && P.ja >= 0 ? P.ja : null);
    a = ja >= 128 ? 2 : fzG(1, 2, 7, ja);    fzMem(fk, { j: jf, f: f, ja: ja });
    fits(f, Math.floor(a * 1000) / 1000);
  }
  function fzFitOld() {
    var n7 = layout === 'text' && data ? container().querySelector('[data-key="1:7"]') : null;
    var on = !!n7 && innerHeight > innerWidth && innerHeight > 360;
    root.classList.toggle('fz-fit', on);
    if (!on) { root.style.removeProperty('--fzq'); return; }
    var cap = Number(size.value) || 36, lo = Math.min(Number(size.min) || 20, cap), hi = cap, limit = 0;
    if (!paged) {
      var head = container().querySelector('[data-qr-surah="1"]'), y0 = 0, mn = document.querySelector('main');
      if (head) y0 = Math.max(0, head.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(head).scrollMarginTop) || 0));
      var safeB = mn ? Math.max(0, (parseFloat(getComputedStyle(mn).paddingBottom) || 40) - 40) : 0;
      limit = y0 + innerHeight - safeB - 10;
    }
    function fits(f) { root.style.setProperty('--fzq', f + 'px'); return paged ? endPage(n7) === 0 : n7.getBoundingClientRect().bottom + window.scrollY <= limit; }
    if (fits(hi)) return;
    if (!fits(lo)) return;
    for (var it = 0; it < 8; it++) { var mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
    root.style.setProperty('--fzq', Math.floor(lo * 10) / 10 + 'px');
  }
  window.addEventListener('resize', fzSoon);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fzSoon);
  function qrBlocked() { return msRw()   || paged || !data || readerNavigationPending() || body.classList.contains('locked'); }
  function qrExtend(demand, reverseLoaded) {
    if (qrBlocked() || qrExtending) return;
    var box = container(), first = box.firstElementChild, last = box.lastElementChild; if (!first || !last) return;
    qrExtending = true;
    try {
      if (surahStop && layout !== 'book' && !first.classList.contains('qr-end')) {  
        var fk = box.querySelector('[data-key]'), fa = fk && fk.getAttribute('data-key').split(':'); if (fa && fa[1] === '1') qrEndCard(box, Number(fa[0]) - 1, false);
        first = box.firstElementChild;
      }
      var lastB = last.getBoundingClientRect().bottom, idleFill = demand === 'idle'; QJ.lead = lastB / innerHeight;  
      if (lastB < innerHeight * (idleFill ? 400 : qjIncremental() && QJ.initialDone ? 7 : 2.5)) {
        if (layout === 'book') { var p = Number(last.getAttribute('data-page')); if (p < PAGE.length) { book.appendChild(qrPage(p + 1)); mqFit(); showBookmark(); } }
        else { var ns = qrKeyNodes(), tail = ns[ns.length - 1], key = tail && tail.getAttribute('data-key').split(':'), s = key && Number(key[0]), a = key && Number(key[1]); if (s) { var end = qCount(s); if (idleFill && a >= end) s = 0;   else if (a >= end && surahStop) { qrEndCard(box, s + 1, true); s = 0; } else if (juzMode && (a >= end ? isJuzStart(s + 1, 1) : isJuzStart(s, a + 1))) { qrJuzCard(box, juzOf(s, a), true); s = 0; }   else if (a >= end) { s++; a = 0; }   if (s && s <= 114) { var je = juzClampEnd(s, a + 1, a + QR_CHUNK); if (readerEdge(s, a + 1, Math.min(qCount(s), je), demand)) { qrAppend(s, a + 1, je, box); } } } }
      }
      if ((window.scrollY < qrLastY || reverseLoaded) && first.getBoundingClientRect().top > -innerHeight * (qjIncremental() ? 6 : 1)) {
        if (layout === 'book') { var prev = Number(first.getAttribute('data-page')) - 1; if (prev > 0) qrKeep(function () { book.insertBefore(qrPage(prev), book.firstChild); mqFit(); showBookmark(); }); }
        else { var n = box.querySelector('[data-key]'), firstKey = n && n.getAttribute('data-key').split(':'), before = firstKey && Number(firstKey[0]), at = firstKey && Number(firstKey[1]); if (before && at <= 1 && surahStop) { qrEndCard(box, before - 1, false); before = 0; }   else if (before && juzMode && isJuzStart(before, at)) { qrJuzCard(box, juzOf(before, at), false); before = 0; }  
        if (before) { if (at <= 1) { before--; at = before > 0 ? qCount(before) + 1 : 1; } var bs = before > 0 ? juzClampStart(before, Math.max(1, at - QR_CHUNK), at - 1) : 1;   if (before > 0 && readerEdge(before, bs, at - 1, demand, true)) { if (qjIncremental()) qrAppend(before, bs, at - 1, box, true); else qrKeep(function () { box.insertBefore(qrSurah(before, bs, at - 1), box.firstChild); showBookmark(); if (listening) buildSeq(); }); } } }
      }
       
      if (layout === 'book' && book.children.length > 24) qrKeep(function () {
        while (book.children.length > 24) {
          if (book.firstElementChild.getBoundingClientRect().bottom < -innerHeight * 3) book.removeChild(book.firstElementChild);
          else if (book.lastElementChild.getBoundingClientRect().top > innerHeight * 4) book.removeChild(book.lastElementChild);
          else break;
        }
      });
    } finally { qrLastY = window.scrollY; qrExtending = false; }
  }
   
  var surahHeadName = '';
  function surahHead(name) {
    surahHeadName = name; var a = 'سورة ' + name, h = a;
    try { if (window.JawnaSettings && JawnaSettings.lang() !== 'ar') h = JawnaSettings.t(a); } catch (e) {}
    var tr = h !== a;
    $('run-surah').textContent = h; $('hud-title').textContent = tr && qFontEnglish ? h.replace(/^Surah\s+/, '') : h;
    ['run-surah', 'hud-title'].forEach(function (id) { if (tr) $(id).setAttribute('data-no-i18n', ''); else $(id).removeAttribute('data-no-i18n'); });
  }
  window.addEventListener('jawna:i18n-ready', function () { if (surahHeadName) surahHead(surahHeadName); });
  function qrCurrent() {
    if (qrBlocked() || readerPositionHeld()) return;
    var n = qrAnchor(); if (!n) return; var s = Number(n.getAttribute('data-key').split(':')[0]); if (!s || s === current) return;
    current = s; select.value = String(s); store('surah', s); history.replaceState(null, '', '#' + s); qWarmSoon();  
    surahHead(data.surahs[s - 1].name);
    $('scrub').setAttribute('aria-valuemax', '604');  
    $('prev').disabled = s === 1; $('next').disabled = s === 114; dlTile();
  }
  function qrAyah(a) { return paged ? ayahNodes()[a - 1] : qrKeyFirst(current + ':' + a); }
  var qrScrollRaf = 0;  
  window.addEventListener('scroll', function () { if (!qrScrollRaf) qrScrollRaf = requestAnimationFrame(function () { qrScrollRaf = 0; if (!qrBlocked()) { qrTopCheck(); qrCurrent(); qrExtend(true); qrTopSoon(); } }); }, {passive: true});

   
  function buildMushaf(surah, ayah) {
    var n = qCount(surah), p0 = pageOfG(gIndex(surah, 1)), p1 = pageOfG(gIndex(surah, n)), miss = [];
    for (var p = p0; p <= p1; p++) if (!MQ.pages[p]) miss.push(p);
    if (miss.length && navigator.onLine === false) return false;  
    if (miss.length) {  
      var tok = MQ.tok = (MQ.tok || 0) + 1;
      Promise.all(miss.map(mqLoad)).then(function () {
        if (layout === 'book' && current === surah && MQ.tok === tok && mqOn()) show(surah, 0, true);
      }, function () {});
      return false;
    }
    mqNames(); mqKeepAll(p0);
    var frag = document.createDocumentFragment();
    for (var q = p0; q <= p1; q++) frag.appendChild(mqPage(q, !!MQ.fontBad[q]));
    book.appendChild(frag);
    mqFit();
    if (!paged) mqObserve();
  }

   
  function buildBook(surah, split, ayah) {
    if (!paged) { qrBook(surah, ayah); return; }
    if (mqOn() && buildMushaf(surah, ayah) !== false) return;
    var n = qCount(surah), p0 = pageOfG(gIndex(surah, 1)), p1 = pageOfG(gIndex(surah, n));
    var frag = document.createDocumentFragment();
    for (var p = p0; p <= p1; p++) {
      var g0 = PAGE[p - 1], g1 = p < PAGE.length ? PAGE[p] - 1 : TOTAL, f0 = fromG(g0);
      var sec = el('section', 'mpage' + (p <= 2 ? ' special' : '')); sec.setAttribute('data-page', p);
      var top = el('header', 'mp-top');
      top.appendChild(el('span', '', 'سورة ' + data.surahs[f0[0] - 1].name));
      top.appendChild(el('span', '', 'الجزء ' + toArabic(juzOf(f0[0], f0[1])) + ' · ' + hizbLabel(g0)));
      sec.appendChild(top);
      var bd = el('div', 'mp-body');
      for (var g = g0; g <= g1; g++) {
        var sa = fromG(g), ss = sa[0], a = sa[1];
        if (a === 1) { bd.appendChild(frame(ss)); if (ss !== 1 && ss !== 9) bd.appendChild(el('span', 'mp-bsm', bsmTxt()));   }
        var span = el('span', 'a'); span.setAttribute('data-key', ss + ':' + a);
        verseText(span, runsFor(ss, a, tajweedOn ? tajweed(ss) : null), split); qSr(span, ss, a);
        span.appendChild(document.createTextNode(' ')); span.appendChild(mark(ss, a));
        bd.appendChild(span); bd.appendChild(document.createTextNode(' '));
      }
      sec.appendChild(bd);
      var no = el('footer', 'mp-no'); no.appendChild(el('span', '', toArabic(p))); sec.appendChild(no);
      frag.appendChild(sec);
    }
    book.appendChild(frag);
  }

   
  function showReady(surah, ayah, keep) {
     
    var anchor = keep && data && current === surah ? (paged ? pageAyah : visibleAyah()) : 0, anchorTop = 0, qsAtTop = window.scrollY <= 2;  
    if (keep && qjIncremental() && QJ.reading && Number(QJ.reading.key.split(':')[0]) === surah) { anchor = Number(QJ.reading.key.split(':')[1]); anchorTop = QJ.reading.top; }
    else if (anchor && !paged) { var an = qrAyah(anchor); if (an) anchorTop = an.getBoundingClientRect().top; }
    current = surah; qWarmSoon();  
    if (qjIncremental()) { var reading = keep && QJ.reading ? Object.assign({}, QJ.reading) : null; qjClear(); QJ.hold = !!reading; QJ.holdAnchor = reading; QJ.reading = reading; }
    var s = data.surahs[surah - 1];
    select.value = String(surah);
    list.textContent = ''; flow.textContent = ''; book.textContent = ''; qrTopSet(0);  
    var sk = $('skeleton'); if (sk) sk.parentNode.removeChild(sk); if (msRw()) { rwShow(surah, ayah, keep); return; }  
    $('bismillah').hidden = !paged || surah === 1 || surah === 9 || layout === 'book';
    if ($('bismillah').textContent !== bsmTxt()) $('bismillah').textContent = bsmTxt();  
     
    var sh = $('shead'); sh.textContent = ''; sh.hidden = layout === 'book' || !paged;
    qrEpoch++; qrLastY = window.scrollY;
    if (layout !== 'book') {
      sh.appendChild(frame(surah));
      var sm82 = q82Meta(surah, false); sh.appendChild(sm82 || q82Wait(el('small', 'smeta', (MEDINAN.indexOf(surah) >= 0 ? 'مدنية' : 'مكية') + (digitsWest ? ' · ' : '، ') + ayahN(qCount(surah))), surah, false));    
    }
    var split = hifz && level === 'first';
    if (layout === 'book') buildBook(surah, split, ayah > 0 ? ayah : anchor);
    else if (!paged) {
      var qrFrom = Math.max(1, (ayah > 0 ? ayah : anchor) - 8 || 1);
      if (juzMode) qrFrom = juzClampStart(surah, qrFrom, Math.max(1, ayah > 0 ? ayah : anchor || 1));  
      if (qrFrom === 1 && surah > 1 && !surahStop && !juzMode) {   var prevCount = qCount(surah - 1); container().appendChild(qrSurah(surah - 1, Math.max(1, prevCount - QR_CHUNK + 1), prevCount)); }
      container().appendChild(qrSurah(surah, qrFrom, juzClampEnd(surah, qrFrom, qrFrom + QR_CHUNK - 1)));
       
      if (!surahStop && !juzMode && surah > 1 && surah < 114 && qrFrom + QR_CHUNK - 1 >= qCount(surah) && reader.hasRange(surah + 1, 1, Math.min(QR_CHUNK, qCount(surah + 1)))) container().appendChild(qrSurah(surah + 1, 1, QR_CHUNK));
    } else {
       
      var tj = tajweedOn ? tajweed(surah) : null, tx = layout === 'tx' ? txLines(surah) : null, asText = layout === 'text' && view === 'flow';
      var frag = document.createDocumentFragment();
      if (tx && tx.note) frag.appendChild(el('li', 'tx-note', tx.note));
      s.verses.forEach(function (v, i) {
        var n = i + 1, key = surah + ':' + n, runs = runsFor(surah, n, tj);
        if (asText) {
          var span = el('span', 'a'); span.setAttribute('data-key', key); verseText(span, runs, split); qSr(span, surah, n); span.appendChild(document.createTextNode(' '));
          span.appendChild(mark(surah, n));
          frag.appendChild(span);
          frag.appendChild(document.createTextNode(' '));
          return;
        }
        var li = el('li', 'ayah'); li.id = key; li.setAttribute('data-key', key);
        var verse = el('p', 'verse'); verseText(verse, runs, split); qSr(verse, surah, n); verse.appendChild(document.createTextNode(' '));
        verse.appendChild(mark(surah, n));
        li.appendChild(verse);
        if (tx) {
          if (tx.tl && tx.tl[i]) { var tl = el('p', 'tl', tx.tl[i]); tl.dir = 'ltr'; li.appendChild(tl); }
          if (tx.tx && tx.tx[i]) { var tr = el('p', 'txl', tx.tx[i]); tr.dir = tx.dir; li.appendChild(tr); }
        }
        frag.appendChild(li);
      });
      (asText ? flow : list).appendChild(frag);
    }
    fzWait = !paged && surahStop && layout !== 'book' && !(anchor && !(qsAtTop && anchor <= 1)) && !(ayah > 0) && fzEndComing();  
    if (!fzWait) fzFit();  
    $('prev').disabled = surah === 1;
    $('next').disabled = surah === 114;
    dlTile();  
    surahHead(s.name);
    $('scrub').setAttribute('aria-valuemax', '604');  
    store('surah', surah);
    if (playing) highlight();
    var head = layout === 'book' ? book.querySelector('.sframe[data-s="' + surah + '"], .mh[data-s="' + surah + '"]') : null;
    if (paged) {
      layoutPages();
      var p = 0, t = ayah > 0 ? ayah : anchor;
      if (ayah === -1) p = pages - 1;
      else if (t > 1 || (t === 1 && ayah > 0)) p = startPage(ayahNodes()[t - 1]);
      else if (head) p = pageOfRect(head.getBoundingClientRect());
      setPage(p, false);
    } else if (anchor && ((keep && qjIncremental()) || !(qsAtTop && anchor <= 1))) {
      var nn = qrAyah(anchor); if (nn) window.scrollBy(0, nn.getBoundingClientRect().top - anchorTop);
    } else {
      var target = ayah > 0 ? container().querySelector('[data-key="' + surah + ':' + ayah + '"]') : !paged && layout !== 'book' ? container().querySelector('[data-qr-surah="' + surah + '"]') : null;
       
      if (target) target.scrollIntoView({ block: 'start' });
      else if (head && head.closest('.mpage') !== book.firstChild) { head.scrollIntoView({ block: 'start' }); window.scrollBy(0, -56); }
      else window.scrollTo(0, 0);
    }
     
    if (!keep && ayah > 0 && !playing) { var arrive = container().querySelector('[data-key="' + surah + ':' + ayah + '"]'); if (arrive) { arrive.classList.remove('q-arrive'); void arrive.offsetWidth; arrive.classList.add('q-arrive'); setTimeout(function () { arrive.classList.remove('q-arrive'); }, 2400); } }
    if (keep && QJ.holdAnchor) QJ.holdAnchor.y = scrollY;
    if (!keep && ayah > 0 && qjIncremental()) { var initial = container().querySelector('[data-key="' + surah + ':' + ayah + '"]'); if (initial) { QJ.reading = { node: initial, key: initial.getAttribute('data-key'), top: Math.min(initial.getBoundingClientRect().top, parseFloat(getComputedStyle(initial).scrollMarginTop) || 0), y: scrollY };   QJ.holdAnchor = Object.assign({}, QJ.reading); QJ.hold = true; QJ.want = { key: QJ.reading.key, top: QJ.reading.top, at: Date.now(), epoch: qrEpoch }; } }
    showBookmark(); track(); allLabel(false);
    if (!paged) { qrLastY = window.scrollY; qrTopSoon(); requestAnimationFrame(function () { qrExtend(false); if (fzWait) { fzWait = false; fzFit(); }   }); }
    if (listening) buildSeq();
  }

   
   
  var page = 0, pages = 1, stride = 1, pageAyah = 1, GAP = 40, spOff = 0;  
  function pageOfRect(r) { var pr = pagesEl.getBoundingClientRect(); return Math.max(0, Math.floor((pr.right - r.right + 1) / stride)); }
  function firstRect(n) { var w = n.classList.contains('w') ? n : (n.querySelector('.w') || n), rs = w.getClientRects(); return rs[0] || w.getBoundingClientRect(); }
  function lastRect(n) {
    if (n.classList.contains('a') && n.closest('.mq')) { var all = n.closest('.mq').querySelectorAll('[data-key="' + n.getAttribute('data-key') + '"]'); n = all[all.length - 1]; }
    var m = n.querySelector('.mark, .qe') || n, rs = m.getClientRects(); return rs[rs.length - 1] || m.getBoundingClientRect();
  }
  function startPage(n) { return n ? pageOfRect(firstRect(n)) : 0; }
  function endPage(n) { return n ? pageOfRect(lastRect(n)) : 0; }
  function layoutPages() {
    if (!paged) return;
    var w = pagesEl.clientWidth || 300, sp2 = body.classList.contains('q-spread'); spOff = 0;
    stride = w + GAP;
    pagesEl.style.columnWidth = sp2 ? '' : w + 'px'; pagesEl.style.columnCount = sp2 ? '2' : ''; if (sp2) w = (w - GAP) / 2;  
     
    function count() { var all = container().querySelectorAll(layout === 'book' ? '.mp-no' : '[data-key]'); return all.length ? endPage(all[all.length - 1]) + 1 : 1; }
    if (layout === 'book' && book.querySelector('.mq')) {
       
      mqFit();
      for (var k3 = 0; k3 < 6 && Array.prototype.some.call(book.querySelectorAll('.mpage'), function (pg) { return pg.getClientRects().length > 1; }); k3++) { var l3 = parseFloat(book.style.getPropertyValue('--mql')) || 40; book.style.setProperty('--mql', (l3 * 0.97).toFixed(2) + 'px'); }
      pages = Math.max(1, book.querySelectorAll('.mpage').length); if (sp2) pages = Math.ceil(pages / 2);  
      return;
    }
    if (layout === 'book') {
       
       
      var want = book.children.length, H = pagesEl.clientHeight, fullest = null, most = -1;
       
      var special = [];
      Array.prototype.forEach.call(book.children, function (pg) {
        pg.style.fontSize = '';
        if (pg.classList.contains('special')) { special.push(pg); return; }
        var n = pg.textContent.length + pg.querySelectorAll('.sframe, .mp-bsm').length * 50; if (n > most) { most = n; fullest = pg; }
      });
      var chosen = Number(size.value), fs = chosen;
      function fit(pg, cap) {
        var probe = el('div', 'flow book'), copy = pg.cloneNode(true), f = cap;
        probe.style.cssText = 'position:fixed;left:0;top:-200vh;visibility:hidden;height:auto;width:' + w + 'px';
        copy.style.minHeight = '0'; copy.style.fontSize = ''; probe.appendChild(copy); body.appendChild(probe);
        probe.style.fontSize = f + 'px';
        if (probe.offsetHeight > H) {
          var lo = 12, hi = f;
          for (var it = 0; it < 7; it++) { var mid = (lo + hi) / 2; probe.style.fontSize = mid + 'px'; if (probe.offsetHeight > H) hi = mid; else lo = mid; }
          f = Math.floor(lo * 10) / 10;
        }
        body.removeChild(probe);
        return f;
      }
      if (H > 100) {
        if (fullest) fs = fit(fullest, chosen);
        special.forEach(function (pg) { var f = fit(pg, chosen); if (f !== fs) pg.style.fontSize = (f / fs) + 'em'; });
      }
      book.style.fontSize = fs + 'px';
      pages = count();
      if (pages > want) { book.style.fontSize = Math.floor(fs * 9.4) / 10 + 'px'; pages = count(); }
      if (sp2) { for (var k2 = 0; k2 < 6 && Array.prototype.some.call(book.children, function (pg) { return pg.getClientRects().length > 1; }); k2++) { fs = Math.floor(fs * 9.6) / 10; book.style.fontSize = fs + 'px'; } pages = count(); }  
      return;
    }
    fzFit();  
    pages = count();
     
    if (sp2 && pages === 1) { var lastN = container().querySelectorAll('[data-key]'), pr0 = pagesEl.getBoundingClientRect(); lastN = lastN[lastN.length - 1]; if (lastN && lastRect(lastN).left >= pr0.left + w + GAP / 2) spOff = -(w + GAP) / 2; }
  }
  function setPage(p, animate) {
    page = Math.max(0, Math.min(pages - 1, p));
    pagesEl.classList.toggle('instant', !animate);
    pagesEl.style.transform = 'translate3d(' + (page * stride + spOff) + 'px,0,0)';  
    if (!animate) { void pagesEl.offsetWidth; pagesEl.classList.remove('instant'); }
    var pg82 = q82L() !== 'ar' && !qpEn() && q82T('صفحة'); $('pg-label').dir = q82L() === 'ar' ? '' : 'auto';  
    $('pg-label').setAttribute('data-q82p', (page + 1) + '/' + pages);  
    $('pg-label').textContent = qpEn() ? 'Page ' + (page + 1) + ' of ' + pages : pg82 ? pg82 + ' ' + (page + 1) + ' / ' + pages : 'صفحة ' + toArabic(page + 1) + ' من ' + toArabic(pages);  
     
    var mqp = layout === 'book' && !!book.querySelector('.mq');
    $('pageno').hidden = !paged || mqp; body.classList.toggle('mq-paged', paged && mqp);
    if (mqp) { if (body.classList.contains('q-spread')) { mqWarm(page * 2); mqWarm(page * 2 + 1); } else mqWarm(page); }  
    $('pg-prev').disabled = page === 0 && current === 1;
    $('pg-next').disabled = page === pages - 1 && current === 114;
    var nodes = ayahNodes(); pageAyah = nodes.length;
    for (var i = 0; i < nodes.length; i++) if (startPage(nodes[i]) >= page) { pageAyah = i + 1; break; }
    track();
  }
   
  var crossing = false;
  function crossTurn(dir, render) {
    if (crossing) return; crossing = true;
    pagesEl.classList.remove('instant', 'dragging'); pagesEl.classList.add('x7');
    pagesEl.style.transform = 'translate3d(' + ((page + dir) * stride + spOff) + 'px,0,0)'; pagesEl.style.opacity = '0';
    setTimeout(function () {
      try { render(); } finally {
        pagesEl.classList.add('instant'); pagesEl.style.transform = 'translate3d(' + ((page - dir) * stride + spOff) + 'px,0,0)'; void pagesEl.offsetWidth;
        pagesEl.classList.remove('instant'); pagesEl.style.opacity = ''; pagesEl.style.transform = 'translate3d(' + (page * stride + spOff) + 'px,0,0)';
        setTimeout(function () { pagesEl.classList.remove('x7'); crossing = false; }, 260);
      }
    }, 170);
  }
  function turn(delta) {
    if (crossing) return;
    if (!paged || !data) return;
    if (hudShown && !document.documentElement.hasAttribute('data-fz-tabsnew')) setHud(false);  
    var p = page + delta;
     
    if (layout === 'book' && (p >= pages || p < 0) && book.firstChild) {
      var mp = Number((p < 0 ? book.firstChild : book.lastChild).getAttribute('data-page')) + (p < 0 ? -1 : 1);
      if (mp < 1 || mp > PAGE.length) { setPage(page, true); return; }
      var f = fromG(PAGE[mp - 1]);
      crossTurn(p < 0 ? -1 : 1, function () { history.replaceState(null, '', '#' + f[0] + (f[1] > 1 ? ':' + f[1] : '')); show(f[0], f[1] > 1 || p < 0 ? f[1] : 0); });
      return;
    }
    if (p >= pages) { if (current < 114) crossTurn(1, function () { go(current + 1); }); else setPage(page, true); return; }
    if (p < 0) { if (current > 1) crossTurn(-1, function () { history.replaceState(null, '', '#' + (current - 1)); show(current - 1, -1); }); else setPage(0, true); return; }  
    setPage(p, true);
  }
  var relayoutTimer = null;
  function relayout() {
    if (!paged || !data) return;
    clearTimeout(relayoutTimer);
    var oldPage = layout === 'book' && book.children[page * (body.classList.contains('q-spread') ? 2 : 1)], printed = oldPage && oldPage.getAttribute('data-page');
    relayoutTimer = setTimeout(function () {
      var a = tkHeld() || pageAyah;   pagesEl.classList.add('instant'); layoutPages();
      var target = printed && book.querySelector('[data-page="' + printed + '"]');
      setPage(target ? Math.floor(Array.prototype.indexOf.call(book.children, target) / (body.classList.contains('q-spread') ? 2 : 1)) : a > 1 ? startPage(ayahNodes()[a - 1]) : 0, false);
      if (layout === 'book' && !paged) mqObserve();
    }, 100);
  }
  

  var tkA = 0, tkS = 0, tkW = 0, tkUntil = 0, tkT = null, tkT2 = null, tkTry = 0;
  function tkNote() {
    if (!data) return;
    if (!tkW) tkW = innerWidth;
    if (innerWidth !== tkW || Date.now() < tkUntil || crossing || readerNavigationPending()) return;
    if (tkS === current && tkA > 0 && tkOn(qrAyah(tkA))) return;  
     
    var pn = paged && pageAyah > 0 && ayahNodes()[pageAyah - 1];
    tkA = pn && startPage(pn) === page ? pageAyah : visibleAyah(); tkS = current;
  }
  function tkOn(n, put) {
    if (!n) return false;
    if (paged) { var sp = startPage(n); return sp === page || (!put && sp < page && endPage(n) >= page); }
    var r = n.getBoundingClientRect(); return put ? r.bottom > 70 && r.top < innerHeight / 3 : r.bottom > 70 && r.top < innerHeight;
  }
  function tkHeld() { return (innerWidth !== tkW || Date.now() < tkUntil) && tkS === current && tkA > 0 ? tkA : 0; }
  function tkPin() {
    if (!tkW || !data) return;
    if (innerWidth === tkW && Date.now() >= tkUntil) return;
     
    tkUntil = Date.now() + 1700; tkTry = 0; clearTimeout(tkT); clearTimeout(tkT2);
    tkT = setTimeout(tkPut, 450); tkT2 = setTimeout(tkSettle, 1600);
  }
  function tkPut() {
    var a = tkHeld(), n = a && qrAyah(a);
    if (n && !tkOn(n, true)) { if (paged) setPage(startPage(n), false); else n.scrollIntoView({ block: 'start' }); }
  }
  function tkSettle() {
    if ((readerNavigationPending() || crossing || (!msRw() && qPagedFor(layout) !== paged)) && ++tkTry < 20) { tkUntil = Date.now() + 400; tkT2 = setTimeout(tkSettle, 250); return; }
    tkPut(); tkW = innerWidth; tkUntil = 0;
  }
  function tkFree() { if (tkUntil) { clearTimeout(tkT); clearTimeout(tkT2); tkW = innerWidth; tkUntil = 0; } }  
  ['pointerdown', 'keydown', 'wheel'].forEach(function (ev) { window.addEventListener(ev, tkFree, { capture: true, passive: true }); });
  window.addEventListener('resize', tkPin);
  window.addEventListener('orientationchange', tkPin);
  if (window.visualViewport) visualViewport.addEventListener('resize', tkPin);
  window.addEventListener('resize', function () { if (!paged && layout === 'book') mqFit(); relayout(); });
  window.addEventListener('orientationchange', function () { setTimeout(function () { mqFit(); relayout(); }, 200); });
  if (window.visualViewport) visualViewport.addEventListener('resize', function () { if (layout === 'book') { mqFit(); relayout(); } });
   
  book.addEventListener('click', function (e) {
    var b = e.target.closest('.qe'); if (!b) return;
    var k = b.parentNode.getAttribute('data-key').split(':'); e.stopPropagation(); play(Number(k[0]), Number(k[1]));
  });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', relayout);
  $('pg-next').addEventListener('click', function () { turn(1); });
  $('pg-prev').addEventListener('click', function () { turn(-1); });
  document.addEventListener('keydown', function (e) {
    if (!paged || e.target.closest('input, select, textarea') || !$('settings').hidden || !$('search').hidden || !$('contents').hidden || !$('marks').hidden) return;
    if (e.key === 'ArrowLeft') turn(1); else if (e.key === 'ArrowRight') turn(-1);
  });
   
  function goNode(n, block, smooth) {
    if (!n) return;
    if (paged) { var p = startPage(n); if (p !== page) setPage(p, true); return; }
    quietUntil = Date.now() + 900;
    if (playing && $('player').classList.contains('open')) n.style.scrollMarginBottom = Math.max(0, Math.round(innerHeight - $('player').getBoundingClientRect().top + 12)) + 'px';  
    n.scrollIntoView({ block: block || 'nearest', behavior: smooth ? 'smooth' : 'auto' });
  }

   
  function highlight() {
    document.querySelectorAll('.playing').forEach(function (n) { n.classList.remove('playing'); });
    if (!playing) return;
    nodesFor(playing[0], playing[1]).forEach(function (n) { n.classList.add('playing'); });
    if (window.FawzWordLight) window.FawzWordLight.sync();  
  }
   
  window.FawzQReader = { audio: function () { return audio; }, playing: function () { return playing; }, loaded: function () { return loaded; }, url: audioUrl, net: netUrl, hifz: function () { return hifz || msRw(); } };
  

  var phoneHold = false, phoneOpen = null;
  function announce(surah, ayah) {
    if (playing && playing[0] === surah && playing[1] === ayah) return;
    playing = [surah, ayah];
    if (!phoneHold && !paged && surah === current && !container().querySelector('[data-key="' + surah + ':' + ayah + '"]')) readerFollow(surah, ayah);
    $('now').textContent = 'سورة ' + data.surahs[surah - 1].name + ' : ' + toArabic(ayah); $('player').classList.add('open');
    highlight();
    lockScreen(surah, ayah);
    var node = container().querySelector('[data-key="' + surah + ':' + ayah + '"]');
    if (node && surah === current && !phoneHold) goNode(node, 'nearest', true);
  }
   
  var qUserPaused = true, qSysPausedAt = 0, qNatOffT = 0, qNatOn = null, qMetaAt = 0, qMediaMeta = '', qMediaActions = '', qRemoteOwner = {}, qRemoteHost = window;
  try { if (window.top.location.origin === location.origin) qRemoteHost = window.top; } catch (_) {}
  function qNat(on) { try { var pa = window.JawnaPipAudio; if (!pa && window.top !== window) pa = window.top.JawnaPipAudio; if (pa && pa.hold) pa.hold('quran', !!on); } catch (_) {}   
    on = !!on && !window.JawnaRoomVoiceNative && !(navigator.audioSession && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))); if (qNatOn === on) return;  
    var c = window.JawnaNativeCalls || {}, h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.jawnaRoomAudio;
    try { if (h && (+c.listen >= 1 || +window.JawnaListenNative >= 1)) { h.postMessage({ type: 'listen', on: on }); qNatOn = on; } } catch (_) {}
  }
  function startPending() { return changingTrack || (phoneAudio && phoneAudio.starting()); }
  function qPauseUser() {
    qUserPaused = true; qSysPausedAt = 0; clearTimeout(qNatOffT);
    if (startPending()) {
       
      if (phoneAudio) phoneAudio.stop();
      changingTrack = false; loaded = timings = pendingAyah = null; ldBusy(false); playIcon(false); nowMsg('');
    }
    audio.pause(); qNat(false); qMedia(true);
  }
  function qPauseSystem() {
    clearTimeout(qNatOffT);
    if (qUserPaused || !playing || audio.src === silent || audio.ended) { qNat(false); return; }
    qSysPausedAt = qSysPausedAt || Date.now();
    qNatOffT = setTimeout(function () { if (audio.paused) qNat(false); }, Math.max(0, 600000 - (Date.now() - qSysPausedAt)));
  }
  function qSeek(t) { if (!playing || !isFinite(t)) return; listenFrom = 0; try { audio.currentTime = Math.max(0, Math.min(+t, isFinite(audio.duration) ? audio.duration : +t)); } catch (_) {} qMedia(true); }
  function qRemote(d) {
    if (!playing || !d) return;
    if (d.a === 'pause') qPauseUser();
    else if (d.a === 'play') {
      if (startPending()) return;
      if (failed) { retried = false; retry(); return; }
      if (!loaded || repeatNeedsTimes()) { playReciter(); return; }
      if (listening) micStop();
      qUserPaused = false; qSysPausedAt = 0; clearTimeout(qNatOffT); audio.play().catch(function () {});
    }
    else if (d.a === 'toggle') togglePlay();
    else if (d.a === 'next') step(1); else if (d.a === 'prev') step(-1);
    else if (d.a === 'seek') qSeek(d.t); else if (d.a === 'back') qSeek(audio.currentTime - 15); else if (d.a === 'fwd') qSeek(audio.currentTime + 15);
    else if (d.a === 'stop') stop();
  }
  function qNativeRemote(e) { if (qRemoteHost.JawnaListenRemoteOwner === qRemoteOwner) qRemote(e.detail); }
  qRemoteHost.addEventListener('jawna-listen-remote', qNativeRemote);
  if (qRemoteHost !== window) window.addEventListener('jawna-listen-remote', qNativeRemote);
  window.addEventListener('jawna-audio-resume', function () {
    if (!qSysPausedAt || Date.now() - qSysPausedAt > 1800000 || qUserPaused || !playing || !audio.paused || audio.ended || audio.src === silent) return;
    qNat(true); audio.play().catch(qPauseSystem);
  });
  function qMedia(force) {
    if (phoneAudio) return;
    if (!playing || !data || audio.src === silent) return;
    var title = 'سورة ' + data.surahs[playing[0] - 1].name + ' · الآية ' + playing[1]  , artist = reciter.options[reciter.selectedIndex].text;
    var appNm = (window.JawnaSettings && JawnaSettings.APP_NAME) || 'المطوع', album = 'القرآن الكريم · ' + appNm;
    if (qTxtEn()) { title = qTx('سورة ' + data.surahs[playing[0] - 1].name, 'Surah ' + searchNames[playing[0] - 1]) + ' · ' + qTx('الآية', 'Ayah') + ' ' + playing[1]; album = qTx('القرآن الكريم', 'The Noble Quran') + ' · ' + qTx(appNm, 'Al Mutawwa'); }  
    var qArtL = window.FawzReciterArt ? window.FawzReciterArt(reciter.value) : null  , art = qArtL ? qArtL[qArtL.length - 1].src : location.origin + '/app-icon-512.png', on = !qUserPaused && !audio.paused && !audio.ended, dur = isFinite(audio.duration) ? audio.duration : 0, pos = audio.currentTime || 0;
    if (on) { clearTimeout(qNatOffT); qNat(true); }  
    var hasNext = playing[0] < 114 || playing[1] < qCount(114), hasPrev = playing[0] > 1 || playing[1] > 1;
    var M = navigator.mediaSession, md = { title: title, artist: artist, album: album, artwork: qArtL || [96, 192, 256, 512].map(function (n) { return { src: art, sizes: n + 'x' + n }; }) }, k = JSON.stringify(md);
    if (M) {
      try { if (qMediaMeta !== k && window.MediaMetadata) { M.metadata = new MediaMetadata(md); qMediaMeta = k; } M.playbackState = on ? 'playing' : 'paused'; } catch (_) {}
      try { if (M.setPositionState) M.setPositionState(dur > 0 ? { duration: dur, position: Math.min(dur, Math.max(0, pos)), playbackRate: audio.playbackRate || 1 } : undefined); } catch (_) {}
      if (qMediaActions !== 'on') { qMediaActions = 'on';
        [['play', 'play'], ['pause', 'pause'], ['stop', 'stop'], ['nexttrack', 'next'], ['previoustrack', 'prev'], ['seekto', 'seek'], ['seekbackward', 'back'], ['seekforward', 'fwd']].forEach(function (h) {
          try { M.setActionHandler(h[0], function (d) { qRemote({ a: h[1], t: d && d.seekTime }); }); } catch (_) {}
        });
      }
    }
    var c = window.JawnaNativeCalls || {}, h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.jawnaRoomAudio, now = Date.now();
    if (!h || !(+c.listen >= 2 || +window.JawnaListenNative >= 2) || (!force && (!on || now - qMetaAt < 5000))) return;
    if (!on && qRemoteHost.JawnaListenRemoteOwner && qRemoteHost.JawnaListenRemoteOwner !== qRemoteOwner) return;
    try { h.postMessage({ type: 'listenMeta', title: title, artist: artist, art: /^https:\/\//.test(art) ? art : '', dur: dur, pos: pos, rate: audio.playbackRate || 1, playing: on, hasNext: hasNext, hasPrev: hasPrev }); qMetaAt = now; if (on) qRemoteHost.JawnaListenRemoteOwner = qRemoteOwner; } catch (_) {}
  }
  function qClearMedia() {
    if (phoneAudio) return;
    var M = navigator.mediaSession; qMediaMeta = qMediaActions = '';
    if (qRemoteHost.JawnaListenRemoteOwner === qRemoteOwner) qRemoteHost.JawnaListenRemoteOwner = null;
    if (!M) return;
    try { M.metadata = null; M.playbackState = 'none'; if (M.setPositionState) M.setPositionState(); } catch (_) {}
    ['play', 'pause', 'stop', 'nexttrack', 'previoustrack', 'seekto', 'seekbackward', 'seekforward'].forEach(function (a) { try { M.setActionHandler(a, null); } catch (_) {} });
  }
  audio.addEventListener('playing', function () {
    if (audio.src === silent || !playing || audio.paused) return;
    if (listening) micStop();  
    qUserPaused = false; qSysPausedAt = 0; clearTimeout(qNatOffT); qNat(true); qMedia(true); });
  audio.addEventListener('pause', function () { if (audio.src === silent) return; qPauseSystem(); qMedia(true); });
  audio.addEventListener('ended', function () { if (audio.src === silent) return; qSysPausedAt = 0; clearTimeout(qNatOffT); qNatOffT = setTimeout(function () { if (audio.paused) qNat(false); }, 5000);   qMedia(true); });
  ['loadedmetadata', 'seeked', 'ratechange'].forEach(function (a) { audio.addEventListener(a, function () { qMedia(true); }); });
  audio.addEventListener('timeupdate', function () { qMedia(false); });
   
  function lockScreen(surah, ayah) {
    qMedia(false);  
  }
  function ayahAt(ms) {
    if (!timings || !timings.length) return 1;
    for (var i = timings.length - 1; i >= 0; i--) if (ms >= timings[i][0]) return i + 1;
    return 1;
  }
  function seekTo(ayah) {
     
    var t = ayah <= 1 || !timings || !timings[ayah - 1] ? 0 : timings[ayah - 1][0] / 1000;
     
     
    if (!phoneAudio) listenFrom = t;
    try { audio.currentTime = t; } catch (_) {}
  }
   
  var loadT = null, failed = false, retried = false, ldFresh = false;
  function nowBase() { return playing && data ? 'سورة ' + data.surahs[playing[0] - 1].name + ' : ' + toArabic(playing[1]) : ''; }
  var ldSaid = false;  
  function nowMsg(t, en) {
    ldSaid = false;
    var label = nowBase();
    if (en && playing) {
      var name = data.surahs[playing[0] - 1].name;
      if (qTxtEn()) {
        label = qTx('سورة ' + name, searchNames[playing[0] - 1]) + ': ' + playing[1];
        t = qTx(t, en);
      } else label = name + ': ' + toArabic(playing[1]);
    }
    $('now').textContent = label + (t ? ' · ' + t : '');
  }
  var lastTick = null, watching = false;
  function ldTimeout() {
    if (!phoneAudio && !changingTrack && audio.paused) return;  
    loadT = null;
    if (!playing || (!audio.paused && audio.readyState >= 3)) return;
     
    if (!phoneAudio && !audio.seeking && audio.readyState === 2 && lastTick != null && audio.currentTime > lastTick) {
      lastTick = audio.currentTime;
      ldProgress(); return;
    }
    failed = true; qPauseUser(); ldBusy(false); playIcon(false);
    nowMsg('التحميل بطيء. اضغط ▶ لإعادة المحاولة', 'Slow loading. Tap ▶ to retry');
  }
  function ldBusy(on, quiet) {
    watching = false;
    clearTimeout(loadT); loadT = on ? setTimeout(ldTimeout, 15000) : null;
    $('player').classList.toggle('is-loading', !!on);
    if (!on) return;
    lastTick = null;
    if (!quiet) { nowMsg('جارٍ التحميل…'); ldSaid = true; }
  }
  function ldReady() {
    var was = $('player').classList.contains('is-loading');
    ldBusy(false); failed = false; retried = false;
    if (was && playing && ldSaid) nowMsg('');
  }
  function ldProgress() {
     
     
    if (watching && audio.readyState === 2) clearTimeout(loadT);
    else ldReady();
    if (audio.readyState === 2) { watching = true; loadT = setTimeout(ldTimeout, 15000); }
  }
  function retry() { if (!playing) return; var at = playing; failed = false; ldFresh = loaded ? 'audio' : 'timings'; loaded = null; play(at[0], at[1], phoneHold === 'listen'); }
  

  var qPreT = {}, qPreTk = [], qPreA = null, qWarmT = 0, QPRE_MAX = 6e6, QPRE_LEAD = 60;
  function qSaveData() { try { return !!(navigator.connection && navigator.connection.saveData); } catch (_) { return false; } }
  function qTimings(who, surah, nat, fresh) {
    var key = who + '/' + surah;
    if (!fresh && qPreT[key]) return Promise.resolve(qPreT[key]);
    var url = nat ? naPath(who, surah, 'json') : audioUrl(surah, who, 'json');
     
    return (nat && !fresh ? natTimes(who, surah) : fetchJSON(url, fresh)).then(function (t) {
      var v = t.timings;
      if (!Array.isArray(v) || !v.every(function (row) {
        return Array.isArray(row) && Number.isFinite(row[0]) && Number.isFinite(row[1]) && row[0] >= 0 && row[1] > row[0];
      })) return null;
      if (!v.length) return v;
      if (!qPreT[key]) { qPreTk.push(key); if (qPreTk.length > 12) delete qPreT[qPreTk.shift()]; }
      qPreT[key] = v; return v;
    });
  }
  function qWarmSoon() {
    clearTimeout(qWarmT);
    qWarmT = setTimeout(function () {
      if (playing || !data || !current || document.hidden) return;
      var who = reciter.value; if (!who || qPreT[who + '/' + current]) return;
      qTimings(who, current, !!(NA && dlNat[who] && dlNat[who][current])).catch(function () {});
    }, 1200);
  }
  function qPreDrop() { var p = qPreA; qPreA = null; if (!p) return; try { p.ctl && p.ctl.abort(); } catch (_) {} if (p.url) URL.revokeObjectURL(p.url); }
  function qPreNext() {
    if (phoneAudio || !playing || repeat || qList || !loaded || audio.src === silent || !(audio.duration > 0) || audio.paused) return;
    if (audio.duration - audio.currentTime > QPRE_LEAD) return;
    var cur = loaded.split('/'), who = cur[0], s = Number(cur[1]) + 1;
    if (s > 114 || who !== reciter.value) return;
    var key = who + '/' + s; if (qPreA && qPreA.key === key) return;
    qPreDrop();
    var nat = !!(NA && dlNat[who] && dlNat[who][s]);
    qTimings(who, s, nat).catch(function () {});
    if (nat || qSaveData() || !window.fetch || !window.AbortController) return;
    var url = audioUrl(s, who), p = qPreA = { key: key, ctl: new AbortController(), url: null };
    (window.caches ? caches.open(CACHE).then(function (c) { return c.match(url); }).catch(function () {}) : Promise.resolve()).then(function (hit) {
      if (hit || qPreA !== p) { if (qPreA === p) qPreA = null; return; }  
      return fetch(netUrl(url), { signal: p.ctl.signal }).then(function (r) {
        if (!r.ok || +(r.headers.get('content-length') || QPRE_MAX + 1) > QPRE_MAX) { p.ctl.abort(); throw new Error('big'); }
        return r.blob();
      }).then(function (b) { if (qPreA === p) p.url = URL.createObjectURL(b); });
    }).catch(function () { if (qPreA === p) qPreA = null; });
  }
  audio.addEventListener('timeupdate', qPreNext);
  reciter.addEventListener('change', function () { qPreDrop(); });
   
  var loadSerial = 0, changingTrack = false, loadingTimes = null;
  function loadSurah(surah, who, requiredAyah) {
    var url = audioUrl(surah, who), key = who + '/' + surah, serial = ++loadSerial;
    function stale() { return serial !== loadSerial || loaded !== key; }
    var fresh = ldFresh; ldFresh = false;
    if (loaded !== key) loadingTimes = null;
    loaded = key; timings = null;
    var nat = !!(NA && dlNat[who] && dlNat[who][surah]);  
     
     
     
    if (!loadingTimes) loadingTimes = qTimings(who, surah, nat, fresh === 'timings').catch(function () { return null; });
    var timing = loadingTimes.then(function (t) {
      if (!stale()) { loadingTimes = null; timings = t; }
    });
    function loadError() {
      if (stale()) return new Error('stale');
      if (requiredAyah && !(timings && !timings.length) && (!timings || !timings[requiredAyah - 1])) return new Error('timings');  
    }
    if (phoneAudio) {
      phoneAudio.track(who, surah);
      audio.playbackRate = RATES[rate];
      if (phoneAudio.label && NA && !nat && dlIs(who, surah) && !dlCur) naSave(who, surah, function () {}).catch(function () {});  
      var ready = requiredAyah ? timing : Promise.race([timing, new Promise(function (ok) { setTimeout(ok, 5000); })]);
      return ready.then(function () { var error = loadError(); if (error) throw error; });
    }
    var skip = fresh === 'audio';
    var pre = qPreA; if (pre && (pre.key !== key || !pre.url || skip)) { qPreDrop(); pre = null; }  
    if (pre) qPreA = null;
    var src = nat ? Promise.resolve(naPath(who, surah)) : pre ? Promise.resolve(pre.url) : !window.caches || skip ? Promise.resolve(netUrl(url)) : caches.open(CACHE).then(function (c) { return c.match(url); }).then(function (hit) {
      return hit ? hit.blob().then(function (b) { return URL.createObjectURL(b); }) : netUrl(url);
    }).catch(function () { return netUrl(url); });
    return Promise.all([src, requiredAyah ? timing : null]).then(function (r) {
      var error = loadError();
      if (error) {
        if (r[0].indexOf('blob:') === 0) URL.revokeObjectURL(r[0]);
        throw error;
      }
      if (blob) URL.revokeObjectURL(blob);
      blob = r[0].indexOf('blob:') === 0 ? r[0] : null;
      audio.src = r[0]; audio.playbackRate = RATES[rate];
    });
  }
   
  if (phoneAudio && phoneAudio.label) phoneAudio.meta = function () {
    var en = qTxtEn(), appNm = (window.JawnaSettings && JawnaSettings.APP_NAME) || 'المطوع', art = window.FawzReciterArt ? window.FawzReciterArt(reciter.value) : null;
    return {
      titles: data ? data.surahs.map(function (x, i) { return en ? qTx('سورة ' + x.name, 'Surah ' + searchNames[i]) : 'سورة ' + x.name; }) : [],
      ayah: qTx('الآية', 'Ayah'), artist: reciter.selectedIndex < 0 ? '' : reciter.options[reciter.selectedIndex].text,
      album: qTx('القرآن الكريم', 'The Noble Quran') + ' · ' + (en ? qTx(appNm, 'Al Mutawwa') : appNm), art: art ? art[art.length - 1].src : ''
    };
  };
  function followPhoneTrack(who, surah) {
    if (!who) { loaded = null; playing = null; phoneHold = false; highlight(); playIcon(false); return; }
    if (!data) return;
     
    if (!loaded) phoneHold = audio.paused ? 'paused' : !!phoneOpen && (current !== phoneOpen.surah || (!!phoneOpen.hash && phoneOpen.hash !== '#' + surah));
    else if (phoneHold === 'paused' && playing && playing[0] === current) phoneHold = false;  
    if (phoneHold && !loaded) { setHud(true); quietUntil = Date.now() + 1200; }  
    var key = who + '/' + surah, nat = !!(NA && dlNat[who] && dlNat[who][surah]);
    loaded = key; pendingAyah = timings = null;
    reciter.value = who; showReciter();
    var ri = RATES.indexOf(audio.playbackRate); if (ri >= 0 && ri !== rate) { rate = ri; $('rate').textContent = RATES[ri] + '×'; }  
    if (surah !== current && !phoneHold) readerFollow(surah, 0);
    announce(surah, 1);
    if (phoneAudio.label) phoneAudio.label();
    (nat ? natTimes(who, surah) : fetchJSON(audioUrl(surah, who, 'json'))).then(function (t) {
      if (loaded !== key) return;
      timings = t.timings;
      announce(surah, ayahAt(audio.currentTime * 1000));
      audio.dispatchEvent(new Event('timeupdate'));  
      phoneRepeat();
    }).catch(function () {});
  }
  function phoneRepeat() {
    if (phoneAudio) phoneAudio.loop(repeat && playing && timings ? timings[playing[1] - 1] : null);
  }
  function fetchJSON(url, fresh) {
    var cached = !fresh && window.caches ? caches.open(CACHE).then(function (c) { return c.match(url); }).catch(function () {}) : Promise.resolve();
    return cached.then(function (hit) { return hit || fetch(netUrl(url)); }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
   
  function natTimes(who, surah) {
    var url = naPath(who, surah, 'json');
    if (!TV[who + '/' + surah] || !window.caches) return fetchJSON(url);
    return caches.open(CACHE).then(function (c) { return c.match(audioUrl(surah, who, 'json')); }).then(function (hit) { return hit ? hit.json() : null; }).catch(function () { return null; })
      .then(function (t) { return t || fetchJSON(url); });
  }
   
  function unlock() {
    if (phoneAudio) return;
    if (unlocked) return; unlocked = true;
    var n = 800, b = new DataView(new ArrayBuffer(44 + n));
    [[0, 'RIFF'], [8, 'WAVEfmt '], [36, 'data']].forEach(function (w) { for (var i = 0; i < w[1].length; i++) b.setUint8(w[0] + i, w[1].charCodeAt(i)); });
    b.setUint32(4, 36 + n, true); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
    b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); b.setUint32(40, n, true);
    for (var i = 0; i < n; i++) b.setUint8(44 + i, 128);
    if (audio.getAttribute('src')) return;
    silent = URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' }));
    audio.src = silent;
    var r = audio.play(); if (r) r.catch(function () {});
  }
  var qList = null;  
  function qListNext(s, a) { if (!qList) return false; if (qList.keys[qList.i] === s + ':' + a) return false; qList.i++; if (qList.i >= qList.keys.length) { qList = null; stop(); return true; } var k = qList.keys[qList.i].split(':').map(Number); if (k[0] !== current) readerFollow(k[0], 0); play(k[0], k[1]); return true; }
   
  var NO_FILE = { m300: [79], q65: [5], q26: [6, 33] };
  function noFile(who, s) { return !!NO_FILE[who] && NO_FILE[who].indexOf(Number(s)) >= 0; }
  function playFailMsg(ar, en) {
    if (playing && noFile(reciter.value, playing[0])) nowMsg('هذه السورة غير متوفرة بصوت هذا القارئ', 'Not available from this reciter');
    else nowMsg(ar, en);
  }
  function wholeSurahOnly(who) { return RECITERS.some(function (r) { return r[0] === who && !r[3]; }); }
  function repeatNeedsTimes() {
    return repeat && playing && !(timings && timings[playing[1] - 1]) && !wholeSurahOnly(reciter.value) && !(timings && !timings.length);
  }
  function play(surah, ayah, keepReading) {
    if (listening) micStop();
    qUserPaused = false; qSysPausedAt = 0; clearTimeout(qNatOffT);   phoneHold = keepReading ? 'listen' : false; listenFrom = 0;  
    var who = reciter.value, whole = wholeSurahOnly(who);
    var required = !whole && (ayah > 1 || repeat || qList) ? ayah : 0;
    var fromStart = whole && ayah > 1;
    if (fromStart) ayah = 1;
    unlock();
    announce(surah, ayah);
    if (fromStart) nowMsg('هذا القارئ يبدأ من أول السورة', 'Full surah only');
    if (!startPending() && pendingAyah == null && loaded === who + '/' + surah && audio.getAttribute('src') &&
        !failed && (!required || (timings && timings[required - 1]))) {
      seekTo(ayah); audio.play().then(phoneRepeat).catch(function () {});
      return;
    }
     
    if (!phoneAudio && audio.src && audio.src !== silent) dropAudio();
    pendingAyah = null; changingTrack = true; failed = false; playIcon(true);
    ldBusy(true, fromStart);
    loadSurah(surah, who, required).then(function () {
      changingTrack = false;
      if (qUserPaused || !playing) return;  
      if (required && timings && !timings.length) { if (ayah > 1) { ayah = 1; announce(surah, 1); nowMsg('هذا القارئ يبدأ من أول السورة', 'Full surah only'); } qList = null; }
      if (phoneAudio) seekTo(ayah);
      else pendingAyah = ayah;
      audio.play().catch(function (e) { if (e && e.name === 'NotAllowedError') { ldBusy(false); failed = true; playIcon(false); nowMsg('اضغط ▶ للتشغيل'); } });
    }).catch(function (e) {
      if (e && e.message === 'stale') return;
      if (audio.src === silent) audio.pause();
      changingTrack = false; loaded = timings = null; ldBusy(false); failed = true; playIcon(false);
      playFailMsg('تعذر تحميل التلاوة. اضغط ▶ لإعادة المحاولة', 'Load failed. Tap ▶ to retry');
    });
  }
  audio.addEventListener('loadedmetadata', function () {
    if (pendingAyah == null) return;
    var ayah = pendingAyah; pendingAyah = null;
    seekTo(ayah);
  });
  var listenFrom = 0;
  function checkListeningStart() {
    if (!listenFrom || !playing || audio.paused || audio.seeking || audio.readyState < 2) return;
     
     
    if (audio.currentTime < listenFrom && audio.currentTime + 0.05 >= listenFrom) return;
    var start = listenFrom; listenFrom = 0;
    if (audio.currentTime >= start) return;
     
    qPauseUser(); dropAudio(); loaded = timings = null; ldBusy(false); playIcon(false);
    nowMsg('تعذر تحميل التلاوة. اضغط ▶ لإعادة المحاولة', 'Load failed. Tap ▶ to retry');
  }
  audio.addEventListener('timeupdate', checkListeningStart);
  audio.addEventListener('seeked', checkListeningStart);
   
   
  function resetTick() { lastTick = null; }
  audio.addEventListener('seeking', resetTick);
  audio.addEventListener('emptied', resetTick);
   
  audio.addEventListener('timeupdate', function () {
    if (!playing || !loaded || audio.src === silent || audio.seeking || pendingAyah != null || listenFrom || audio.readyState < 2) return;
     
    if (phoneAudio && qList && qUserPaused) return;
    if (!phoneAudio) {
      if (audio.paused || changingTrack) return;
      var advanced = lastTick != null && audio.currentTime > lastTick;
      lastTick = audio.currentTime;
      if (!advanced && audio.readyState === 2) return;
      if (advanced && loadT != null) ldProgress();
    }
    if (!timings) return;
    var ms = audio.currentTime * 1000, surah = Number(loaded.split('/')[1]);
    if (!phoneAudio && repeat && timings[playing[1] - 1] && ms >= timings[playing[1] - 1][1] - 120) { seekTo(playing[1]); return; }
    var ayah = ayahAt(ms);
    if (ayah !== playing[1] || surah !== playing[0]) { if (qListNext(surah, ayah)) return; announce(surah, ayah); }
  });
   
   
  var listenKey = 'lastListen.audio', heardSurah = 0, heardAyah = 0, listenMember = '';
  var listenRestoring = !!phoneAudio, openedOffline = !navigator.onLine, listenStale = false;
  function listenOwner() {
    if (listenStale) return null;
    try {
      var owner = localStorage.getItem('fawz.sync.activeMember') || '';
      if (localStorage.getItem('fawz.sync.restoreMember') || (listenMember && listenMember !== owner)) return null;
       
       
      var acct = JSON.parse(localStorage.getItem('fawz.acct.v1') || '{}');
      if (!owner) return acct.in || localStorage.getItem('jawna.lab.xsync') === '1' ? null : '';
      if (acct.in === false) return null;
      listenMember = owner;
      var signed = window.JawnaXSync && JawnaXSync.status().signedIn;
      if (signed === true || (signed == null && openedOffline && !navigator.onLine && acct.in === true)) return owner;
    } catch (_) {}
    return null;
  }
  function rememberListening() {
     
    if (listenFrom || !playing || qList || !timings || !timings.length || pendingAyah != null || startPending() ||
        audio.paused || audio.src === silent || audio.seeking || audio.readyState < 2) return;
     
     
    var s = playing[0], a = audio.readyState === 2 ? ayahAt(audio.currentTime * 1000) : playing[1];
    if ((s === heardSurah && a === heardAyah) || !timings[a - 1]) return;
    heardSurah = s; heardAyah = a;
    var owner = listenOwner();
    if (owner == null) return;
    store(listenKey, JSON.stringify({ s: s, a: a, owner: owner }));
  }
  audio.addEventListener('playing', rememberListening);
  audio.addEventListener('timeupdate', rememberListening);
  function listeningPlace() {
    var r = data && readJSON(listenKey, null);
    if (!r || !Number.isInteger(r.s) || r.s < 1 || r.s > 114 || !Number.isInteger(r.a) ||
        r.a < 1 || r.a > qCount(r.s) || r.owner == null || r.owner !== listenOwner() ||
        wholeSurahOnly(reciter.value) || (!navigator.onLine && !dlIs(reciter.value, r.s))) return null;
    return r;
  }
   
   
  var listenTap = null;
  $('player').addEventListener('click', function (e) {
    var tap = listenTap; listenTap = null;
    if (tap && e.detail && e.timeStamp - tap.t < 300 &&
        Math.abs(e.clientX - tap.x) < 18 && Math.abs(e.clientY - tap.y) < 18) {
      e.preventDefault(); e.stopPropagation();
    }
  }, true);
  function showListening() {
    if (!data || playing || listenRestoring) return;
    var player = $('player'), r = listeningPlace(), b = $('listen-again');
    player.classList.toggle('has-listen', !!r);
    if (!r) { if (b) b.remove(); return; }
     
    if (b && b.dataset.place !== r.s + ':' + r.a) { b.remove(); b = null; }
    if (!b) {
      b = el('button'); b.type = 'button'; b.id = 'listen-again'; b.setAttribute('data-no-i18n', '');
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4v16l14-8z"/></svg><span></span><bdi></bdi>';
      b.addEventListener('click', function (e) {
        var place = listeningPlace();
        if (playing || !place || place.s + ':' + place.a !== b.dataset.place) { showListening(); return; }
        if (e.detail) listenTap = { t: e.timeStamp, x: e.clientX, y: e.clientY };
        play(place.s, place.a, true);
        if (!e.detail) $('toggle-big').focus({ preventScroll: true });
      });
      player.appendChild(b);
    }
    var name = data.surahs[r.s - 1].name, label = 'تابع الاستماع', number = toArabic(r.a);
    if (qTxtEn()) {
      label = qT84('استماع للآية', qFontEnglish ? 'Resume listening' : '');
      name = qT84('سورة ' + name, qFontEnglish ? searchNames[r.s - 1] : String(r.s));
      number = String(r.a);
    }
    var ref = name + (label ? ' ·\u00a0' : ':') + number;
    b.dataset.place = r.s + ':' + r.a;
    if (b.querySelector('span').textContent !== label) b.querySelector('span').textContent = label;
    if (b.lastChild.textContent !== ref) b.lastChild.textContent = ref;
  }
  ['pageshow', 'online', 'offline', 'jawna:i18n-ready', 'jawna-xsync-status', 'fawz-account'].forEach(function (event) {
    window.addEventListener(event, showListening);
  });
  window.addEventListener('storage', function (e) {
     
     
    if (!e.key || (e.key === 'fawz.acct.v1' && e.oldValue) ||
        e.key === 'fawz.sync.activeMember' || e.key === 'fawz.sync.restoreMember') listenStale = true;
    if (!e.key || e.key === 'jawna.quran.' + listenKey || e.key === 'fawz.acct.v1' ||
        e.key === 'fawz.sync.activeMember' || e.key === 'fawz.sync.restoreMember') showListening();
  });
  function clock(ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  audio.addEventListener('timeupdate', function () {
    if (playing && timings && !timings.length && audio.duration > 0) {   $('t-el').textContent = clock(audio.currentTime * 1000); $('t-left').textContent = '-' + clock((audio.duration - audio.currentTime) * 1000); $('pl-fill').style.width = Math.min(100, audio.currentTime / audio.duration * 100) + '%'; return; }
    if (!playing || !timings || !timings[playing[1] - 1]) return;
    var t = timings[playing[1] - 1], from = playing[1] === 1 ? 0 : t[0], ms = audio.currentTime * 1000, len = Math.max(1, t[1] - from);
    $('t-el').textContent = clock(ms - from); $('t-left').textContent = '-' + clock(t[1] - ms);
    $('pl-fill').style.width = Math.min(100, Math.max(0, (ms - from) / len * 100)) + '%';
  });
  audio.addEventListener('ended', function () {
     
    if (!playing || audio.src === silent || qUserPaused) return;
    if (repeat) { seekTo(playing[1]); audio.play().catch(function () {}); return; }
    if (qListNext(0, 0)) return;  
    var surah = Number(loaded.split('/')[1]);
    if (surah === 114) { stop(); return; }
    while (surah < 113 && noFile(reciter.value, surah + 1)) surah++;  
    if (phoneHold !== 'listen') readerFollow(surah + 1, 0);
    play(surah + 1, 1, phoneHold === 'listen');
  });
  function step(delta) {
    if (!playing) return;
    var s = playing[0], a = playing[1] + delta;
    if (a < 1) { if (s === 1) return; s -= 1; a = qCount(s); }
    else if (a > qCount(s)) { if (s === 114) { stop(); return; } s += 1; a = 1; }
    if (s !== current && phoneHold !== 'listen') readerFollow(s, 0);
    play(s, a, phoneHold === 'listen');
  }
  function playIcon(on) { $('player').classList.toggle('is-playing', on); ['toggle', 'toggle-big'].forEach(function (id) { $(id).setAttribute('aria-label', on ? 'إيقاف مؤقت' : 'تشغيل'); }); }
  function stop() { qList = null; ldBusy(false); failed = false; qPauseUser(); if (phoneAudio) phoneAudio.stop(); playing = null; qClearMedia(); highlight(); playIcon(false); }  
  audio.addEventListener('play', function () { playIcon(true); });
  audio.addEventListener('playing', function () { if (audio.src === silent) return; if (phoneAudio && repeat) phoneRepeat(); ldReady(); });
  audio.addEventListener('waiting', function () { if (playing && audio.src !== silent && !audio.paused) ldBusy(true, true); });
  window.addEventListener('online', function () { if (failed && playing && !qUserPaused) retry(); });
  audio.addEventListener('pause', function () {
    if (changingTrack) return;
    playIcon(false);
    if (!phoneAudio && audio.paused && loadT != null) {
      ldBusy(false);
      if (playing && ldSaid) nowMsg('');
    }
  });
  audio.addEventListener('error', function () { if (!audio.getAttribute('src') || audio.src === silent) return;   if (playing && !retried && !qUserPaused) { retried = true; retry(); return; } ldBusy(false); failed = true; playIcon(false); if (playing) playFailMsg('تعذر تشغيل الصوت. اضغط ▶ لإعادة المحاولة', 'Playback failed. Tap ▶ to retry'); });
  function togglePlay() { if (failed && playing) { retried = false; retry(); return; }   if (!playing) { if (data) play(current, visibleAyah()); return; } if (audio.paused && !startPending()) { if (playing[0] === current && phoneHold !== 'listen') phoneHold = false;   qRemote({ a: 'play' }); } else qPauseUser(); }  
  $('toggle').addEventListener('click', togglePlay);
  $('toggle-big').addEventListener('click', togglePlay);
  $('back').addEventListener('click', function () { step(-1); });
  $('fwd').addEventListener('click', function () { step(1); });
   
  if ($('settings') && $('settings').querySelector('.psheet-head')) {
    (function () {
      var field = document.createElement('label');
      var title = document.createElement('span'), select = document.createElement('select');
      var english = window.JawnaSettings && JawnaSettings.lang() !== 'ar';
      var storageKey = 'fawz.preview.sleepDeadline', deadline = 0, tick = 0;
      var lg80 = 'ar'; try { lg80 = JawnaSettings.lang() || 'ar'; } catch (_) {}  
      var off = lg80 === 'en' ? 'Off' : english ? qT84('إيقاف (مؤقت النوم)', qTx('معطّل', 'Off')) : 'إيقاف';  
      var minL = function (m) { if (lg80 === 'en') return m + ' min'; if (!english) return m + ' دقيقة'; try { return new Intl.NumberFormat(lg80, { style: 'unit', unit: 'minute', unitDisplay: 'short' }).format(m); } catch (e) { return m + ' min'; } };
      var formatter; try { formatter = new Intl.DateTimeFormat(english ? lg80 : 'ar', { hour:'numeric', minute:'2-digit' }); } catch (_) { formatter = new Intl.DateTimeFormat('en', { hour:'numeric', minute:'2-digit' }); }
      field.className = 'q-sleep-timer'; field.setAttribute('data-stab', 'read');  
      title.textContent = english ? qTx('مؤقت النوم', 'Sleep timer') : 'مؤقت النوم';
      select.id = 'q-sleep-duration';
      select.setAttribute('aria-label', title.textContent);
      [0,5,15,30,60].forEach(function (minutes) {
        var option = document.createElement('option');
        option.value = String(minutes);
        option.textContent = minutes === 0 ? off : minL(minutes); if (english) option.setAttribute('data-no-i18n', '');
        select.appendChild(option);
      });
      if (english && lg80 !== 'en') try { JawnaSettings.whenI18nReady().then(function () { var o0 = select.options[0], v84 = qT84('إيقاف (مؤقت النوم)', ''); if (o0 && v84) o0.textContent = v84; }); } catch (_) {}
      var rr = $('reader-reciter');  
      if (rr && rr.parentElement) { field.className = 'ig-row q-sleep-timer q-sleep-in'; title.className = 'ig-label'; var ic = document.createElement('i'); ic.className = 'ic'; ic.style.setProperty('--ic', '#5856d6'); ic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'; field.append(ic, title, select); rr.after(field); }
      else { field.append(title, select); $('settings').querySelector('.psheet-head').after(field); }

      function save(minutes, end) {
        try {
          if (end) sessionStorage.setItem(storageKey, JSON.stringify({ minutes:minutes, end:end }));
          else sessionStorage.removeItem(storageKey);
        } catch (_) {}
      }
      function check() {
        clearTimeout(tick);
        if (!deadline) return;
        var remaining = deadline - Date.now();
        if (remaining > 0) { tick = setTimeout(check, remaining); return; }
        deadline = 0;
        save(0, 0);
        select.value = '0';
        title.textContent = english ? qTx('انتهى مؤقت النوم', 'Sleep timer ended') : 'انتهى مؤقت النوم';
        qPauseUser();
        playIcon(false);
      }
      function set(minutes, end) {
        deadline = end;
        if (phoneAudio && phoneAudio.sleep) phoneAudio.sleep(end);
        select.value = String(minutes);
        title.textContent = end
          ? (lg80 === 'en' ? 'Pause at ' + formatter.format(new Date(end)) : english ? qTx('مؤقت النوم', 'Sleep timer') + ' · ' + formatter.format(new Date(end)) : 'إيقاف عند ' + formatter.format(new Date(end)))
          : (english ? qTx('مؤقت النوم', 'Sleep timer') : 'مؤقت النوم');
        save(minutes, end);
        check();
      }
      select.addEventListener('change', function () {
        var minutes = Number(select.value);
        set(minutes, minutes ? Date.now() + minutes * 60000 : 0);
      });
       
       
      audio.addEventListener('timeupdate', check);
      audio.addEventListener('playing', check);
      document.addEventListener('visibilitychange', check);
      window.addEventListener('pageshow', check);
      try {
        var saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
        if (saved && [5,15,30,60].indexOf(saved.minutes) !== -1 &&
            Number.isFinite(saved.end) && saved.end <= Date.now() + saved.minutes * 60000) {
          set(saved.minutes, saved.end);
        }
      } catch (_) {}
    })();
  }

  $('close').addEventListener('click', function () { stop(); $('player').classList.remove('open'); $('now').textContent = ''; heardSurah = 0; showListening(); });
  $('rate').addEventListener('click', function () { rate = (rate + 1) % RATES.length; audio.playbackRate = RATES[rate]; $('rate').textContent = RATES[rate] + '×'; });
  $('repeat').addEventListener('click', function () {
    repeat = !repeat; $('repeat').setAttribute('aria-pressed', String(repeat));
     
    if (repeatNeedsTimes() && !qUserPaused && !failed && (startPending() || !audio.paused)) play(playing[0], playing[1], phoneHold === 'listen');
    else phoneRepeat();
  });
   
  function pinchBlocked() { return !!(window.FawzTouchGuard && FawzTouchGuard.blocked()); }
  window.addEventListener('fawz-multitouch', function () { cancelHold(); clearTimeout(tapTimer); tapTimer = null; tapKey = null; drag = null; qtEdge = null; });
   
  var tapPt = { x: -99, y: -99, s: 0 };  
  var tapTimer = null, tapKey = null, hudShown = false, hudY = 0, quietUntil = 0;
   
  document.addEventListener('click', function (e) { if (suppressClick && !(hapticBox && hapticBox.contains(e.target))) { suppressClick = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  function setHud(on) {
    if (on === hudShown && body.classList.contains('hud-on') === on) return;
    hudShown = on; hudY = window.scrollY;
    ['hud-top', 'hud-bottom'].forEach(function (id) { var h = $(id); h.setAttribute('aria-hidden', String(!on)); h.inert = !on; });
    body.classList.toggle('hud-on', on);
    if (on) { track(); if (kh) kh.draw(); }  
  }
  document.addEventListener('click', function (e) {
    if (pinchBlocked()) return;
    if (suppressClick) { suppressClick = false; return; }
    if (e.target.closest('button, a, input, select, label, summary, .hud, .psheet, .lsheet, .sheet, .contents, .backdrop, .scrub, .pageno, .toast')) return;
     
    var hw = hifz && e.target.closest('#reader .w');
    if (hw && isHidden(hw)) { clearTimeout(tapTimer); tapTimer = null; reveal(hw); if (listening) buildSeq(); return; }
    var node = e.target.closest('#reader [data-key]'), key = node && node.getAttribute('data-key');
    var rd = $('reader'), tsc = scrollX + scrollY + (rd ? rd.scrollTop + Math.abs(rd.scrollLeft) : 0);  
    if (tapTimer && key && tapKey === key && Math.abs(e.clientX - tapPt.x) < 18 && Math.abs(e.clientY - tapPt.y) < 18 && Math.abs(tsc - tapPt.s) < 3) { clearTimeout(tapTimer); tapTimer = null; tapBookmark(key); return; }  
    clearTimeout(tapTimer); tapKey = key; tapPt = { x: e.clientX, y: e.clientY, s: tsc };
    tapTimer = setTimeout(function () { tapTimer = null; setHud(!hudShown); }, key ? 280 : 0);
  });
   
  var qtEdge = null;
  document.addEventListener('touchstart', function (e) {
    qtEdge = null;
    if (paged || body.classList.contains('locked') || e.touches.length !== 1 || !e.target.closest || !e.target.closest('#reader,.runhead')) return;
    qtEdge = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  function qtEdgeMove(e) {
    if (!qtEdge) return;
    if (paged || body.classList.contains('locked') || e.touches.length !== 1) { qtEdge = null; return; }
    var dx = e.touches[0].clientX - qtEdge.x, dy = e.touches[0].clientY - qtEdge.y;
    if (window.scrollY <= 0 && dy > 6 && dy > Math.abs(dx) && e.cancelable) e.preventDefault();
  }
   
  var qtEdgeOn = false;
  function qtEdgeArm(y) { var on = y <= 1; if (on === qtEdgeOn) return; qtEdgeOn = on; if (on) document.addEventListener('touchmove', qtEdgeMove, { passive: false }); else document.removeEventListener('touchmove', qtEdgeMove, { passive: false }); }
  qtEdgeArm(window.scrollY);
  ['touchend', 'touchcancel'].forEach(function (name) { document.addEventListener(name, function () { qtEdge = null; }, { passive: true }); });

   
   
  function ayahNodes() {  
    if (!qkFresh()) return container().querySelectorAll('[data-key^="' + current + ':"]:not(.cont)');
    if (!qkCur || qkCurS !== current) { qkCurS = current; qkCur = qkBox.querySelectorAll('[data-key^="' + current + ':"]:not(.cont)'); }
    return qkCur;
  }
  function visibleAyah() {
    var nodes = ayahNodes();
    if (paged) {
       
      var lo = 0, hi = nodes.length - 1;
      while (lo < hi) { var mid = (lo + hi) >> 1; if (endPage(nodes[mid]) >= page) hi = mid; else lo = mid + 1; }
      return nodes.length ? lo + 1 : 1;
    }
     
    var l = 0, h = nodes.length - 1;
    if (h < 0) return 1;
    while (l < h) { var m = (l + h) >> 1; if (nodes[m].getBoundingClientRect().bottom > 70) h = m; else l = m + 1; }
    return Number(nodes[l].getAttribute('data-key').split(':')[1]);
  }
  var tracking = false;
  

  var khFrom = 0, khP = 0, khT = 0, khS = 0, khHid = 0;
   
  document.addEventListener('visibilitychange', function () { if (document.hidden) khHid = Date.now(); else if (khHid) { if (khS) khS += Date.now() - khHid; khHid = 0; } });
  function khStay() { return khP ? (khHid || Date.now()) - khS : 0; }
   
  var READ_MS = 20000, readTimer = 0;
  function readReal() { return khP > 0 && (khP - khFrom >= 2 || Date.now() - khT >= READ_MS); }
  function readTick() { clearTimeout(readTimer); readTimer = 0; if (document.hidden) return; if (readReal()) { try { if (window.JawnaStreak) JawnaStreak.mark('quran'); } catch (e) {} } else if (khP) readTimer = setTimeout(readTick, Math.max(300, READ_MS + 100 - (Date.now() - khT))); }
  function khStep(pn) { if (pn === khP) return; var t = Date.now(); if (khP && !document.hidden && t - khT >= READ_MS) readTick(); if (!khP || pn !== khP + 1 || t - khT < 1500) khFrom = pn; if (!khP || Math.abs(pn - khP) > 1 || t - khT < 1500) khS = t; khP = pn; khT = t; }
  function track() {
    if (!data) return;
    qrCurrent(); tkNote();  
     
    var a = visibleAyah(), jn = juzOf(current, a), en = qpEn(), lg81 = (function () { try { return JawnaSettings.lang(); } catch (e) { return 'ar'; } })(), oth81 = !en && lg81 && lg81 !== 'ar', t81 = function (w) { try { return JawnaSettings.t(w) || w; } catch (e) { return w; } }, juz = en ? 'Juz ' + jn : oth81 ? t81('الجزء') + ' ' + jn : 'الجزء ' + toArabic(jn);  
    if (qpLast.juz !== juz) { qpLast.juz = juz; $('run-juz').textContent = juz; }
    if (SURAH_START.length) { var pn = pageOfG(gIndex(current, a)); khStep(pn); var sub = en ? juz + ', Page ' + pn : oth81 ? juz + ' · ' + t81('صفحة') + ' ' + pn : juz + (digitsWest ? ' · ' : '، ') + 'صفحة ' + toArabic(pn); if (hudShown && qpLast.sub !== sub) { qpLast.sub = sub; $('hud-sub').textContent = sub; } }  
    if (hudShown && !scrubbing) setScrub(a);
    lastReadSoon();
  }
  window.addEventListener('scroll', function () {
    if (tracking) return; tracking = true;
    requestAnimationFrame(function () { tracking = false; var y = window.scrollY; qtEdgeArm(y);  
      if (hudShown && !document.documentElement.hasAttribute('data-fz-tabsnew') && Date.now() > quietUntil && Math.abs(y - hudY) > 40) setHud(false);  
      track(); });
  }, { passive: true });
  

  (function () {
    var ls; try { ls = window.localStorage; if (ls.getItem('jawna.tabs.seen') !== '0') return; } catch (e) { return; }
    try { var n = (+ls.getItem('jawna.tabs.qopens') || 0) + 1; if (n > 5) { ls.setItem('jawna.tabs.seen', '1'); ls.removeItem('jawna.tabs.qopens'); return; } ls.setItem('jawna.tabs.qopens', String(n)); } catch (e) {}
    document.documentElement.setAttribute('data-fz-tabsnew', '');
    setHud(true);
  })();
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.app-tabs a[href]'); if (!a || a.getAttribute('aria-current') === 'page') return;
    try { if (localStorage.getItem('jawna.tabs.seen') === '0') { localStorage.setItem('jawna.tabs.seen', '1'); localStorage.removeItem('jawna.tabs.qopens'); } } catch (x) {}
  }, true);
   
  var scrubMax = 604, scrubbing = false, qpLast = { juz: '', sub: '' }, qpPg = 1, qpDown = null, qpWant = 0, qpEditing = false;
  function qpEn() { return !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); }
  function qpNum(n) { var l = 'ar'; try { l = JawnaSettings.lang() || 'ar'; } catch (_) {} return l === 'ar' ? toArabic(n) : String(n); }  
  function qpPos(pg) {
    var p = (pg - 1) / (scrubMax - 1), thumb = $('scrub-thumb');
    thumb.style.right = 'calc(' + (p * 100) + '% - ' + (p * thumb.offsetWidth) + 'px)';
    if (!qpEditing) $('scrub-label').textContent = qpNum(pg);
    $('scrub').setAttribute('aria-valuenow', String(pg));
  }
  function setScrub(a) { if (!SURAH_START.length) return; qpPg = pageOfG(gIndex(current, a)); qpPos(qpPg); }
  function qpGo(pg) {
    pg = Math.max(1, Math.min(604, Math.round(Number(pg) || 0))); if (!pg || !SURAH_START.length) return;
    var sa = fromG(PAGE[pg - 1]), s = sa[0], a = sa[1]; qpPg = pg; qpPos(pg); quietUntil = Date.now() + 800;
    var n = s === current ? qrAyah(a) : null;
    if (!n) { show(s, a); return; }
    if (paged) { var lp = startPage(n); if (lp !== page) setPage(lp, false); }
    else n.scrollIntoView({ block: 'start' });
  }
  function scrubPage(e) {
    var r = $('scrub').getBoundingClientRect(), w = $('scrub-thumb').offsetWidth;
    var p = Math.min(1, Math.max(0, (r.right - e.clientX - w / 2) / Math.max(1, r.width - w)));
    return Math.round(p * (scrubMax - 1)) + 1;
  }
  function scrubTo(e) {
    var pg = scrubPage(e); qpPos(pg); quietUntil = Date.now() + 600;
    if (pg === qpPg && !qpWant) return;
    var sa = fromG(PAGE[pg - 1]);
    if (sa[0] === current && qrAyah(sa[1])) { qpWant = 0; qpGo(pg); } else qpWant = pg;  
  }
  function qpEdit() {
    if (qpEditing) return; qpEditing = true; quietUntil = Date.now() + 600000;
    var thumb = $('scrub-thumb'), inp = document.createElement('input');
    inp.type = 'text'; inp.inputMode = 'numeric'; inp.pattern = '[0-9]*'; inp.maxLength = 3; inp.className = 'qp-in'; inp.enterKeyHint = 'go';
    inp.setAttribute('aria-label', qpEn() ? 'Page number (1-604)' : 'رقم الصفحة (١-٦٠٤)'); inp.placeholder = qpNum(qpPg);
    thumb.classList.add('qp-edit'); thumb.appendChild(inp);
    var done = false;
    function close(go) {
      if (done) return; done = true;
      var v = String(inp.value).replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x660); }).replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); }).replace(/\D/g, '');
      inp.remove(); thumb.classList.remove('qp-edit'); qpEditing = false; quietUntil = Date.now() + 800;
      if (go && v) qpGo(Number(v)); else qpPos(qpPg);
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); close(true); } else if (e.key === 'Escape') close(false); });
    inp.addEventListener('blur', function () { close(true); });
    inp.focus();
  }
  $('scrub').setAttribute('aria-label', qpEn() ? 'Go to page' : 'الانتقال إلى صفحة'); $('scrub').setAttribute('aria-valuemax', '604');
  $('scrub').addEventListener('pointerdown', function (e) {
    if (qpEditing || (e.target.closest && e.target.closest('.qp-in'))) return;
    var t = $('scrub-thumb').getBoundingClientRect(), onThumb = e.clientX >= t.left - 8 && e.clientX <= t.right + 8;
    qpDown = { x: e.clientX, thumb: onThumb, moved: false }; qpWant = 0;
    scrubbing = true; this.setPointerCapture(e.pointerId);
    if (!onThumb) { qpDown.moved = true; scrubTo(e); }
  });
  $('scrub').addEventListener('pointermove', function (e) {
    if (!scrubbing || !qpDown) return;
    if (!qpDown.moved && Math.abs(e.clientX - qpDown.x) < 7) return;
    qpDown.moved = true; scrubTo(e);
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { $('scrub').addEventListener(t, function () {
    if (!qpDown) return; var d = qpDown; qpDown = null; scrubbing = false; quietUntil = Date.now() + 400;
    if (t === 'pointerup' && d.thumb && !d.moved) { qpEdit(); return; }
    if (qpWant) { var pg = qpWant; qpWant = 0; qpGo(pg); }
  }); });

   
  var BMC = { accent: 'var(--accent)', red: '#d9534f', amber: '#e3a33b', blue: '#3f8fd8', purple: '#8b6fd6' };
  function bookmarks() {
    var a = readJSON('bookmarks', []);
    return Array.isArray(a) ? a.filter(function (b) { return b && /^\d{1,3}:\d{1,3}$/.test(b.key); }) : [];
  }
  function saveMarks(key, value) {
    if (store(key, JSON.stringify(value))) return true;
    toast(qTx('لم يُحفظ التغيير', 'The change was not saved.'), 5000);
    return false;
  }
  function saveBookmarks(a) { return saveMarks('bookmarks', a); }
  (function migrate() {
    var old = read('bookmark'); if (!old) return;
    if (read('bmMigrated') !== '1' && /^\d{1,3}:\d{1,3}$/.test(old)) {
      var a = bookmarks();
      if (!a.some(function (b) { return b.key === old; })) { a.unshift({ key: old, at: Date.now() }); if (!saveBookmarks(a)) return; }
      store('bmMigrated', '1');
    }
    forget('bookmark');
  })();
  function findBookmark(key) { var a = bookmarks(); for (var i = 0; i < a.length; i++) if (a[i].key === key) return a[i]; return null; }
  function showBookmark() {
    document.querySelectorAll('.bm').forEach(function (n) { n.classList.remove('bm'); n.style.removeProperty('--bmc'); });
    bookmarks().forEach(function (b) {
      nodesFor.apply(null, b.key.split(':')).forEach(function (n) { n.classList.add('bm'); if (b.color && BMC[b.color]) n.style.setProperty('--bmc', BMC[b.color]); });
    });
    showHighlights(); showMemorized();
  }
  function toggleBookmark(key) {
    var a = bookmarks(), had = a.some(function (b) { return b.key === key; });
    if (had) a = a.filter(function (b) { return b.key !== key; }); else a.unshift({ key: key, at: Date.now() });
    if (!saveBookmarks(a)) return;
    showBookmark(); sheetSaveState();
    haptic();
    if (!sheetAyah) toast(had ? 'أُزيلت الآية من العلامات' : 'حُفظت الآية في العلامات', 1800);
  }
   
  function tapBookmark(key) {
    var a = bookmarks(), before = bookmarks(), old = null, same = null;
    a.forEach(function (b) { if (b.tap) old = b; if (b.key === key) same = b; });
    if (old && old.key === key) { if (!saveBookmarks(a.filter(function (b) { return b !== old; }))) return; showBookmark(); sheetSaveState(); haptic(); toast('أُزيلت العلامة', 5000, function () { saveBookmarks(before); showBookmark(); sheetSaveState(); }); return; }  
    var color = same && same.color;
    a = a.filter(function (b) { return !b.tap && b.key !== key; });
    var nb = { key: key, at: Date.now(), tap: 1 }; if (color) nb.color = color; a.unshift(nb);
    if (!saveBookmarks(a)) return; showBookmark(); sheetSaveState(); haptic();
    if (old) toast('نُقلت العلامة إلى الآية ' + toArabic(key.split(':')[1]), 5000, function () { saveBookmarks(before); showBookmark(); sheetSaveState(); });  
    else toast('حُفظت العلامة · اضغط مرتين على آية أخرى لنقلها', 2600);
  }
  function setBookmarkColor(key, color) {
    var a = bookmarks(); a.forEach(function (b) { if (b.key === key) { if (color === 'accent') delete b.color; else b.color = color; } });
    if (!saveBookmarks(a)) return; showBookmark(); sheetSaveState();
  }
   
  var lookTimer = 0, lastReadTimer = null, qsHoldS = 0, qsHoldY = 0, qsHoldP = 0;  
  var qsHoldU = false; ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach(function (t) { window.addEventListener(t, function () { if (qsHoldS && !qsHoldU) { qsHoldU = true; qsHoldY = window.scrollY; } }, { capture: true, passive: true }); });  
  function lastReadNow() {
    clearTimeout(lastReadTimer); lastReadTimer = null;
    if (!data || readerNavigationPending()) return;
    if (qsHoldS) { if (current === qsHoldS && page === qsHoldP && (!qsHoldU || Math.abs(window.scrollY - qsHoldY) < 40)) return; qsHoldS = 0; }  
    var va = visibleAyah(); if(window.JawnaXSyncTap)JawnaXSyncTap('readPage',[pageOfG(gIndex(current,va))]);   var key = current + ':' + va, prev = readJSON('lastRead', null), rec = { key: key, at: Date.now() };  
    if (!paged) { var vn = qrAyah(va); if (vn) { var vr = vn.getBoundingClientRect(); if (vr.top < 70 && vr.bottom > 70) { rec.off = Math.round(70 - vr.top); rec.w = innerWidth; rec.fs = size.value; } } } else if (page > 0) rec.pg = page;
     
    readTick(); clearTimeout(lookTimer); if (window.JawnaKhatma && JawnaKhatma.note && JawnaKhatma.note(rec, khP > 0 && (khP - khFrom >= 2 || khStay() >= 30000), readerNav)) { rec.look = 1; if (!document.hidden) lookTimer = setTimeout(lastReadNow, Math.max(1500, 30500 - khStay())); }  
    if (!prev || prev.key !== key || prev.off !== rec.off || prev.pg !== rec.pg || prev.look !== rec.look) store('lastRead', JSON.stringify(rec));
    if (kh) kh.read(rec);  
    if (location.hash && location.hash !== '#' + current) history.replaceState(null, '', '#' + current);
  }
    (function () {
    function on() { if (!document.hidden) store('resume', '1'); } on(); document.addEventListener('visibilitychange', on);
    document.addEventListener('click', function (e) { var l = e.target.closest && e.target.closest('a[href]'); if (l && l.origin === location.origin && l.pathname !== location.pathname) store('resume', '0'); }, true);
  })();
   
  var lastReadDue = 0;
  function lastReadWake() { var w = lastReadDue - performance.now(); if (w > 4) { lastReadTimer = setTimeout(lastReadWake, w); return; } if (qsSet.length) { lastReadTimer = setTimeout(lastReadWake, 1200); return; }   lastReadNow(); }
  function lastReadSoon() { lastReadDue = performance.now() + 1200; if (!lastReadTimer) lastReadTimer = setTimeout(lastReadWake, 1200); }
  document.addEventListener('visibilitychange', function () { if (document.hidden && lastReadTimer) lastReadNow(); });
  window.addEventListener('pagehide', function () { if (lastReadTimer) lastReadNow(); });

  function firstWords(key) {
    var k = key.split(':'), s = data.surahs[k[0] - 1], v = s && qRow(+k[0], +k[1]);
    if (!v) return '';
    var w = qmShown(+k[0], +k[1]).trim().split(/\s+/);  
    return w.slice(0, 6).join(' ') + (w.length > 6 ? ' …' : '');
  }
  function dateText(at) {
    try { return new Intl.DateTimeFormat('ar', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(at)); } catch (_) { return ''; }
  }
  function markItem(key, at, color, last, more) {
    var k = key.split(':'), s = data.surahs[k[0] - 1]; if (!s) return null;
    var li = el('li', last ? 'mk-last' : ''), go = el('button', 'mk-go'); go.type = 'button';
    var dot = el('i', 'mk-dot'); if (!last && color && BMC[color]) dot.style.background = BMC[color];
    go.appendChild(dot);
    var t = el('span');
    var mkEn = !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'), mkB = el('b', '', mkEn ? (last ? (more ? 'Reading place · ' : 'Last read · ') : '') + (searchNames[k[0] - 1] || 'Surah ' + k[0]) + ' ' + k[0] + ':' + k[1] : (last ? (more ? 'موضع قراءة · ' : 'آخر موضع قراءة · ') : '') + 'سورة ' + s.name + ' · الآية ' + toArabic(k[1])); if (mkEn) mkB.setAttribute('data-no-i18n', ''); t.appendChild(mkB);  
    t.appendChild(el('q', '', firstWords(key)));
    if (at) t.appendChild(el('small', '', dateText(at)));
    go.appendChild(t); li.appendChild(go);
    go.addEventListener('click', function () { closeMarks(); history.replaceState(null, '', '#' + key); show(Number(k[0]), Number(k[1])); });
    if (!last) {
      var del = el('button', 'mk-del'); del.type = 'button'; del.setAttribute('aria-label', qTx('حذف العلامة', 'Remove bookmark'));
      del.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
      del.addEventListener('click', function () { var old71 = bookmarks(); if (!saveBookmarks(old71.filter(function (b) { return b.key !== key; }))) return; showBookmark(); renderMarks(); toast(qTx('أُزيلت العلامة', 'Bookmark removed'), 5000, function () { saveBookmarks(old71); showBookmark(); renderMarks(); });   });
      li.appendChild(del);
    }
    return li;
  }
  function renderMarks() {
    var out = $('marks-list'); out.textContent = '';
    if (lastReadTimer) lastReadNow();
    var last = readJSON('lastRead', null);
    if (last && /^\d{1,3}:\d{1,3}$/.test(last.key)) { var li = markItem(last.key, last.at, null, true); if (li) out.appendChild(li); }
    if (window.JawnaKhatma && JawnaKhatma.places) JawnaKhatma.places().forEach(function (pl) { if (last && Math.abs(JawnaKhatma.readPage(pl) - JawnaKhatma.readPage(last)) <= 2) return; var lp = markItem(pl.key, pl.at, null, true, true); if (lp) out.appendChild(lp); });  
    var a = bookmarks().sort(function (x, y) { return (y.at || 0) - (x.at || 0); });
    out.appendChild(el('li', 'mk-head', 'الآيات المحفوظة'));
    if (!a.length) out.appendChild(el('li', 'mk-empty', 'لا توجد علامات بعد.\nاضغط مرتين على آية لحفظها، أو احفظها من نافذة التفسير.'));
    a.forEach(function (b) { var li = markItem(b.key, b.at, b.color, false); if (li) out.appendChild(li); });
  }
  function openMarks() { if (!data) return; renderMarksTab(); present($('marks')); $('marks').scrollTop = 0; setHud(false); body.style.overflow = 'hidden'; setTimeout(function () { $('marks-close').focus({ preventScroll: true }); }, 60); }
  function closeMarks(now) { dismiss($('marks'), null, now === true); body.style.overflow = ''; }
  $('bookmark-go').addEventListener('click', openMarks);
    (function () { var b = $('scroll-go'); if (!b) return;
    function sync() { b.setAttribute('aria-pressed', String(paged)); b.setAttribute('aria-label', paged ? 'تمرير عمودي' : 'تقليب أفقي'); b.title = b.getAttribute('aria-label'); }
    sync(); b.addEventListener('click', function () { var t = document.querySelector('[data-scroll="' + (paged ? 'v' : 'h') + '"]'); if (t) t.click(); setTimeout(sync, 0); haptic(); toast(paged ? 'تقليب أفقي' : 'تمرير عمودي', 1200); });
    document.querySelectorAll('[data-scroll]').forEach(function (x) { x.addEventListener('click', function () { setTimeout(sync, 0); }); });
  })();
  $('marks-close').addEventListener('click', closeMarks);

  var holdGlow = null, holdTimer = null, holdStart = null, holdNode = null, suppressClick = false, sheetAyah = null;
  function cancelHold() { clearTimeout(holdGlow); clearTimeout(holdTimer); holdTimer = null; if (holdNode) holdNode.classList.remove('held'); holdNode = null; }
  document.addEventListener('pointerdown', function (e) {
    if (pinchBlocked()) { cancelHold(); return; }
    suppressClick = false;
    var node = e.target.closest('.flow .a, .ayah');
    if (!node || e.target.closest('.mark') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    holdStart = [e.clientX, e.clientY]; holdNode = node; holdGlow = setTimeout(function () { if (holdNode === node) node.classList.add('held'); }, 220);
    holdTimer = setTimeout(function () {
      if (pinchBlocked()) { cancelHold(); return; }
      var key = node.getAttribute('data-key'), k = key.split(':');
      cancelHold(); suppressClick = true; clearTimeout(tapTimer); tapTimer = null; drag = null;
      haptic();
       
      if (hifz) {
        var hidden = []; nodesFor(k[0], k[1]).forEach(function (n) { n.querySelectorAll('.w').forEach(function (w) { if (isHidden(w)) hidden.push(w); }); });
        if (hidden.length) { hidden.forEach(reveal); if (listening) buildSeq(); return; }
      }
      openSheet(Number(k[0]), Number(k[1]));
    }, 450);
  });
  document.addEventListener('pointermove', function (e) { if (holdTimer && Math.hypot(e.clientX - holdStart[0], e.clientY - holdStart[1]) > 10) cancelHold(); });
  ['pointerup', 'pointercancel', 'scroll'].forEach(function (type) { document.addEventListener(type, function () { if (holdTimer) cancelHold(); }, true); });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest('.flow .a, .ayah')) e.preventDefault(); });

  function fillSheetVerse() {
    if (!sheetAyah) return;
    var box = $('sheet-verse'), s = sheetAyah[0], a = sheetAyah[1];
    box.textContent = '';
    if (tajweedOn && TJ[s] && !msRw()) words(box, runsFor(s, a, TJ[s]), false);
    else box.textContent = qmShown(s, a);  
    box.appendChild(document.createTextNode(' ')); box.appendChild(markEl('span', a));
  }
  function sheetSaveState() {
    if (!sheetAyah) return;
    var b = findBookmark(sheetAyah[0] + ':' + sheetAyah[1]);
    $('sheet-save').querySelector('span').textContent = b ? 'محفوظة' : 'حفظ';
    $('sheet-save').setAttribute('aria-pressed', String(!!b));
    $('sheet-colors').hidden = !b;
    if (b) checkAll('data-bmc', b.color || 'accent');
  }
  function openSheet(surah, ayah) {
    var ticket = ++readerSheetIntent; if (!qRow(surah, ayah)) { reader.ensureSelected(surah).then(function () { if (ticket === readerSheetIntent) openSheet(surah, ayah); }).catch(readerError); return; }
    sheetAyah = [surah, ayah];
    $('sheet').setAttribute('data-surah', surah); $('sheet').setAttribute('data-ayah', ayah);
    if (tajweedOn) tajweed(surah);
    fillSheetVerse();
    (function () { var st = $('sheet-title'), nm = data.surahs[surah - 1].name, en = null;  
      try { var g = window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang(); if (g && g !== 'ar' && JawnaSettings.t) { en = JawnaSettings.t(nm); if (!en || en === nm) en = null; } } catch (_) {}
      if (en) { st.setAttribute('data-no-i18n', ''); st.textContent = en + ' ' + surah + ':' + ayah; } else { st.removeAttribute('data-no-i18n'); st.textContent = 'سورة ' + nm + ' - الآية ' + toArabic(ayah); } })();
    $('sheet-prev').disabled = surah === 1 && ayah === 1;
    $('sheet-next').disabled = surah === 114 && ayah === qCount(114);
    sheetSaveState(); sheetHlState();
    var fresh = $('sheet').hidden || !$('sheet').classList.contains('in');
    present($('sheet'), $('sheet-backdrop')); if (fresh) $('sheet').scrollTop = 0;
    $('sheet').tabIndex = -1; $('sheet').focus({ preventScroll: true });  
  }
       
  (function () {
    var S = $('settings'); if (!S || S.querySelector('.st-tabs')) return;
    var sr = S.querySelector('[data-scroll]'); sr = sr && sr.closest('.ig-row'); if (sr) sr.hidden = true;
    var ar = $('as-play') && $('as-play').closest('.as-row'), hb = $('as-hud');
    if (ar && hb) {
      var pop = el('div', 'as-pop'); pop.hidden = true; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'سرعة التمرير');
      pop.appendChild(ar); document.body.appendChild(pop);
      var t = 0, held = false;
      function place() { var r = hb.getBoundingClientRect(); pop.style.bottom = Math.max(12, innerHeight - r.top + 10) + 'px'; }
      hb.addEventListener('pointerdown', function () { held = false; clearTimeout(t); t = setTimeout(function () { held = true; place(); pop.hidden = false; haptic(); }, 450); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { hb.addEventListener(ev, function () { clearTimeout(t); }); });
      hb.addEventListener('click', function (e) { if (held) { held = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
      hb.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      document.addEventListener('pointerdown', function (e) { if (!pop.hidden && !pop.contains(e.target) && !hb.contains(e.target)) pop.hidden = true; }, true);
    }
    var igs = S.querySelectorAll(':scope > .ig');
    function tag(n, k) { if (n) n.setAttribute('data-stab', k); }
    igs.forEach(function (n) { tag(n, n.classList.contains('qs-style') ? 'look' : 'read'); });  
    tag($('hifz-toggle'), 'read'); tag($('tafsir-choose'), 'read');
    var bar = el('div', 'st-tabs'); bar.setAttribute('role', 'tablist');
    function set(k) { S.setAttribute('data-tab', k); store('stab', k); if (window.__qsTabSet) window.__qsTabSet(k);   bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-selected', String(b.value === k)); }); }
      var stT = function (a, e) { try { return JawnaSettings.lang() === 'en' ? e : a; } catch (_) { return a; } }, stl = S.querySelector('.qs-look-l'); if (stl) stl.textContent = stT('المظهر', 'Appearance');
    [['read', stT('القراءة', 'Reading')], ['layout', stT('التخطيط', 'Layout')], ['look', stT('الزينة', 'Style')]]  .forEach(function (x) { var b = el('button', '', x[1]); b.type = 'button'; b.value = x[0]; b.setAttribute('role', 'tab'); b.addEventListener('click', function () { set(x[0]); haptic(); }); bar.appendChild(b); });
    var head = S.querySelector('.psheet-head'); head.parentNode.insertBefore(bar, head.nextSibling);
    var k0 = read('stab'); set(k0 === 'look' || k0 === 'layout' ? k0 : 'read');  
  })();

   
  function qsLayTabOn() { var s = $('settings'); return !!s && !s.hidden && s.getAttribute('data-tab') === 'layout'; }
  function qsLayFill() { try { loadTxIndex(); fillTxUI(); updateSteps(); renderPreview(); } catch (_) {} }
  (function () {
    var S = $('settings'), L = $('layout'); if (!S || !L || $('lay-tab')) return;
    var box = el('div', 'lay-tab'); box.id = 'lay-tab'; box.setAttribute('data-stab', 'layout');
    Array.prototype.slice.call(L.children).forEach(function (n) { if (!n.classList.contains('grabber') && !n.classList.contains('psheet-head')) box.appendChild(n); });
    var tiles = $('tiles'); S.insertBefore(box, tiles || null);
    var lo = $('layout-open'); if (lo) lo.hidden = true;
    window.__qsTabSet = function (k) {
      S.scrollTop = 0; if (k === 'layout') qsLayFill();
      requestAnimationFrame(function () { if (!S.hidden) qsFitSettings(); });
    };
    var en = function () { try { return JawnaSettings.lang() === 'en'; } catch (_) { return false; } };
    function fold(row) {
      if (!row || row.classList.contains('qf-fold')) return;
      row.classList.add('qf-fold');
      var val = el('span', 'qf-val'), chev = el('span', 'qf-chev'); chev.setAttribute('aria-hidden', 'true');
      var lab = row.querySelector('.ig-label');
      row.insertBefore(chev, lab ? lab.nextSibling : row.firstChild); row.insertBefore(val, chev);
      row.setAttribute('aria-expanded', 'false');
      function cur() {
        var b = row.querySelector('.seg2 [aria-checked="true"], details [aria-checked="true"]');
        var t = b ? ((b.querySelector('b') || b).textContent || '').trim() : '';
        val.textContent = t;
      }
      function toggle() { var o = !row.classList.contains('open'); row.classList.toggle('open', o); row.setAttribute('aria-expanded', String(o)); haptic(); requestAnimationFrame(function () { if (!S.hidden) qsFitSettings(); }); }
      [lab, val, chev, row.querySelector('.ic')].forEach(function (n) { if (!n) return; n.style.cursor = 'pointer'; n.addEventListener('click', toggle); });
      if (lab) { lab.setAttribute('role', 'button'); lab.tabIndex = 0; lab.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } }); }
      cur(); new MutationObserver(cur).observe(row, { subtree: true, attributes: true, attributeFilter: ['aria-checked'] });
      void en;
    }
    fold(S.querySelector('.q-font-row:not(.ms-row)'));
    fold(S.querySelector('.q-font-row.ms-row'));
    if (S.getAttribute('data-tab') === 'layout') qsLayFill();
  })();
 
  (function () {
    var bs = document.querySelectorAll('#settings [data-scroll]'); if (!bs.length || document.querySelector('.sc-ico')) return;
    var row = bs[0].closest('.ig-row'); if (row) { row.hidden = false; row.classList.add('sc-row'); }
    bs.forEach(function (x) { var i = el('span', 'sc-ico sc-' + (x.getAttribute('data-scroll') === 'h' ? 'h' : 'v')); i.setAttribute('aria-hidden', 'true'); i.appendChild(el('i')); x.insertBefore(i, x.firstChild); });
    var g = $('scroll-go'); if (g) g.hidden = true;
  })();
  window.FawzQuran = { sourceVerse: function (s, a) { var row=qRow(s,a); return row && row[0] || ''; }, verse: function (s, a) { try { return data && qRow(s, a) ? shownText(s, a) : ''; } catch (_) { return ''; } }, count: function (s) { return qCount(s); }, name: function (s) { return data && data.surahs[s - 1] ? data.surahs[s - 1].name : ''; }, sheet: function () { return sheetAyah ? sheetAyah.slice() : null; }, glyph: function (s) { mqNames(); return MQ.names === 2 ? surahGlyph(s) : ''; }, page: function (s, a) { try { return pageOfG(SURAH_START[s - 1] + a - 1); } catch (_) { return 0; } },  
    go: function (s, a) { if (!$('marks').hidden) closeMarks(true); if (sheetAyah) closeSheet(); history.replaceState(null, '', '#' + s + ':' + a); show(Number(s), Number(a)); }, item: function (key) { return markItem(key, 0, null, false); }, toast: function (t, ms, undo) { toast(t, ms, undo); }, rerender: function () { if (!$('marks').hidden) renderMarksTab(); },
    playList: function (keys) { keys = (keys || []).filter(function (k) { return /^\d{1,3}:\d{1,3}$/.test(k); }); if (!keys.length) return; qList = { keys: keys, i: 0 }; var k = keys[0].split(':').map(Number); if (!$('marks').hidden) closeMarks(true); if (k[0] !== current) readerFollow(k[0], 0); play(k[0], k[1]); }, listPlaying: function () { return qList ? { keys: qList.keys.slice(), i: qList.i } : null; } };  
  function closeSheet() { readerSheetIntent++; dismiss($('sheet'), $('sheet-backdrop')); sheetAyah = null; }
  draggable($('sheet'), $('sheet-backdrop'), closeSheet);
  function sheetStep(delta) {
    var s = sheetAyah[0], a = sheetAyah[1] + delta;
    if (a < 1) { s -= 1; a = qCount(s); }
    else if (a > qCount(s)) { s += 1; a = 1; }
    openSheet(s, a);
  }
  $('sheet-close').addEventListener('click', closeSheet);
  $('sheet-backdrop').addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!$('dlm').hidden) { e.preventDefault(); dlClose(false, true); return; }
    if (!$('legend').hidden) closeLegend(); else if (!$('layout').hidden) closeLayout(); else if (sheetAyah) closeSheet(); else if (!$('settings').hidden) closeSettings(); else if (!$('search').hidden) closeSearch();
    else if (!$('marks').hidden) closeMarks(); else if (!$('contents').hidden) closeContents(); else setHud(false);
  });
  $('sheet-next').addEventListener('click', function () { sheetStep(1); });
  $('sheet-prev').addEventListener('click', function () { sheetStep(-1); });
  $('sheet-play').addEventListener('click', function () { qList = null; if (sheetAyah[0] !== current) show(sheetAyah[0], 0); play(sheetAyah[0], sheetAyah[1]); });
  $('sheet-save').addEventListener('click', function () { if (sheetAyah) toggleBookmark(sheetAyah[0] + ':' + sheetAyah[1]); });
  document.querySelectorAll('[data-bmc]').forEach(function (b) { b.addEventListener('click', function () { if (sheetAyah) setBookmarkColor(sheetAyah[0] + ':' + sheetAyah[1], b.getAttribute('data-bmc')); }); });
  function ayahText() { return shownText(sheetAyah[0], sheetAyah[1]) + ' ﴿' + toArabic(sheetAyah[1]) + '﴾\n' + $('sheet-title').textContent; }
  $('sheet-copy').addEventListener('click', function () {
    var b = $('sheet-copy').querySelector('span');
    (navigator.clipboard ? navigator.clipboard.writeText(ayahText()) : Promise.reject()).then(function () { b.textContent = 'تم النسخ'; haptic(); }, function () { b.textContent = 'تعذر النسخ'; });
    setTimeout(function () { b.textContent = 'نسخ'; }, 1500);
  });
  $('sheet-share').addEventListener('click', function () {
    if (navigator.share) navigator.share({ text: ayahText() }).catch(function (e) { if (e.name !== 'AbortError') toast(qTx('تعذّرت المشاركة', 'Could not share')); });
    else $('sheet-copy').click();
  });

   
  var LEGEND = [
    ['L', 'مدّ لازم ٦ حركات', 'يُمدّ ست حركات دائمًا، كما في: الضَّآلِّين، الٓمٓ.', [['وَلَا '], ['ٱل', 'S'], ['ضَّ'], ['آ', 'L'], ['لِّينَ']]],
    ['W', 'مدّ واجب ٤ أو ٥ حركات', 'حرف مدّ بعده همزة في الكلمة نفسها، كما في: جَآءَ، ٱلسَّمَآءِ.', [['جَ'], ['آ', 'W'], ['ءَ']]],
    ['J', 'مدّ جائز ٢ أو ٤ أو ٦ حركات', 'مثل المدّ العارض للسكون عند الوقف، والمدّ المنفصل بين كلمتين.', [['نَسْتَع'], ['ِي', 'J'], ['نُ']]],
    ['N', 'مدّ طبيعي حركتان', 'المدّ الطبيعي ومدّ العوض والصلة الصغرى، كما في: ٱلرَّحْمَـٰنِ.', [['ٱل', 'S'], ['رَّ', 'R'], ['حْمَ'], ['ـٰ', 'N'], ['نِ']]],
    ['G', 'إخفاء ومواضع الغُنّة', 'الإخفاء والإقلاب والإدغام بغنة، والنون والميم المشددتان: إِنَّ، مِن شَرِّ.', [['إِ'], ['نَّ', 'G'], [' ٱللَّهَ']]],
    ['S', 'إدغام وما لا يُلفظ', 'الإدغام بلا غنة، وهمزة الوصل، واللام الشمسية، والحروف التي تُكتب ولا تُقرأ.', [['ٱل', 'S'], ['شَّمْسِ']]],
    ['R', 'تفخيم الراء', 'تُنطق الراء مفخّمة إذا فُتحت أو ضُمّت أو سكنت بعد فتح أو ضم.', [['رَ', 'R'], ['بِّ']]],
    ['Q', 'قلقلة', 'حروفها «قطب جد» إذا سكنت: أَحَدٌ، ٱلْفَلَقِ.', [['قُلْ أَعُوذُ بِرَبِّ '], ['ٱ', 'S'], ['لْفَلَ'], ['قِ', 'Q']]]
  ];
  function buildLegend(ul) {
    LEGEND.forEach(function (r) {
      var li = el('li'), sw = el('span', 'sw'); sw.style.background = 'var(--t-' + r[0] + ')'; li.appendChild(sw);
      var t = el('div'), h = el('b', '', r[1]); h.style.color = 'var(--t-' + r[0] + ')'; t.appendChild(h);
      t.appendChild(el('p', '', r[2]));
      var ex = el('div', 'ex'); words(ex, r[3], false); t.appendChild(ex);
      li.appendChild(t); ul.appendChild(li);
    });
    var note = el('li', 'legend-note', 'مصدر التلوين: نص المصحف المجوّد من Quran.com.'); note.style.display = 'block'; note.style.border = '0'; ul.appendChild(note);
  }
  buildLegend($('legend-list')); buildLegend(document.querySelector('#sheet-legend ul'));
  function openLegend() { closeSettings(); present($('legend'), $('legend-backdrop')); $('legend').scrollTop = 0; setTimeout(function () { $('legend-close').focus({ preventScroll: true }); }, 60); }
  function closeLegend() { dismiss($('legend'), $('legend-backdrop')); }
  draggable($('legend'), $('legend-backdrop'), closeLegend);
  $('legend-open').addEventListener('click', openLegend);
  $('legend-close').addEventListener('click', closeLegend);
  $('legend-backdrop').addEventListener('click', closeLegend);

  

  var DL_RX = /\/quran\/audio\/([^/]+)\/(\d{3})\.mp3$/;
  var dlSaved = {}, dlSizes = readJSON('dl.sizes', {}), dlCur = null, dlAllRun = null, dlQuota = false, dlFree = null, dlPersist = null;
     
  var NA = null, dlNat = {}, NAP = (function () {
    try { var C = window.Capacitor, P = C && C.isNativePlatform && C.isNativePlatform() && C.getPlatform && C.Plugins && C.Plugins.FawzOffline;
      if (!P) return Promise.resolve(null);
      return P.audioList().then(function (r) { NA = P; return (r && r.saved) || {}; }, function () { return null; }); } catch (e) { return Promise.resolve(null); }
  })();
  function naPath(who, s, ext) { return '/fawz-audio/' + who + '/' + pad(s) + '.' + (ext || 'mp3'); }
  function audioRefused(r) {
    return r === false || !!(r && (r.error || r.ok === false || r.success === false || r.queued === false || r.saved === false || r.deleted === false));
  }
  function naSave(who, s, onProg, signal) {
    return new Promise(function (resolve, reject) {
      var h = null, over = false;
      function end() { over = true; if (h) h.remove(); }
      Promise.resolve(NA.addListener('audioProgress', function (e) { if (!over && e && e.who === who && Number(e.s) === s) onProg(Number(e.got) || 0, Number(e.total) || 0); })).then(function (x) { h = x; if (over && x) x.remove(); }, function () {});
      if (signal) signal.addEventListener('abort', function () { NA.audioCancel({ who: who, s: s }).catch(function () {}); }, { once: true });
      onProg(0, 0);
      NA.audioDownload({ who: who, s: s }).then(function (r) {
        end();
        if (audioRefused(r) || !r || (r.bytes != null && !(Number(r.bytes) > 0))) return reject(new Error(L('تعذّر التنزيل', 'Download failed')));
        var b = Number(r.bytes) || 0; dlRemember(who, s, b); (dlSaved[who] || (dlSaved[who] = {}))[s] = 1; (dlNat[who] || (dlNat[who] = {}))[s] = 1; resolve(b);
      }, function (e) {
        end(); var c = e && e.code;
        if (c === 'CANCELLED') return reject(new DOMException('Download canceled', 'AbortError'));
        var x = new Error((e && e.message) || 'download failed'); if (c === 'STORAGE') x.name = 'QuotaExceededError'; reject(x);
      });
    });
  }
  var dlAll = readJSON('dl.all', null);  
  function dlEn() { return !!(window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang() === 'en'); }
  function L(ar, en) { return dlEn() ? en : ar; }
  function dlN(n) { return dlEn() ? String(n) : toArabic(n); }
  function dlSize(b) {
    if (!(b > 0)) return dlN(0) + ' ' + L('ميجابايت', 'MB');
    var gb = b >= 1e9, v = gb ? b / 1e9 : b / 1e6, s = v >= 100 ? String(Math.round(v)) : v.toFixed(1).replace(/\.0$/, '');
    if (!dlEn()) s = toArabic(s).replace('.', '٫');
    return s + ' ' + (gb ? L('جيجابايت', 'GB') : L('ميجابايت', 'MB'));
  }
  function dlProgTxt(p) { return p >= 0 ? dlN(p) + (dlEn() ? '%' : '٪') : dlCur.got ? dlSize(dlCur.got) : L('جارٍ البدء…', 'Starting…'); }
  function dlPct(got, total) { return total > 0 ? Math.min(100, Math.floor(got * 100 / total)) : -1; }
  function dlRec(who) { var r = RECITERS.filter(function (x) { return x[0] === who; })[0]; return r ? (dlEn() ? r[2] : r[1]) : who; }
  function dlSurahName(s) { return dlEn() ? (searchNames && searchNames[s - 1] ? searchNames[s - 1] : 'Surah ' + s)   : 'سورة ' + (data && data.surahs[s - 1] ? data.surahs[s - 1].name : toArabic(s)); }
  function dlIs(who, s) { return !!(dlSaved[who] && dlSaved[who][s]); }
  function dlCount(who) { return dlSaved[who] ? Object.keys(dlSaved[who]).length : 0; }
  function dlBytes(who) { var t = 0, m = dlSizes[who] || {}; Object.keys(dlSaved[who] || {}).forEach(function (s) { t += m[s] || 0; }); return t; }
  function dlQuotaErr(e) { return !!e && (e.name === 'QuotaExceededError' || e.code === 22 || /quota|storage/i.test(String(e.message || ''))); }
  function dlScan() {  
    if(NA)NAP=NA.audioList().then(function(r){return r.saved||{};});
    return dlScanWeb().then(function () { return NAP; }).then(function (saved) {
      if (!NA || !saved) return;
      dlNat = {};
      Object.keys(saved).forEach(function (who) { Object.keys(saved[who] || {}).forEach(function (k) { var s = Number(k), b = Number(saved[who][k]) || 0; if (!(s >= 1 && s <= 114)) return; (dlNat[who] || (dlNat[who] = {}))[s] = 1; (dlSaved[who] || (dlSaved[who] = {}))[s] = 1; if (b) (dlSizes[who] || (dlSizes[who] = {}))[s] = b; }); });
    });
  }
  function dlScanWeb() {
    if (!window.caches) return Promise.resolve();
    return caches.open(CACHE).then(function (c) { return c.keys(); }).then(function (keys) {
      var saved = {};
      keys.forEach(function (k) { var m = DL_RX.exec(new URL(k.url, location.href).pathname); if (m) (saved[m[1]] || (saved[m[1]] = {}))[Number(m[2])] = 1; });
      dlSaved = saved;
    }).catch(function () {});
  }
   
  function dlFillSizes() {
    if (!window.caches) return Promise.resolve();
    var todo = [];
    Object.keys(dlSaved).forEach(function (who) { Object.keys(dlSaved[who]).forEach(function (s) { if (!(dlSizes[who] && dlSizes[who][s])) todo.push([who, Number(s)]); }); });
    if (!todo.length) return Promise.resolve();
    return caches.open(CACHE).then(function (c) {
      return todo.reduce(function (p, t) {
        return p.then(function () { return c.match(audioUrl(t[1], t[0])); }).then(function (r) { return r && r.blob(); }).then(function (b) { if (b) dlRemember(t[0], t[1], b.size); }).catch(function () {});
      }, Promise.resolve());
    });
  }
  function dlRemember(who, s, bytes) { (dlSizes[who] || (dlSizes[who] = {}))[s] = bytes; store('dl.sizes', JSON.stringify(dlSizes)); }
  function dlEstimate() {
    if (!(navigator.storage && navigator.storage.estimate)) { dlFree = null; return Promise.resolve(); }
    return navigator.storage.estimate().then(function (e) { dlFree = e && e.quota ? Math.max(0, e.quota - (e.usage || 0)) : null; }).catch(function () { dlFree = null; });
  }
   
  function dlAskPersist() {
    var st = navigator.storage;
    if (!st || !st.persist) return;
    (st.persisted ? st.persisted() : Promise.resolve(false)).then(function (p) { return p || st.persist(); }).then(function (ok) {
      dlPersist = !!ok;
      if (!ok && read('dl.pnote') !== '1') { store('dl.pnote', '1'); toast(L('قد يحذف المتصفح التنزيلات إذا امتلأت مساحة الجهاز. أضِف التطبيق إلى الشاشة الرئيسية لحمايتها.', 'The browser may remove downloads if the device runs low on space. Add the app to your Home Screen to keep them.'), 7000); }
    }).catch(function () {});
  }
  function dlCheckPersist() { var st = navigator.storage; if (st && st.persisted) st.persisted().then(function (p) { dlPersist = !!p; }).catch(function () {}); }
   
   
   
  function dlFetch(url, signal) {
    if (!signal) return fetch(url);
    return new Promise(function (resolve, reject) {
      function aborted() { reject(new DOMException('Download canceled', 'AbortError')); }
      if (signal.aborted) { aborted(); return; }
      signal.addEventListener('abort', aborted, { once: true });
      fetch(url, { signal: signal }).then(function (r) { signal.removeEventListener('abort', aborted); resolve(r); }, function (e) { signal.removeEventListener('abort', aborted); reject(e); });
    });
  }
  function dlSaveOne(who, s, onProg, signal) {
    if (NA) return naSave(who, s, onProg, signal);  
    var mp3 = audioUrl(s, who), json = audioUrl(s, who, 'json');
    return caches.open(CACHE).then(function (cache) {
      return cache.match(json).then(function (hit) {
        if (hit) return;
        return dlFetch(netUrl(json, true), signal).then(function (r) { if (r.status !== 200) throw new Error('http ' + r.status); return cache.put(json, r); });  
      }).then(function () { return cache.match(mp3); }).then(function (hit) {
        if (hit) return hit.blob().then(function (b) { return b.size; });
        return dlFetch(netUrl(mp3), signal).then(function (r) {
          if (r.status !== 200) throw new Error('http ' + r.status);
          var total = Number(r.headers.get('content-length')) || 0, got = 0, resp = r;
          if (r.body && r.body.pipeThrough && window.TransformStream) {
            resp = new Response(r.body.pipeThrough(new TransformStream({ transform: function (chunk, ctl) { got += chunk.byteLength; onProg(got, total); ctl.enqueue(chunk); } })), { headers: { 'Content-Type': 'audio/mpeg' } });
          }
          onProg(0, total);
          return cache.put(mp3, resp).then(function () {
            if (total && got && got !== total) return cache.delete(mp3).then(function () { throw new Error('short'); });
            var bytes = got || total;
            if (!bytes) return cache.match(mp3).then(function (x) { return x ? x.blob() : null; }).then(function (b) { return b ? b.size : 0; });
            return bytes;
          });
        });
      }).then(function (bytes) { dlRemember(who, s, bytes || 0); (dlSaved[who] || (dlSaved[who] = {}))[s] = 1; return bytes; });
    });
  }
  

  function tvRefresh() {
    if (tvBusy || !window.caches || navigator.onLine === false) return;
    var done = readJSON('dl.tv', {}), todo = [];
    Object.keys(TV_A).forEach(function (k) { var x = k.split('/'); if (dlNat[x[0]] && dlNat[x[0]][x[1]] && dlSizes[x[0]] && dlSizes[x[0]][x[1]] === TV_A[k]) caches.open(CACHE).then(function (c) { return c.delete(audioUrl(Number(x[1]), x[0])); }).catch(function () {}); });  
    if (!done || typeof done !== 'object') done = {};
    Object.keys(dlSaved).forEach(function (who) { Object.keys(dlSaved[who]).forEach(function (s) { var k = who + '/' + s; if (TV[k] && done[k] !== TV[k]) todo.push([who, Number(s), k]); }); });
    if (!todo.length) return;
    tvBusy = true;
    caches.open(CACHE).then(function (c) {
      return todo.reduce(function (p, t) {
        return p.then(function () { return tvOne(c, t[0], t[1], t[2]); }).then(function (ok) { if (ok) { done[t[2]] = TV[t[2]]; store('dl.tv', JSON.stringify(done)); } }).catch(function () {});  
      }, Promise.resolve());
    }).catch(function () {}).then(function () { tvBusy = false; });
  }
  function dlWifiOnly() { try { return localStorage.getItem('fawz.downloads.wifiOnly') === '1'; } catch (_) { return false; } }
  function tvOne(c, who, s, k) {
    var size = TV_A[k], json = audioUrl(s, who, 'json'), mp3 = audioUrl(s, who), nat = !!(dlNat[who] && dlNat[who][s]), swap = !!size && dlSizes[who] && dlSizes[who][s] !== size;
    if (size && !(dlSizes[who] && dlSizes[who][s])) swap = true;
    var net = navigator.connection || {};
    if (swap && (dlCur || qSaveData() || (loaded === k && playing) || (net.type === 'cellular' && dlWifiOnly()))) return Promise.resolve(false);
    var busy = swap && nat ? Promise.resolve(NA.downloadStatus ? NA.downloadStatus() : null).then(function (r) { return ((r && r.jobs) || []).some(function (j) { return j.id === 'audio-' + who && !/done|cancel|idle/.test(j.state) && j.done < j.total; }); }, function () { return false; }) : Promise.resolve(false);
    return busy.then(function (b) {
      if (b) return false;  
      return fetch(netUrl(json, true)).then(function (r) { if (r.status !== 200) throw new Error('http ' + r.status); return r.text(); }).then(function (txt) {
        var t = JSON.parse(txt).timings;
        if (!Array.isArray(t) || !t.length || (data && t.length !== data.surahs[s - 1].verses.length)) throw new Error('times');
        return (swap ? fetch(netUrl(mp3)).then(function (r) { if (r.status !== 200) throw new Error('http ' + r.status); return r.blob(); }) : Promise.resolve(null)).then(function (sound) {
          if (sound && sound.size !== size) throw new Error('short');
          if (!dlIs(who, s) || (sound && loaded === k && playing)) return false;  
          return (sound ? c.put(mp3, new Response(sound, { headers: { 'Content-Type': 'audio/mpeg' } })) : Promise.resolve()).then(function () {
            return c.put(json, new Response(txt, { headers: { 'Content-Type': 'application/json' } }));
          }).then(function () {
            delete qPreT[k]; if (loaded === k) { if (sound) loaded = null; else if (timings) timings = t; }
            if (sound) dlRemember(who, s, size);
            return size && NA && (sound || !nat) ? tvNative(c, who, s, mp3) : true;
          });
        });
      });
    });
  }
   
  function tvNative(c, who, s, mp3) {
    return NA.audioDelete({ who: who, list: [s] }).then(function () {
      if (dlNat[who]) delete dlNat[who][s];
      if (NA.audioEnqueue) return NA.audioEnqueue({ who: who, list: [s], wifiOnly: dlWifiOnly() }).then(function () { return true; });
      return naSave(who, s, function () {}).then(function () { return c.delete(mp3); }).then(function () { return true; });
    });
  }
  function dlDelete(who, list) {
    return Promise.resolve().then(function () {
      var nativeList = list.filter(function (s) { return dlNat[who] && dlNat[who][s]; });
      if (NA && nativeList.length) return NA.audioDelete({ who: who, list: nativeList });
    }).then(function (r) {
      if (audioRefused(r)) throw Error('delete');
      list.forEach(function (s) { if (dlNat[who]) delete dlNat[who][s]; });
      return window.caches ? caches.open(CACHE) : null;
    }).then(function (cache) {
      if (!cache) return;
      return Promise.all(list.map(function (s) { return Promise.all([cache.delete(audioUrl(s, who)), cache.delete(audioUrl(s, who, 'json'))]); }));
    }).then(function () {
      list.forEach(function (s) { if (dlSaved[who]) delete dlSaved[who][s]; if (dlSizes[who]) delete dlSizes[who][s]; });
      if (dlSaved[who] && !Object.keys(dlSaved[who]).length) delete dlSaved[who];
      if (dlSizes[who] && !Object.keys(dlSizes[who]).length) delete dlSizes[who];
      store('dl.sizes', JSON.stringify(dlSizes)); dlQuota = false;
      return dlEstimate();
    }).then(function () { dlRefresh(); return true; }, function () {
      dlRefresh(); toast(L('تعذّر الحذف', 'Could not delete'), 3000); return false;
    });
  }
   
  var dlTimer = 0;
  function dlRefreshSoon() { if (!dlTimer) dlTimer = setTimeout(function () { dlTimer = 0; dlTile(); dlProgUi(); }, 120); }
  function dlRefresh() { dlTile(); dlMarks(); showListening(); if (!$('dlm').hidden) dlRender(); }
  function dlTile() { if (reciterDownloads.refresh) reciterDownloads.refresh(); }
  function dlProgUi() { if (!$('dlm').hidden) dlAllUi(); }
  function dlMarks() {
    var who = reciter.value;
    document.querySelectorAll('#index .sura').forEach(function (b) {
      var s = Number(b.getAttribute('data-surah')), li = b.parentNode, on = dlIs(who, s), mk = b.querySelector('.dl-ok'), del = li.querySelector('.dl-del');
      li.classList.toggle('dl-on', on);
      if (!on) { if (mk) mk.hidden = true; if (del) del.hidden = true; return; }
      if (!mk) { mk = el('em', 'dl-ok'); var t = b.querySelector('span:not(.no)'); (t || b).appendChild(mk); }
      if (!del) {
        del = el('button', 'dl-del'); del.type = 'button'; li.appendChild(del);
        del.addEventListener('click', function (e) {
          e.stopPropagation();
          if (dlCur && dlCur.who === reciter.value && dlCur.s === s) return;
          dlDelete(reciter.value, [s]).then(function (ok) { if (ok) toast(L('حُذفت السورة من جهازك', 'Surah removed from this device'), 2600); });
        });
      }
      mk.hidden = false; del.hidden = false;
      mk.textContent = L('محفوظة ✓', 'Saved ✓'); del.textContent = L('حذف', 'Delete');
      del.setAttribute('aria-label', L('حذف تنزيل ', 'Delete download of ') + dlSurahName(s));
    });
  }
   
  function queueAudio(who, list, message) {
    function failed() { toast(L('تعذّر التنزيل', 'Download failed')); }
    return Promise.resolve().then(function () { return NA.audioEnqueue({who:who, list:list, wifiOnly:dlWifiOnly()}); })
      .then(function (r) { if (audioRefused(r)) failed(); else toast(message); }, failed);
  }
  function dlStartOne(who, s) {
    if (NA && NA.audioEnqueue) return queueAudio(who, [s], L('أضيف إلى التنزيلات في الخلفية','Queued for background download'));

    if (!window.caches) { dlTile.msg = L('المتصفح لا يدعم الحفظ دون اتصال.', 'This browser cannot save for offline use.'); dlTile(); return; }
    dlAskPersist();
    var ctrl = window.AbortController ? new AbortController() : null;
    dlCur = { who: who, s: s, got: 0, total: 0, ctrl: ctrl, all: false };
    dlQuota = false; dlTile.msg = ''; dlTile();
    dlSaveOne(who, s, function (g, t) { if (dlCur) { dlCur.got = g; dlCur.total = t; dlRefreshSoon(); } }, ctrl && ctrl.signal).then(function () {
      dlCur = null; dlTile.msg = ''; dlRefresh(); dlEstimate();
    }, function (e) {
      dlCur = null;
      if (e && e.name === 'AbortError') dlTile.msg = L('أُلغي التنزيل', 'Download canceled');
      else if (dlQuotaErr(e)) { dlQuota = true; dlTile.msg = ''; dlOpenQuota(who); }
      else dlTile.msg = L('تعذّر التنزيل. تحقّق من الاتصال وحاول مرة أخرى.', 'Download failed. Check your connection and try again.');
      dlRefresh();
    });
  }
  function dlCancel() {
    if (!dlCur) return;
    if (dlCur.all) dlAllRun = null;
    if (dlCur.ctrl) dlCur.ctrl.abort();
  }
   
  function dlChars(s) { return qCount(s) * 60 || 1; }
  function dlLeft(who) { var a = []; for (var s = 1; s <= 114; s++) if (!dlIs(who, s) && !noFile(who, s)) a.push(s); return a; }
   
  function dlEstimateAll(who) {
    var left = dlLeft(who), known = dlSizes[who] || {}, ks = Object.keys(known).filter(function (s) { return known[s] > 0; });
    var sample = ks.length >= 2 ? Promise.resolve(ks.map(function (s) { return [Number(s), known[s]]; })) : Promise.all([67, 36].map(function (s) {
      return fetch(audioUrl(s, who), { method: 'HEAD' }).then(function (r) { var n = Number(r.headers.get('content-length')) || 0; return r.ok && n ? [s, n] : null; }).catch(function () { return null; });
    })).then(function (a) { return a.filter(Boolean); });
    return sample.then(function (pairs) {
      if (!pairs.length) return null;
      var b = 0, c = 0; pairs.forEach(function (p) { b += p[1]; c += dlChars(p[0]); });
      var t = 0; left.forEach(function (s) { t += dlChars(s); });
      return Math.round(t * b / c);
    });
  }
  function dlAllStart(who) {
    if (NA && NA.audioEnqueue) return queueAudio(who, dlLeft(who), L('ستستمر التنزيلات في الخلفية. تابعها من الإعدادات ← التنزيلات.','Downloads continue in the background. See Settings → Downloads.'));

    dlAskPersist();
    dlAll = { who: who, n: dlCount(who) }; store('dl.all', JSON.stringify(dlAll));
    dlQuota = false; dlAllRun = { who: who, fails: 0 }; dlAllNext();
  }
  function dlAllNext() {
    var run = dlAllRun; if (!run) return;
    var left = dlLeft(run.who);
    if (!left.length) {
      dlAllRun = null; dlCur = null; dlAll = null; forget('dl.all');
      toast(L('اكتمل تنزيل كل السور ✓', 'All surahs downloaded ✓'), 3500); dlEstimate().then(dlRefresh); return;
    }
    var s = left[0], ctrl = window.AbortController ? new AbortController() : null;
    dlCur = { who: run.who, s: s, got: 0, total: 0, ctrl: ctrl, all: true, done: 114 - left.length };
    dlRefreshSoon();
    dlSaveOne(run.who, s, function (g, t) { if (dlCur && dlCur.s === s) { dlCur.got = g; dlCur.total = t; dlRefreshSoon(); } }, ctrl && ctrl.signal).then(function () {
      run.fails = 0; dlAll = { who: run.who, n: dlCount(run.who) }; store('dl.all', JSON.stringify(dlAll));
      dlMarks(); if (dlAllRun === run) dlAllNext();
    }, function (e) {
      dlCur = null;
      if (dlAllRun !== run || (e && e.name === 'AbortError')) { dlAllRun = null; dlTile.msg = L('أُوقف التنزيل', 'Download paused'); dlRefresh(); return; }
      if (dlQuotaErr(e)) { dlAllRun = null; dlQuota = true; dlOpenQuota(run.who); dlRefresh(); return; }
      if (++run.fails <= 2) { setTimeout(function () { if (dlAllRun === run) dlAllNext(); }, 3000 * run.fails); return; }
      dlAllRun = null; dlTile.msg = L('توقف التنزيل. تحقّق من الاتصال ثم اضغط «متابعة».', 'Download stopped. Check your connection, then tap Resume.'); dlRefresh();
    });
  }
   
  var dlConfirm = null, dlDelAsk = null;
  var dlManagerWho = '', dlStandalone = false, dlFromPicker = false;
  function dlOpen(who) {
    dlManagerWho = typeof who === 'string' && RECITERS.some(function (r) { return r[0] === who; }) ? who : reciter.value;
    var fromPicker = !!(reciterDownloads.isOpen && reciterDownloads.isOpen());
    dlFromPicker = dlFromPicker || fromPicker;
    if (fromPicker) reciterDownloads.close();
    $('dlm')._dlClosing = false;
    var m = $('dlm'); clearTimeout(m._t);
    dlStandalone = $('settings').hidden;
    if (dlStandalone) { var bd = $('settings-backdrop'); clearTimeout(bd._t); bd.hidden = false; bd.style.opacity = ''; bd.classList.add('in'); body.classList.add('locked'); }
    m.hidden = false; m.style.transform = ''; m.scrollTop = 0;
    void m.offsetHeight; m.classList.add('in');
    $('dlm-title').textContent = L('إدارة التنزيلات', 'Manage downloads'); $('dlm-back-t').textContent = L('رجوع', 'Back');
    dlConfirm = null; dlDelAsk = null; dlRender();
    Promise.all([dlScan(), dlEstimate()]).then(function () { dlCheckPersist(); dlRender(); return dlFillSizes(); }).then(dlRender);
    setTimeout(function () { $('dlm-back').focus({ preventScroll: true }); }, 60);
  }
  function dlClose(keepTransform, back) {
    var m = $('dlm'); if (m.hidden || m._dlClosing) return; m._dlClosing = true;
    var ownBackdrop = dlStandalone, returnPicker = !!(back && dlFromPicker);
    dlStandalone = false; dlFromPicker = false;
    m.classList.remove('in', 'dragging'); clearTimeout(m._t);
    if (!keepTransform) m.style.transform = '';
    function done() {
      m.hidden = true; m._dlClosing = false; m.style.transform = '';
      if (ownBackdrop) { var bd = $('settings-backdrop'); bd.classList.remove('in'); bd.hidden = true; bd.style.opacity = ''; body.classList.remove('locked'); }
      if (returnPicker && reciterDownloads.open) { reciterDownloads.open(); requestAnimationFrame(function () { var b = document.querySelector('.rp-downloads'); if (b) b.focus({ preventScroll: true }); }); }
      else if (ownBackdrop) { var pick = document.querySelector('.reciter-pick'); if (pick && pick.getClientRects().length) pick.focus({ preventScroll: true }); }
    }
    if (reduceMotion) done(); else m._t = setTimeout(done, SHEET_MS);
  }

  function dlOpenQuota(who) { dlQuota = true; dlOpen(who); }
  $('dlm-back').addEventListener('click', function () { dlClose(false, true); });
  draggable($('dlm'), $('settings-backdrop'), function () { dlClose(true); });
  $('dlm').addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var bs = Array.prototype.filter.call(this.querySelectorAll('button,input,select,a[href],[tabindex]'), function (n) { return !n.disabled && n.tabIndex >= 0 && n.getClientRects().length; });
    if (!bs.length) return;
    var i = bs.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); bs[bs.length - 1].focus(); }
    else if (!e.shiftKey && (i < 0 || i === bs.length - 1)) { e.preventDefault(); bs[0].focus(); }
  });
  function dlBtn(cls, text, fn) { var b = el('button', 'dl-btn ' + cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function dlRow(label, val) { var r = el('div', 'ig-row'); r.appendChild(el('span', 'ig-label', label)); if (val != null) r.appendChild(el('span', 'ig-val', val)); return r; }
  function dlAllUi() {
    var box = $('dlm-all'); if (!box) return;
    var who = dlManagerWho || reciter.value, n = dlCount(who), mine = dlCur && dlCur.all && dlCur.who === who;
    box.textContent = '';
    var row = el('div', 'ig-row dl-allrow'), lab = el('span', 'ig-label');
    lab.appendChild(el('b', '', L('كل السور', 'All surahs')));
    lab.appendChild(el('small', '', L('محفوظة ', 'Saved ') + dlN(n) + L(' من ', ' of ') + dlN(114) + (dlBytes(who) ? ' · ' + dlSize(dlBytes(who)) : '')));
    row.appendChild(lab);
    var paused = !dlAllRun && dlAll && dlAll.who === who && n < 114;
    if (mine || (dlAllRun && dlAllRun.who === who)) row.appendChild(dlBtn('dl-stop', L('إلغاء', 'Cancel'), function () { dlCancel(); }));
    else if (n < 114) row.appendChild(dlBtn('dl-go', paused ? L('متابعة', 'Resume') : L('تنزيل كل السور', 'Download all'), function () { dlAskAll(who); }));
    else row.appendChild(el('span', 'ig-val', L('مكتمل ✓', 'Complete ✓')));
    box.appendChild(row);
    if (mine) {
      var p = dlPct(dlCur.got, dlCur.total), pr = el('div', 'dl-prog');
      pr.appendChild(el('small', '', dlSurahName(dlCur.s) + ' · ' + dlProgTxt(p)));
      var bar = el('span', 'dl-bar' + (p < 0 ? ' dl-ind' : '')); bar.appendChild(el('i')); bar.style.setProperty('--p', String(Math.max(0, (dlCur.done + Math.max(p, 0) / 100) / 114)));
      pr.appendChild(bar); box.appendChild(pr);
    } else if (dlTile.msg && dlAll && dlAll.who === who) box.appendChild(el('p', 'dl-msg', dlTile.msg));
    if (dlConfirm && dlConfirm.who === who && !mine) {
      var c = el('div', 'dl-confirm'), left = dlLeft(who).length;
      if (dlConfirm.est === undefined) c.appendChild(el('p', '', L('جارٍ حساب الحجم…', 'Working out the size…')));
      else {
        c.appendChild(el('p', '', L('سيتم تنزيل ', 'This will download ') + dlN(left) + L(' سورة', ' surahs') + (dlConfirm.est ? L(' (حوالي ', ' (about ') + dlSize(dlConfirm.est) + ')' : '') + '.'));
        var cell = navigator.connection && (navigator.connection.type === 'cellular' || navigator.connection.saveData);
        c.appendChild(el('p', 'dl-hint', cell ? L('أنت على بيانات الجوال. يُفضّل الاتصال بشبكة Wi‑Fi.', 'You are on mobile data. Wi‑Fi is recommended.') : L('يُفضّل الاتصال بشبكة Wi‑Fi. يمكنك الإيقاف والمتابعة لاحقًا.', 'Wi‑Fi is recommended. You can stop and resume later.')));
        if (dlConfirm.est && dlFree != null && dlConfirm.est > dlFree) c.appendChild(el('p', 'dl-warn', L('المساحة غير كافية على الأرجح', 'Probably not enough space') + ' (' + L('المتاح ', 'free ') + dlSize(dlFree) + ').'));
        var acts = el('div', 'dl-acts');
        acts.appendChild(dlBtn('dl-go', L('ابدأ التنزيل', 'Start download'), function () { dlConfirm = null; dlAllStart(who); dlRender(); }));
        acts.appendChild(dlBtn('dl-plain', L('تراجع', 'Not now'), function () { dlConfirm = null; dlRender(); }));
        c.appendChild(acts);
      }
      box.appendChild(c);
    }
  }
  function dlAskAll(who) {
    if (!window.caches) return;
    dlConfirm = { who: who }; dlRender();
    var me = dlConfirm;
    Promise.all([dlEstimateAll(who).catch(function () { return null; }), dlEstimate()]).then(function (r) { if (dlConfirm === me) { me.est = r[0]; dlRender(); } });
  }
  function dlRender() {
    var b = $('dlm-body'); if (!b) return;
    b.textContent = '';
    var who = dlManagerWho || reciter.value;
    if (!window.caches) { b.appendChild(el('p', 'dl-msg', L('المتصفح لا يدعم الحفظ دون اتصال.', 'This browser cannot save for offline use.'))); return; }
    if (dlQuota) {
      var q = el('div', 'dl-quota'); q.appendChild(el('b', '', L('المساحة غير كافية', 'Not enough space')));
      q.appendChild(el('p', '', L('احذف تلاوات قرّاء آخرين أو سورًا لا تحتاجها لتوفير مساحة، ثم حاول مرة أخرى.', 'Delete other reciters or surahs you don\'t need to free space, then try again.')));
      b.appendChild(q);
    }
    b.appendChild(el('h3', 'ig-head', L('التخزين', 'Storage')));
    var g = el('div', 'ig'), total = 0; Object.keys(dlSaved).forEach(function (w) { total += dlBytes(w); });
    g.appendChild(dlRow(L('المساحة المتاحة تقريبًا', 'Free space (approx.)'), dlFree == null ? '—' : dlSize(dlFree)));
    g.appendChild(dlRow(L('تلاوات القرآن المحفوظة', 'Saved Quran audio'), dlSize(total)));
    g.appendChild(dlRow(L('حماية التنزيلات من الحذف', 'Protected from clean-up'), dlPersist == null ? '—' : dlPersist ? L('مفعّلة ✓', 'On ✓') : L('غير مفعّلة', 'Off')));
    b.appendChild(g);
    b.appendChild(el('h3', 'ig-head', L('القارئ المختار: ', 'Chosen reciter: ') + dlRec(who)));
    var all = el('div', 'ig'); all.id = 'dlm-all'; b.appendChild(all); dlAllUi();
    b.appendChild(el('h3', 'ig-head', L('القرّاء المحفوظون', 'Saved reciters')));
    var list = el('div', 'ig'), whos = Object.keys(dlSaved).filter(function (w) { return dlCount(w) > 0; });
    whos.sort(function (a, c) { return (a === who ? -1 : 0) - (c === who ? -1 : 0) || dlBytes(c) - dlBytes(a); });
    if (!whos.length) list.appendChild(el('p', 'dl-msg', L('لا توجد تلاوات محفوظة بعد.', 'No saved recitations yet.')));
    whos.forEach(function (w) {
      var r = el('div', 'ig-row'), lab = el('span', 'ig-label');
      lab.appendChild(el('b', '', dlRec(w) + (w === who ? L(' (المختار)', ' (chosen)') : '')));
      var n = dlCount(w); lab.appendChild(el('small', '', (dlEn() ? n + (n === 1 ? ' surah' : ' surahs') : n === 1 ? 'سورة واحدة' : n === 2 ? 'سورتان' : dlN(n) + (n <= 10 ? ' سور' : ' سورة')) + ' · ' + dlSize(dlBytes(w))));
      r.appendChild(lab);
      var busy = dlCur && dlCur.who === w, ask = dlDelAsk === w;
      var del = dlBtn('dl-red' + (ask ? ' dl-ask' : ''), ask ? L('تأكيد الحذف', 'Confirm delete') : L('حذف الكل', 'Delete all'), function () {
        if (!ask) { dlDelAsk = w; dlRender(); return; }
        dlDelAsk = null; if (dlAll && dlAll.who === w) { dlAll = null; forget('dl.all'); }
        dlDelete(w, Object.keys(dlSaved[w] || {}).map(Number));
      });
      if (busy) del.disabled = true;
      r.appendChild(del); list.appendChild(r);
    });
    b.appendChild(list);
  }
  reciter.addEventListener('change', function () { dlTile.msg = ''; dlConfirm = null; dlRefresh(); });
  $('contents-open').addEventListener('click', dlMarks);
   
  window.addEventListener('online', function () { setTimeout(tvRefresh, 3000); });  
  dlScan().then(function () {
    dlCheckPersist(); dlRefresh(); setTimeout(tvRefresh, 6000);
    if (dlAll && dlCount(dlAll.who) < 114) setTimeout(function () { toast(L('تنزيل كل السور متوقف عند ', 'Download all paused at ') + dlN(dlCount(dlAll.who)) + '/' + dlN(114) + L(' — تابعه من «إدارة التنزيلات».', ' — resume it from Manage downloads.'), 5000); }, 1500);
    else if (dlAll) { dlAll = null; forget('dl.all'); }
  });
   

   
  function juzOf(surah, ayah) { for (var j = JUZ.length - 1; j >= 0; j--) if (JUZ[j][0] < surah || (JUZ[j][0] === surah && JUZ[j][1] <= ayah)) return j + 1; return 1; }
   
  var contentsBuilt = false;
  function buildContents() {
    if (contentsBuilt) return; contentsBuilt = true;
    var index = $('index'), rail = $('juz-rail'), lastJuz = 0;
    data.surahs.forEach(function (s, i) {
      var n = i + 1, juz = juzOf(n, 1);
       
      while (lastJuz < juz) {
        lastJuz++; var h = el('li', 'juz', 'الجزء ' + toArabic(lastJuz)); h.id = 'juz-' + lastJuz; index.appendChild(h);
        var js = JUZ[lastJuz - 1]; if (js[1] === 1 && js[0] === n) continue;
        (function (cs, ca) {
          var cl = el('li'), cb = el('button', 'sura'); cb.type = 'button'; cb.setAttribute('data-surah', cs);
          cb.appendChild(el('span', 'no', toArabic(cs)));
          var ct = el('span'); ct.appendChild(el('b', '', 'سورة ' + data.surahs[cs - 1].name));
          var sm = el('small', '', qTxtEn() ? qT84('تتمة من الآية {n}', 'Continues from ayah {n}').replace('{n}', ca) : 'تتمة من الآية ' + toArabic(ca)); sm.setAttribute('data-no-i18n', ''); ct.appendChild(sm);
          cb.appendChild(ct); cl.appendChild(cb); index.appendChild(cl);
          cb.addEventListener('click', function () { closeContents(); history.replaceState(null, '', '#' + cs + ':' + ca); show(cs, ca); });
        })(js[0], js[1]);
      }
      var li = el('li'), b = el('button', 'sura'); b.type = 'button'; b.setAttribute('data-surah', n);
       
      li.__qfNames = s.name + ' ' + searchNames[i];
      b.appendChild(el('span', 'no', toArabic(n)));
      var t = el('span'); t.appendChild(el('b', '', 'سورة ' + s.name));
      t.appendChild(q82Meta(n, true) || q82Wait(el('small', '', ayahN(qCount(n)) + (digitsWest ? ' · ' : '، ') + (MEDINAN.indexOf(n) >= 0 ? 'مدنية' : 'مكية')), n, true));  
      b.appendChild(t); li.appendChild(b); index.appendChild(li);
      b.addEventListener('click', function () {
        closeContents();
        if (n !== current) { go(n); return; }
         
        if (readerNavigationPending()) {
          readerRequest.done = true;
          history.replaceState(null, '', '#' + current);
        }
      });
    });
    for (var j = 1; j <= 30; j++) { var sp = el('span', '', toArabic(j)); sp.setAttribute('data-juz', j); rail.appendChild(sp); }
    function jump(e) {
      var target = document.elementFromPoint(e.clientX, e.clientY), j = target && target.getAttribute('data-juz');
      if (!j) return;
      for (var k = Number(j); k >= 1; k--) { var h = document.getElementById('juz-' + k); if (h) { h.scrollIntoView(); return; } }
    }
    rail.addEventListener('pointerdown', function (e) { rail.setPointerCapture(e.pointerId); jump(e); });
    rail.addEventListener('pointermove', function (e) { if (rail.hasPointerCapture(e.pointerId)) jump(e); });
  }
   
  function buildParts() {
    if (!window.JawnaLab || !JawnaLab.on('qparts') || $('contents-tabs')) return;
    var tabs = el('div', 'contents-tabs'), index = $('index'), panels = [index], buttons = [];
    tabs.id = 'contents-tabs'; tabs.setAttribute('data-no-i18n', ''); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', qTx('الفهرس', 'Index'));
    index.parentNode.insertBefore(tabs, index);
    ['السور', 'الأجزاء', 'الأحزاب'].forEach(function (name, i) {
      var b = el('button', '', qFontEnglish ? ['Surahs', 'Juz', 'Hizb'][i] : i === 2 && qTxtEn() ? qT84('أحزاب القرآن', 'Hizb') : name  ); b.type = 'button'; b.id = 'contents-tab-' + i;
      b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === 0)); b.tabIndex = i ? -1 : 0;
      var panel = index;
      if (i) { panel = el('ol', 'index parts-index'); panel.id = 'contents-parts-' + i; panel.hidden = true; index.parentNode.insertBefore(panel, $('juz-rail')); panels.push(panel); }
      panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', b.id); b.setAttribute('aria-controls', panel.id);
      function choose() {
        panels.forEach(function (p, n) { p.hidden = n !== i; buttons[n].setAttribute('aria-selected', String(n === i)); buttons[n].tabIndex = n === i ? 0 : -1; });
        $('juz-rail').hidden = i !== 0;
        if (i && !panel.childNodes.length) fillParts(panel, i);
      }
      b.addEventListener('click', choose);
      b.addEventListener('keydown', function (e) { if (!/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) return; e.preventDefault(); var n = e.key === 'Home' ? 0 : e.key === 'End' ? 2 : (i + (e.key === 'ArrowRight' ? -1 : 1) + 3) % 3; buttons[n].click(); buttons[n].focus(); });
      buttons.push(b); tabs.appendChild(b);
    });
  }
  function fillParts(panel, kind) {
    panel.setAttribute('aria-busy', 'true');
    readerFull().then(function () {
      panel.textContent = ''; panel.removeAttribute('aria-busy');
      var starts = kind === 1 ? JUZ.map(function (x) { return gIndex(x[0], x[1]); }) : HIZB.filter(function (_, i) { return i % 4 === 0; });
      starts.forEach(function (g, i) {
        var at = fromG(g), row = qRow(at[0], at[1]), li = el('li'), b = el('button', 'sura'), text = el('span'); b.type = 'button';
        b.appendChild(el('span', 'no', toArabic(i + 1)));
        var title = el('b', '', row[0].split(/\s+/).slice(0, 4).join(' ')); title.setAttribute('data-no-i18n', ''); text.appendChild(title);
        var info = el('small'); info.appendChild(el('span', '', 'سورة ' + data.surahs[at[0] - 1].name));
        info.appendChild(document.createTextNode(' · ' + toArabic(at[0]) + ':' + toArabic(at[1]) + ' · '));
        info.appendChild(el('span', '', 'صفحة')); info.appendChild(document.createTextNode(' ' + toArabic(pageOfG(g))));
        text.appendChild(info); b.appendChild(text); li.appendChild(b); panel.appendChild(li);
        b.addEventListener('click', function () { closeContents(); history.replaceState(null, '', '#' + at[0] + ':' + at[1]); show(at[0], at[1]); });
      });
      qfApply();
    }).catch(function () { panel.removeAttribute('aria-busy'); var b = el('button', 'sura', qTx('تعذر التحميل، اضغط للمحاولة', 'Could not load. Tap to retry.')); panel.appendChild(b); b.addEventListener('click', function () { panel.textContent = ''; fillParts(panel, kind); }); });
  }
   
  function qfDigits(x) { return String(x || '').replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); }).replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); }); }
  function qfNorm(x) { return plain(qfDigits(x)).replace(/سوره\s*/g, '').toLowerCase(); }
  function qfApply() {
    var box = $('contents-find'); if (!box) return;
    var q = qfNorm(box.value), num = /^\d+$/.test(q) ? q : '';
    var lists = [$('index'), $('contents-parts-1'), $('contents-parts-2')];
    lists.forEach(function (list) {
      if (!list) return;
      var heads = [], lastHead = null, any = false;
      Array.prototype.forEach.call(list.children, function (li) {
        if (li.classList.contains('juz')) { lastHead = { li: li, n: 0 }; heads.push(lastHead); li.hidden = !!q; return; }
        var no = li.querySelector('.no'), ok = true;
        if (q) {
          if (num) ok = !!no && qfDigits(no.textContent).trim() === num;
          else { if (!li.__qf) li.__qf = qfNorm(li.textContent + ' ' + (li.__qfNames || '')); ok = li.__qf.indexOf(q) >= 0; }
        }
        li.hidden = !ok; if (ok) any = true;
      });
      var empty = list.querySelector(':scope > .qf-empty');
      if (q && !any && list.children.length) { if (!empty) { empty = el('li', 'qf-empty', qTx('لا توجد نتائج', 'No results')); list.appendChild(empty); } empty.hidden = false; }
      else if (empty) empty.hidden = true;
    });
    var rail = $('juz-rail'); if (rail) rail.classList.toggle('qf-off', !!q); var ct = $('contents'); if (ct) ct.classList.toggle('qf-on', !!q);
  }
  function buildFind() {
    if ($('contents-find')) return;
    var lab = el('label', 'search-field contents-find'); lab.setAttribute('data-no-i18n', '');
    lab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4 20.5 20.5"/></svg>';
    var inp = document.createElement('input'); inp.id = 'contents-find'; inp.type = 'search'; inp.className = 'search-q'; inp.setAttribute('enterkeyhint', 'search'); inp.autocomplete = 'off';
    inp.placeholder = qTx('ابحث عن سورة أو جزء أو حزب', 'Search surah, juz or hizb'); inp.setAttribute('aria-label', inp.placeholder);
    lab.appendChild(inp); $('index').parentNode.insertBefore(lab, $('index'));
    inp.addEventListener('input', qfApply);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('#contents-tabs button')) setTimeout(qfApply, 0); }, true);
  }
  function openContents() {
    setHud(false);  
    buildContents(); buildParts(); buildFind();
    $('contents-find').value = ''; qfApply();
    $('contents').classList.add('cx-near');
    present($('contents')); body.style.overflow = 'hidden';
    setTimeout(function () { $('contents-close').focus({ preventScroll: true }); }, 60);
    document.querySelectorAll('.sura').forEach(function (b) { b.classList.toggle('current', Number(b.getAttribute('data-surah')) === current); });
    var cur = document.querySelector('.sura.current'); if (cur && !$('index').hidden) cur.scrollIntoView({ block: 'center' });
    clearTimeout(cxT); cxT = setTimeout(contentsFull, SHEET_MS + 80);
  }
   
  var cxT = 0;
  function contentsFull() {
    var c = $('contents'), rows = $('index').children, i, r, at = null; if (c.hidden || !c.classList.contains('cx-near')) return;
    for (i = 0; i < rows.length; i++) { r = rows[i].getBoundingClientRect(); if (r.bottom > 0) { at = rows[i]; break; } }
    c.classList.remove('cx-near'); if (at) c.scrollTop += at.getBoundingClientRect().top - r.top;
  }
  function contentsIdle() { if (!data || contentsBuilt || document.hidden) return; buildContents(); buildParts(); buildFind(); }  
  window.addEventListener('load', function () { setTimeout(function () { (window.requestIdleCallback || function (f) { setTimeout(f, 1); })(contentsIdle); }, 1500); });
  function closeContents(now) { dismiss($('contents'), null, now === true); body.style.overflow = ''; }
  $('contents-open').addEventListener('click', function () { if (data) openContents(); });
  $('contents-close').addEventListener('click', closeContents);

   
  var searchIndex = null, searchTimer = null;
  function plain(s) {
    return s.replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[اء]/g, '').replace(/\s+/g, ' ').trim();
  }
  

  function qsChar(c, prev) {
    if (c === 'ٰ') return 'ٰ';  
    if (c === 'ٔ' || c === 'ٕ' || c === 'ء' || c === 'ؤ' || c === 'ئ') return 'ء';
    if (c === 'ۥ') return 'ۥ';
    if (c === 'ۦ' || c === 'ۧ') return 'ۦ';
    if (/[ؐ-ًؚ-ٟۖ-ۭـ]/.test(c)) return '';
    if (/[ٱأإآا]/.test(c)) return 'ا';
    if (c === 'ى' || c === 'ی') return 'ي';
    if (c === 'ة') return 'ه';
    if (c === 'ک') return 'ك';
    if (/\s/.test(c)) return ' ';
    return /[ء-ي]/.test(c) ? c : '';
  }
  function qsNorm(text, withMap) {
    var p = '', map = withMap ? [] : null;
    for (var i = 0; i < text.length; i++) {
      var c = qsChar(text[i]);
      if (!c || (c === ' ' && (!p || p[p.length - 1] === ' '))) continue;
      p += c; if (map) map.push(i);
    }
    if (p[p.length - 1] === ' ') { p = p.slice(0, -1); if (map) map.pop(); }
    return withMap ? { p: p, map: map } : p;
  }
  function qsRegex(raw, flags) {
    var q = qsNorm(String(raw || '')), src = '';
    var isL = function (ch) { return !!ch && ch !== ' '; };
    for (var i = 0; i < q.length; i++) {
      var c = q[i], pv = q[i - 1], nx = q[i + 1], medial = isL(pv) && isL(nx);
      if (c === ' ') { src += ' ?'; continue; }
      if (c === 'ا') src += medial ? '[وي]?[اءٰ]' : isL(pv) ? '[اءۥۦٰ]' : 'ء?ا';
      else if (c === 'ء') src += medial ? '[وي]?[اءٰ]' : 'ء';
      else if (c === 'و') src += '[وۥ]';
      else if (c === 'ي') src += '[يۦ]';
      else if (c === 'ۥ' || c === 'ۦ' || c === 'ٰ') src += '[وۥيۦٰا]?';
      else src += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (isL(nx)) src += '[ءۥۦٰ]?';
    }
    return { re: new RegExp(src, flags || ''), len: q.replace(/ /g, '').length };
  }
  function qsHit(text, rx) {
    var n = qsNorm(text, true), p = n.p, map = n.map, marks = [], re = new RegExp(rx.re.source, 'g'), m;
    while ((m = re.exec(p))) {
      if (!m[0].length) { re.lastIndex++; continue; }
      var a = map[m.index], b = map[m.index + m[0].length - 1];
      while (a > 0 && !/\s/.test(text[a - 1])) a--;
      while (b + 1 < text.length && !/\s/.test(text[b + 1])) b++;
      if (marks.length && a <= marks[marks.length - 1][1] + 1) marks[marks.length - 1][1] = Math.max(b, marks[marks.length - 1][1]); else marks.push([a, b]);
    }
    var out = document.createDocumentFragment(), last = 0;
    marks.forEach(function (mk) {
      if (mk[0] > last) out.appendChild(document.createTextNode(text.slice(last, mk[0])));
      out.appendChild(el('mark', 'q-hit', text.slice(mk[0], mk[1] + 1))); last = mk[1] + 1;
    });
    if (last < text.length) out.appendChild(document.createTextNode(text.slice(last)));
    return out;
  }
   
  function q82L() { try { return (window.JawnaSettings && JawnaSettings.lang && JawnaSettings.lang()) || 'ar'; } catch (_) { return 'ar'; } }
  function q82T(a) { try { if (JawnaSettings.i18nOk && !JawnaSettings.i18nOk()) return null; var o = JawnaSettings.t(a); return o && o !== a ? o : null; } catch (_) { return null; } }
  function q82Ayahs(n) { var l = q82L(); if (l === 'ar') return null; if (l === 'en') return n + (n === 1 ? ' ayah' : ' ayahs'); var c = 'other'; try { c = new Intl.PluralRules(l).select(n); } catch (_) {} var f = q82T('{n} آية#' + c) || q82T('{n} آية#other'); return f ? f.replace('{n}', String(n)) : null; }
   
  function q82Wait(node, s, cf) { if (q82L() !== 'ar') { node.setAttribute('data-q82s', s); if (cf) node.setAttribute('data-q82c', '1'); } return node; }
  window.addEventListener('jawna:i18n-ready', function () { try { document.querySelectorAll('[data-q82s]').forEach(function (o) { var nw = q82Meta(+o.getAttribute('data-q82s'), o.hasAttribute('data-q82c')); if (nw && o.parentNode) o.parentNode.replaceChild(nw, o); }); var pl = $('pg-label'); if (pl && pl.getAttribute('data-q82p')) { var pg = q82T('صفحة'), v = pl.getAttribute('data-q82p').split('/'); if (pg && !qpEn()) pl.textContent = pg + ' ' + v[0] + ' / ' + v[1]; } } catch (_) {} });
  function q82Meta(s, countFirst) { var l = q82L(), a = q82Ayahs(qCount(s)); if (!a) return null; var med = MEDINAN.indexOf(s) >= 0, w = l === 'en' ? (med ? 'Medinan' : 'Meccan') : q82T(med ? 'مدنية' : 'مكية'); if (!w) return null; var sm = el('small', countFirst ? '' : 'smeta', countFirst ? a + ' · ' + w : w + ' · ' + a); sm.dir = 'auto'; sm.setAttribute('data-no-i18n', ''); return sm; }
    function ayahN(n) { n = Number(n); return n === 1 ? 'آية واحدة' : n === 2 ? 'آيتان' : n >= 3 && n <= 10 ? toArabic(n) + ' آيات' : toArabic(n) + ' آية'; }
   
   
  function plainChar(c) {
    if (/[ؐ-ًؚ-ٰٟۖ-ۭـ]/.test(c)) return '';
    c = c.replace(/[ٱأإآ]/, 'ا').replace('ى', 'ي').replace('ة', 'ه').replace('ؤ', 'و').replace('ئ', 'ي');
    return /[اء]/.test(c) ? '' : (/\s/.test(c) ? ' ' : c);
  }
  function hitHtml(text, q) {
    var p = '', map = [];
    for (var i = 0; i < text.length; i++) { var c = plainChar(text[i]); if (!c || (c === ' ' && (!p || p[p.length - 1] === ' '))) continue; p += c; map.push(i); }
    var marks = [], from = 0, at;
    while ((at = p.indexOf(q, from)) >= 0) {
      var a = map[at], b = map[at + q.length - 1];
      while (a > 0 && !/\s/.test(text[a - 1])) a--;                  
      while (b + 1 < text.length && !/\s/.test(text[b + 1])) b++;   
      if (marks.length && a <= marks[marks.length - 1][1] + 1) marks[marks.length - 1][1] = Math.max(b, marks[marks.length - 1][1]); else marks.push([a, b]);
      from = at + q.length;
    }
    var out = document.createDocumentFragment(), last = 0;
    marks.forEach(function (m) {
      if (m[0] > last) out.appendChild(document.createTextNode(text.slice(last, m[0])));
      out.appendChild(el('mark', 'q-hit', text.slice(m[0], m[1] + 1))); last = m[1] + 1;
    });
    if (last < text.length) out.appendChild(document.createTextNode(text.slice(last)));
    return out;
  }
   
  var searchNames = ["Al-Fatihah", "Al-Baqarah", "Al 'Imran", "An-Nisa'", "Al-Ma'idah", "Al-An'am", "Al-A'raf", "Al-Anfal", "At-Tawbah", "Yunus", "Hud", "Yusuf", "Ar-Ra'd", "Ibrahim", "Al-Hijr", "An-Nahl", "Al-Isra'", "Al-Kahf", "Maryam", "Ta-Ha", "Al-Anbiya'", "Al-Hajj", "Al-Mu'minun", "An-Nur", "Al-Furqan", "Ash-Shu'ara'", "An-Naml", "Al-Qasas", "Al-'Ankabut", "Ar-Rum", "Luqman", "As-Sajdah", "Al-Ahzab", "Saba'", "Fatir", "Ya-Sin", "As-Saffat", "Sad", "Az-Zumar", "Ghafir", "Fussilat", "Ash-Shura", "Az-Zukhruf", "Ad-Dukhan", "Al-Jathiyah", "Al-Ahqaf", "Muhammad", "Al-Fath", "Al-Hujurat", "Qaf", "Adh-Dhariyat", "At-Tur", "An-Najm", "Al-Qamar", "Ar-Rahman", "Al-Waqi'ah", "Al-Hadid", "Al-Mujadilah", "Al-Hashr", "Al-Mumtahanah", "As-Saff", "Al-Jumu'ah", "Al-Munafiqun", "At-Taghabun", "At-Talaq", "At-Tahrim", "Al-Mulk", "Al-Qalam", "Al-Haqqah", "Al-Ma'arij", "Nuh", "Al-Jinn", "Al-Muzzammil", "Al-Muddaththir", "Al-Qiyamah", "Al-Insan", "Al-Mursalat", "An-Naba'", "An-Nazi'at", "'Abasa", "At-Takwir", "Al-Infitar", "Al-Mutaffifin", "Al-Inshiqaq", "Al-Buruj", "At-Tariq", "Al-A'la", "Al-Ghashiyah", "Al-Fajr", "Al-Balad", "Ash-Shams", "Al-Layl", "Ad-Duha", "Ash-Sharh", "At-Tin", "Al-'Alaq", "Al-Qadr", "Al-Bayyinah", "Az-Zalzalah", "Al-'Adiyat", "Al-Qari'ah", "At-Takathur", "Al-'Asr", "Al-Humazah", "Al-Fil", "Quraysh", "Al-Ma'un", "Al-Kawthar", "Al-Kafirun", "An-Nasr", "Al-Masad", "Al-Ikhlas", "Al-Falaq", "An-Nas"];
  var searchAliases = { 2: ['Baqara'], 3: ['Aal Imran', 'Ali Imran'], 9: ['Tauba'], 17: ['Bani Israil'], 23: ['Muminoon'], 36: ['Yaseen', 'Yassin'], 40: ['Mumin'], 51: ['Zariyat'], 55: ['Rehman'], 67: ['Tabarak'], 76: ['Dahr'], 92: ['Lail'], 94: ['Inshirah'], 97: ['Qadar'], 106: ['Quraish'], 108: ['Kausar'], 111: ['Lahab'] };
  var searchVersion = 0, searchTranslations = {};
  function searchLang() { return window.JawnaSettings && JawnaSettings.lang ? JawnaSettings.lang() : (root.lang || 'ar'); }
  function searchL(ar, en) {
    var lang = searchLang();
    if (lang === 'ar') return ar;
    if (lang !== 'en' && window.JawnaSettings && JawnaSettings.tExact) {
      var label = JawnaSettings.tExact(ar);
      if (label && label !== ar) return label;
    }
    return en;
  }
  function searchVerseCount(count, max) {
    var lang = searchLang();
    if (lang !== 'ar' && lang !== 'en') {
      var format;
      try { format = new Intl.NumberFormat(lang); } catch (_) { format = {format:String}; }
      return searchL('النتائج','Results') + ' · ' + (count > max ? format.format(max) + ' / ' : '') + format.format(count);
    }
    return searchL(count + (count > max ? ' · أول ' + max : '') + ' آية',
      count + ' ayahs' + (count > max ? ' · First ' + max + ' results' : ''));
  }
  function searchEmpty() { return searchL('لا توجد نتائج. جرّب كلمة عربية أو اسم سورة أو رقمًا مثل 2:255.', 'No results. Try an Arabic word, a surah name or a number like 2:255.'); }
  function searchYield() { return new Promise(function (resolve) { setTimeout(resolve, 0); }); }
  function searchNameKeys(text) {
    var full = String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(surah|surat|sura)\s+/, '').replace(/[^a-z]/g, '').replace(/ee/g, 'i').replace(/h$/, '');
    return [full, full.replace(/^(ash|adh|al|an|ar|as|at|ad|az)/, '')].filter(function (k) { return k.length >= 2; });
  }
  var searchNameIndex = searchNames.map(function (name, i) { return [name].concat(searchAliases[i + 1] || []).reduce(function (keys, n) { return keys.concat(searchNameKeys(n)); }, []); });
  function searchText(text, withMap) {
    if (!withMap) return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
    var p = '', map = withMap ? [] : null;
    for (var i = 0; i < text.length; i++) {
      var c = text[i].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      if (/\s/.test(c)) c = !p || p[p.length - 1] === ' ' ? '' : ' ';
      p += c; if (map) for (var j = 0; j < c.length; j++) map.push(i);
    }
    if (p[p.length - 1] === ' ') { p = p.slice(0, -1); if (map) map.pop(); }
    return withMap ? { p: p, map: map } : p;
  }
   
  function searchStem(q) {
    if (!/^[a-z]{5,}$/.test(q)) return '';
    var suf = ['fulness', 'iveness', 'ousness', 'ations', 'ation', 'ances', 'ences', 'ness', 'ments', 'ment', 'ance', 'ence', 'ings', 'ing', 'edly', 'ful', 'ies', 'ied', 'ers', 'est', 'ed', 'es', 'ly', 'er', 's', 'y', 'e'];
    for (var i = 0; i < suf.length; i++) { var x = suf[i]; if (q.length - x.length >= 4 && q.slice(-x.length) === x) return q.slice(0, -x.length) + (x === 'y' || x === 'ies' || x === 'ied' ? '(?:y|i)' : ''); }  
    return q;
  }
  function searchHitList(p, query, stemRx) {
    var hits = [], at;
    if (stemRx) { var re = new RegExp(stemRx.source, 'g'), m; while ((m = re.exec(p))) { hits.push([m.index + m[1].length, m[0].length - m[1].length]); if (!m[0].length) re.lastIndex++; } }
    else { at = p.indexOf(query); while (at >= 0) { hits.push([at, query.length]); at = p.indexOf(query, at + query.length); } }
    return hits;
  }
  function searchSnippet(text, query, stemRx) {
    var n = searchText(text, true), hits = searchHitList(n.p, query, stemRx);
    if (!hits.length) return document.createTextNode(text.length > 240 ? text.slice(0, 240) + '…' : text);
    var start = Math.max(0, n.map[hits[0][0]] - 70), end = Math.min(text.length, Math.max(start + 240, n.map[hits[0][0] + hits[0][1] - 1] + 1));
    while (start > 0 && !/\s/.test(text[start - 1])) start--;
    while (end < text.length && !/\s/.test(text[end])) end++;
    var frag = document.createDocumentFragment(), last = start;
    if (start) frag.appendChild(document.createTextNode('…'));
    for (var i = 0; i < hits.length && n.map[hits[i][0]] < end; i++) {
      var a = n.map[hits[i][0]], b = n.map[hits[i][0] + hits[i][1] - 1] + 1;
      if (a < last) continue;
      frag.appendChild(document.createTextNode(text.slice(last, a)));
      frag.appendChild(el('mark', 'q-hit', text.slice(a, b))); last = b;
    }
    frag.appendChild(document.createTextNode(text.slice(last, end) + (end < text.length ? '…' : '')));
    return frag;
  }
  function chosenContentLanguage() {
    return window.JawnaTr && JawnaTr.lang ? JawnaTr.lang() : '';
  }
  async function searchSource() {
    var content = chosenContentLanguage(), lang = content || searchLang();
    var human = (txIndex || []).filter(function (x) { return x.human; });
    function byId(id) { return human.find(function (x) { return x.id === id; }); }
    var legacy = byId(read('txId')), chosen = readJSON('tx', []);
    if (!legacy && Array.isArray(chosen)) {
      for (var i = 0; i < chosen.length && !legacy; i++) legacy = byId(chosen[i]);
    }
    if (!legacy) { var readerTx = txEntry(); if (readerTx && readerTx.human && String(readerTx.lang || '').indexOf(lang) === 0) legacy = readerTx; }  
    var library = window.JawnaTr, selectedEdition = false;
    try { selectedEdition = !!(content && localStorage.getItem('jawna.quran.edition.' + content)); } catch (_) {}
    if (legacy && !selectedEdition) return legacy;
    var localeLegacy = human.find(function (x) { return x.lang === lang; });
    if (!content && localeLegacy) return localeLegacy;
    if (library && lang && lang !== 'ar') {
      var record = await library.entry(lang), q = record && record.items && record.items.quran;
      var ed = q && library.quranEdition(record);
      if (ed && q.machine === false && !ed.machine && ed.code === lang && ed.count === 6236 &&
          ['QuranEnc.com','Tanzil Project'].indexOf(ed.source) >= 0 && ed.publisher && ed.title &&
          /^[a-f0-9]{64}$/.test(ed.sha256) && /^\/quran\/data\/dorar-tr\/[a-z]{2,3}\/[a-z0-9_-]+\/$/.test(ed.path) &&
          ed.path.split('/')[4] === lang) {
        return { id: ed.path + '@' + ed.sha256, path: ed.path, rev: ed.rev || q.rev || record.rev,
          name: ed.title, lang: lang, dir: record.dir === 'rtl' ? 'rtl' : 'ltr' };
      }
      if (content) return null;
    }
    return legacy || localeLegacy || byId('en-sahih') || null;
  }
  var TX_ALL = { 'en-sahih': 1, 'ur-jalandhry': 1, 'id-kemenag': 1, 'fr-hamidullah': 1, 'tr-diyanet': 1, 'bn-khan': 1 };
  function searchLoadTranslation(entry) {
     
    Object.keys(searchTranslations).forEach(function (id) {
      if (id !== entry.id) delete searchTranslations[id];
    });
    var saved = searchTranslations[entry.id];
    if (saved && saved.pending) return saved.pending;
    if (saved && saved.complete) return Promise.resolve(saved);
    if (!saved) saved = searchTranslations[entry.id] = { rows: [], complete: false };
    var next = 1, failed = false;
     
    async function all() {
      if (entry.path || !TX_ALL[entry.id] || Array.isArray(TX[entry.id + ':114'])) return;
      try {
        var r = await fetch('/quran/data/tx/' + encodeURIComponent(entry.id) + '/000.json' + (entry.rev ? '?v=' + encodeURIComponent(entry.rev) : ''));
        if (!r.ok) return; var allv = await r.json();
        if (Array.isArray(allv) && allv.length === 114) allv.forEach(function (p, i) { var k = entry.id + ':' + (i + 1); if (!Array.isArray(TX[k])) { try { TX[k] = parseTx(p); } catch (_) {} } });
      } catch (_) {}
    }
    async function worker() {
      while (next <= 114 && searchTranslations[entry.id] === saved) {
        var s = next++; if (saved.rows[s - 1]) continue;
        try {
          var key = entry.id + ':' + s, lines = entry.path ? null : TX[key];
          if (!Array.isArray(lines)) {
            var folder = entry.path || '/quran/data/tx/' + encodeURIComponent(entry.id) + '/';
            var response = await fetch(folder + pad(s) + '.json' + (entry.rev ? '?v=' + encodeURIComponent(entry.rev) : ''));
            if (!response.ok) throw new Error(response.status);
            var payload = await response.json();
             
            lines = entry.path ? payload.map(function (row) {
              return Array.isArray(row) && typeof row[0] === 'string' ? row[0] : '';
            }) : parseTx(payload);
          }
          if (lines.length !== qCount(s) || lines.some(function (text) { return !text || /^@\d+$/.test(text); })) throw new Error('Incomplete translation');
          var rows = [], slice = performance.now();
          for (var a = 0; a < lines.length; a++) {
            var t82 = String(lines[a]).replace(/^\s*\d+\s*[.)\-–]\s*/, ''); rows.push({ text: t82, norm: searchText(t82) });  
            if (performance.now() - slice > 6) { await searchYield(); slice = performance.now(); }
          }
          if (!entry.path) TX[key] = lines;
          saved.rows[s - 1] = rows;
        } catch (_) { failed = true; }
        await searchYield();
      }
    }
     
      saved.pending = all().then(function () { return Promise.all(Array.from({ length: 16 }, worker)); }).then(function () { saved.complete = !failed && searchTranslations[entry.id] === saved; saved.pending = null; return saved; });
    return saved.pending;
  }
   
  function surahFold(x) { return searchText(x).replace(/[ـ]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^a-z0-9ء-ي]/g, ''); }
  function surahRef(t) {
    var m = /^(?:(سورة|سوره|surah|surat|sura|sure)\s+)?(.*?[a-zء-ي])\s*[:,،-]?\s*(?:(?:الآية|الاية|آية|اية|ayah|verse)\s*)?(\d{1,3})?$/.exec(t);
    if (!m || !(m[1] || m[3]) || !data) return null;
    var latin = /[a-z]/.test(m[2]), k = surahFold(m[2]), keys = latin ? searchNameKeys(m[2]) : [k, 'ال' + k], s = latin ? 0 : { 'ياسين': 36, 'طاها': 20 }[k] || 0;
    if (latin && !m[3]) return null;  
    for (var i = 0; i < 114 && !s; i++) if (latin ? searchNameIndex[i].some(function (n) { return keys.indexOf(n) >= 0; }) : keys.indexOf(surahFold(data.surahs[i].name)) >= 0) s = i + 1;
    if (!s || (m[3] && (+m[3] < 1 || +m[3] > qCount(s)))) return null;
    return ['', String(s), m[3] ? String(+m[3]) : undefined];
  }
  function searchExtra(raw, qrx, ticket, alongsideArabic) {
    var digits = raw.trim().replace(/[٠-٩۰-۹]/g, function (c) { var n = c.charCodeAt(0); return String(n >= 1776 ? n - 1776 : n - 1632); });
    var ref = /^(\d+)\s*(?::\s*(\d+))?$/.exec(digits);
     
    if (!ref) (function () { var t = digits.trim().toLowerCase(), k = t.replace(/[^a-z\u0621-\u064a]/g, ''), m, at = null;
      if (/^(ayat|ayah|aya|ayet)?(ul|al|el|e|i)?kursi$/.test(k) || /^[اأآ]يةالكرسي$/.test(k)) at = [2, 255];
      else if ((m = /^(?:juz|juzz|jus|para|parah|جزء|الجزء)\s*0*(\d{1,2})$/.exec(t)) && +m[1] >= 1 && +m[1] <= 30) at = JUZ[m[1] - 1];
      else if ((m = /^(?:page|pg|p|صفحة|الصفحة)\s*0*(\d{1,3})$/.exec(t)) && +m[1] >= 1 && +m[1] <= PAGE.length) at = fromG(PAGE[m[1] - 1]);
      if (at) { ref = ['', String(at[0]), String(at[1])]; return; }
      ref = surahRef(t); })();
    var latin = /[a-z\u00c0-\u024f\u1e00-\u1eff]/i.test(raw);
     
    if (!alongsideArabic && !ref && !latin && (qrx.len || !raw.trim() || (searchLang() === 'ar' && !chosenContentLanguage()))) return false;
    var out = $('search-results'), counter = $('search-count'), hint = $('search-hint'), MAX = 200, query = searchText(raw).trim(), count = 0, stemRx = null;
    if (!alongsideArabic) { out.textContent = ''; counter.textContent = ''; }
    hint.hidden = true;
    var added = 0;
    function active() { return ticket === searchVersion && $('search-q').value === raw && !$('search').hidden; }
    function title(s) { return searchL('سورة ' + data.surahs[s - 1].name, 'Surah ' + searchNames[s - 1]); }
    function add(s, a, text, entry, targetList) {
      if (added >= MAX) return;
      var li = el('li', 'search-row'), b = el('button'); b.type = 'button'; b.setAttribute('data-no-i18n', '');
      b.appendChild(el('small', '', title(s) + (a ? ' · ' + s + ':' + a : ' · ' + searchL(ayahN(qCount(s)), qCount(s) + ' ayahs'))));
      if (entry) { var tr = el('span', 'search-tx'); tr.dir = entry.dir; tr.lang = entry.lang; tr.setAttribute('translate','no'); var bare = String(text).replace(/\s*\[\d+\]/g, ''); if (!searchHitList(searchText(bare, true).p, query, stemRx).length) bare = text;   tr.appendChild(searchSnippet(bare, query, stemRx)); b.appendChild(tr); }
      if (a) { var ar = el('span', 'search-ar', data.surahs[s - 1].verses[a - 1][0]); ar.lang = 'ar'; ar.dir = 'rtl'; ar.setAttribute('translate','no'); b.appendChild(ar); }
      b.addEventListener('click', function () { closeSearch(); history.replaceState(null, '', '#' + s + (a ? ':' + a : '')); show(s, a); });
      li.appendChild(b); (targetList || out).appendChild(li); added++; return true;
    }
    out.setAttribute('aria-busy', 'false');
    if (ref) {
      var s = Number(ref[1]), a = ref[2] === undefined ? 0 : Number(ref[2]);
      if (s >= 1 && s <= 114 && (ref[2] === undefined || a >= 1 && a <= qCount(s))) add(s, a);
      if (!out.children.length) counter.textContent = searchEmpty();
       
      else if (a && (searchLang() !== 'ar' || chosenContentLanguage())) (async function () {
        try {
          await loadTxIndex(); if (!active()) return;
          var entry = await searchSource(); if (!entry || !active()) return;
          var corpus = await searchLoadTranslation(entry), row = corpus.rows[s - 1] && corpus.rows[s - 1][a - 1], btn = out.querySelector('.search-row button');
          if (!row || !btn || !active()) return;
          var tr = el('span', 'search-tx'); tr.dir = entry.dir; tr.lang = entry.lang; tr.setAttribute('translate', 'no'); tr.textContent = String(row.text).replace(/\s*\[\d+\]/g, '');  
          btn.insertBefore(tr, btn.querySelector('.search-ar'));
        } catch (_) {}
      })();
      return true;
    }
    if (query.length < 2) { hint.hidden = false; return true; }
    if (latin && !alongsideArabic) {
      var keys = searchNameKeys(raw), matches = [];
      searchNameIndex.forEach(function (names, i) {
        var exact = names.some(function (n) { return keys.indexOf(n) >= 0; });
        if (exact || names.some(function (n) { return keys.some(function (k) { return n.indexOf(k) >= 0; }); })) matches.push({ s: i + 1, exact: exact });
      });
      matches.sort(function (a, b) { return Number(b.exact) - Number(a.exact) || a.s - b.s; }).forEach(function (m) { add(m.s, 0); });
    }
    out.setAttribute('aria-busy', 'true');
    if (!alongsideArabic) counter.textContent = searchL('جارٍ البحث في الترجمة…', 'Searching translation…');
    (async function () {
      try {
        await loadTxIndex(); if (!active()) return;
        var entry = await searchSource(); if (!active()) return;
        if (alongsideArabic && (!entry || entry.dir !== 'rtl')) return;
        if (!entry) throw new Error('No human translation');
        var corpus = await searchLoadTranslation(entry); if (!active()) return;
        var stem = /^en/i.test(entry.lang || '') ? searchStem(query) : '';
        if (stem) stemRx = new RegExp('(^|[^a-z0-9])' + stem + '[a-z]*');
         
        var matchesFragment = document.createDocumentFragment(), slice = performance.now();
        for (var s = 0; s < 114; s++) {
          var rows = corpus.rows[s] || [];
          for (var a = 0; a < rows.length; a++) {
            if (stemRx ? stemRx.test(rows[a].norm) : rows[a].norm.indexOf(query) >= 0) { count++; add(s + 1, a + 1, rows[a].text, entry, matchesFragment); }
            if (performance.now() - slice > 6) { await searchYield(); if (!active()) return; slice = performance.now(); }
          }
        }
        if (!active()) return;
        out.appendChild(matchesFragment);
        if (alongsideArabic && corpus.complete && !count) return;
        var canonicalCount = alongsideArabic ? counter.textContent : '';
        if (canonicalCount === searchEmpty()) canonicalCount = '';
        counter.textContent = !corpus.complete ? searchL('تعذر تحميل الترجمة كاملة. تحقق من الاتصال وحاول مجددًا.', "Couldn't load the full translation. Check your connection and try again.") : count ? searchVerseCount(count, MAX) : out.children.length ? '' : searchEmpty();
        if (canonicalCount) counter.prepend(document.createTextNode(canonicalCount + ' · '));
        if (entry.path && count) {
          var editionName = el('bdi', '', String(entry.name).replace(/^[^-]*\btranslation\s*[-–:]\s*/i, ''));  
          editionName.setAttribute('translate','no'); editionName.setAttribute('data-no-i18n','');
          counter.appendChild(document.createTextNode(' · ')); counter.appendChild(editionName);
        }
      } catch (_) { if (active() && (!alongsideArabic || !out.children.length)) counter.textContent = searchL('تعذر تحميل الترجمة. تحقق من الاتصال وحاول مجددًا.', "Couldn't load the translation. Check your connection and try again."); }
      finally { if (active()) out.setAttribute('aria-busy', 'false'); }
    })();
    return true;
  }
  function runSearch() {
    if (!reader.complete) { if (!readerSearchPending) { readerSearchPending = true; readerFull().then(function () { readerSearchPending = false; if (!$('search').hidden) runSearch(); }, function () { readerSearchPending = false; readerError(); }); } return; }
    var raw = $('search-q').value, qrx = qsRegex(raw), out = $('search-results'), count = 0, MAX = 200, ticket = ++searchVersion;
    if (searchExtra(raw, qrx, ticket)) return;
    out.setAttribute('aria-busy', 'false');
    out.textContent = '';
    var hint = $('search-hint');
    if (qrx.len < 2) { $('search-count').textContent = ''; hint.hidden = false; return; }
    hint.hidden = true;
    if (!searchIndex) searchIndex = data.surahs.map(function (s) { return s.verses.map(function (v) { return qsNorm(v[0]); }); });
    var frag = document.createDocumentFragment();
    var trUi = searchLang() !== 'ar' || !!chosenContentLanguage();
    function add(s, a, label, text) { var li = el('li'), b = el('button'); b.type = 'button'; if (trUi && a) { b.setAttribute('data-no-i18n', ''); b.setAttribute('data-sa', s + ':' + a); label = searchL(label, 'Surah ' + searchNames[s - 1] + ' · ' + s + ':' + a); } b.appendChild(el('small', '', label)); if (text) { var sp = el('span'); sp.lang = 'ar'; sp.dir = 'rtl'; sp.setAttribute('data-no-i18n', ''); sp.setAttribute('translate','no'); sp.appendChild(qsHit(text, qrx)); b.appendChild(sp); } b.addEventListener('click', function () { closeSearch(); history.replaceState(null, '', '#' + s + (a ? ':' + a : '')); show(s, a); }); li.appendChild(b); frag.appendChild(li); }
    data.surahs.forEach(function (s, i) { if (qrx.re.test(qsNorm(s.name))) add(i + 1, 0, 'سورة ' + s.name + ' · ' + ayahN(qCount(i + 1))); });
    for (var s = 0; s < searchIndex.length; s++) for (var a = 0; a < searchIndex[s].length; a++) {
      if (!qrx.re.test(searchIndex[s][a])) continue;
      count++; if (count <= MAX) add(s + 1, a + 1, 'سورة ' + data.surahs[s].name + ' : ' + toArabic(a + 1), data.surahs[s].verses[a][0]);
    }
    out.appendChild(frag);
    var found = out.children.length;
    $('search-count').textContent = count ? (count > MAX ? 'أول ' + toArabic(MAX) + ' من ' : '') + (count > MAX ? toArabic(count) + ' آية' : ayahN(count)) : found ? '' : searchEmpty();
     
    if (trUi && count && !/^(ur|fa|ps|ku|sd|ug)$/.test(chosenContentLanguage())) (async function () {
      try {
        await loadTxIndex(); if (ticket !== searchVersion) return;
        var entry = await searchSource(); if (!entry || entry.dir === 'rtl' || ticket !== searchVersion) return;
        var corpus = await searchLoadTranslation(entry); if (ticket !== searchVersion) return;
        out.querySelectorAll('button[data-sa]').forEach(function (btn) {
          var sa = btn.getAttribute('data-sa').split(':'), row = corpus.rows[sa[0] - 1] && corpus.rows[sa[0] - 1][sa[1] - 1];
          if (!row || btn.querySelector('.search-tx')) return;
          var t = String(row.text).replace(/\s*\[\d+\]/g, ''); if (t.length > 240) t = t.slice(0, 230).replace(/\s+\S*$/, '') + '…';
          var tr = el('span', 'search-tx', t); tr.dir = entry.dir; tr.lang = entry.lang; tr.setAttribute('translate', 'no');
          btn.insertBefore(tr, btn.children[1] || null);
        });
      } catch (_) {}
    })();
     
     
    if (/^(ur|fa|ps|ku|sd|ug)$/.test(chosenContentLanguage())) searchExtra(raw, qrx, ticket, true);
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (window.JawnaTr && JawnaTr.on) JawnaTr.on(function () {
      if (!$('search').hidden && $('search-q').value.trim()) runSearch();
    });
  });
   
  var searchWarmed = false;
  function warmSearch() {
    if (searchWarmed) return; searchWarmed = true;
    try { if (searchLang() === 'ar' && !chosenContentLanguage()) return; if (navigator.connection && navigator.connection.saveData) return; } catch (_) { return; }
    (async function () { try { await loadTxIndex(); var entry = await searchSource(); if (entry && entry.dir !== 'rtl') await searchLoadTranslation(entry); } catch (_) { searchWarmed = false; } })();
  }
  function openSearch() { if (!data) return; present($('search')); warmSearch(); setHud(false); body.style.overflow = 'hidden'; $('search-q').focus({ preventScroll: true }); if ($('search-q').value.trim()) runSearch(); }
  function closeSearch(now) { searchVersion++; $('search-results').setAttribute('aria-busy', 'false'); dismiss($('search'), null, now === true); body.style.overflow = ''; $('search-q').blur(); }
  $('search-open').addEventListener('click', openSearch);
  $('search-close').addEventListener('click', closeSearch);
  $('search-q').addEventListener('input', function () { searchVersion++; clearTimeout(searchTimer); searchTimer = setTimeout(runSearch, 200); });

   
  function isHidden(w) { return hifz && !w.classList.contains('rv') && (level !== 'half' || w.classList.contains('alt')); }
  function reveal(w) { if (w && !w.classList.contains('rv')) { w.classList.add('rv'); if (w.closest('.mq')) qtSoon(); } }
  var allShown = false;
  function allLabel(shown) { allShown = shown; $('hz-all').textContent = shown ? 'إخفاء الكل' : 'إظهار الكل'; }
  $('hz-off').addEventListener('click', function () { if (hifz) { $('hifz-toggle').click(); toast(qTx('تم إيقاف الإخفاء', 'Hiding off'), 1800); } });  
  $('hz-all').addEventListener('click', function () {
    if (allShown) document.querySelectorAll('.w.rv').forEach(function (w) { w.classList.remove('rv'); });
    else document.querySelectorAll('.w').forEach(reveal);
    allLabel(!allShown);
    if (listening) buildSeq();
  });
   
  function revealNext() {
    var ws = container().querySelectorAll('.w'); if (!ws.length) return;
    var start = qrAyah(visibleAyah()), first = start && start.querySelector('.w'), from = 0;
    if (first) for (var i = 0; i < ws.length; i++) if (ws[i] === first) { from = i; break; }
    for (var n = 0; n < ws.length; n++) { var w = ws[(from + n) % ws.length]; if (isHidden(w)) { reveal(w); follow(w); haptic(); if (listening) buildSeq(); return; } }
    toast('لا توجد كلمات مخفية', 1600);
  }
  $('hz-next').addEventListener('click', revealNext);
   
  function sweep(x0, y0, x1, y1) {
    var steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6));
    for (var i = 1; i <= steps; i++) {
      var t = document.elementFromPoint(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps);
      var w = t && t.closest && t.closest('#reader .w'); if (w) reveal(w);
    }
  }
   
   
  var drag = null;
  document.addEventListener('pointerdown', function (e) {
    drag = null;
    if (!data || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (!e.target.closest('#reader') || e.target.closest('.pager')) return;
    var w = e.target.closest('.w'), mode = null;
    if (hifz && w && isHidden(w)) mode = 'reveal';
    else if (paged) mode = 'page';
    else if (hifz) mode = 'reveal';
    if (!mode) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, mode: mode, dir: null, did: false, t: Date.now(), type: e.pointerType, dx: 0 };
  });
  document.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.type === 'mouse' && !(e.buttons & 1)) { drag = null; pagesEl.classList.remove('dragging'); return; }
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.dir) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      drag.dir = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v';
       
      if (drag.mode === 'reveal' && !paged && drag.dir === 'v' && drag.type !== 'mouse') { drag = null; return; }
      if (drag.mode === 'page' && drag.dir === 'v') { drag = null; return; }
      if (drag.mode === 'page') pagesEl.classList.add('dragging');
    }
    drag.did = true; drag.dx = dx;
    if (drag.mode === 'reveal') { sweep(drag.lx, drag.ly, e.clientX, e.clientY); drag.lx = e.clientX; drag.ly = e.clientY; return; }
    var off = dx;
    if ((off > 0 && page >= pages - 1 && current === 114) || (off < 0 && page === 0 && current === 1)) off /= 3;
    drag.off = off; if (!drag.raf) drag.raf = requestAnimationFrame(function () { var d = drag; if (!d) return; d.raf = 0; pagesEl.style.transform = 'translate3d(' + (page * stride + spOff + d.off) + 'px,0,0)'; });  
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null; if (d.raf) cancelAnimationFrame(d.raf);  
    if (!d.did) return;
    suppressClick = true; clearTimeout(tapTimer); tapTimer = null;
    if (d.mode !== 'page') return;
    pagesEl.classList.remove('dragging');
    var w = pagesEl.clientWidth || 300, fast = Math.abs(d.dx) > 30 && Date.now() - d.t < 260;
     
    if (e.type !== 'pointercancel' && (Math.abs(d.dx) > w * 0.18 || fast)) turn(d.dx > 0 ? 1 : -1);
    else setPage(page, true);
  }
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);

   
  function normWord(s) { return plain(String(s).replace(/[​-‏]/g, '')).replace(/[^ء-ي ]/g, ''); }
  function near(a, b) {
    if (a === b) return true;
    if (a.length < 4 || b.length < 4 || Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, edits = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++edits > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return edits + (a.length - i) + (b.length - j) <= 1;
  }
   
  function matchAt(spoken, j, end, q) {
    var w = spoken[j];
    for (var k = 0; k <= 3; k++) {
      var a = q(k); if (a == null) break;
      if (a && near(w, a)) return { k: k, q: 1, s: 1 };
      var b = q(k + 1);
      if (b != null && a + b && near(w, a + b)) return { k: k, q: 2, s: 1 };
      if (j + 1 < end && a && near(w + spoken[j + 1], a)) return { k: k, q: 1, s: 2 };
    }
    return null;
  }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null, listening = false, seq = [], seqIdx = 0, consumed = {}, fails = 0, startedAt = 0;
  function qn(i) { var w = seq[i]; if (!w) return null; if (w._n == null) w._n = normWord(w.getAttribute('data-u') || w.textContent); return w._n; }
  function buildSeq() {
    seq = Array.prototype.slice.call(container().querySelectorAll('.w'));
    var start = qrAyah(visibleAyah()), first = start && start.querySelector('.w'), from = Math.max(0, seq.indexOf(first));
    seqIdx = from;
    for (var i = from; i < seq.length; i++) if (isHidden(seq[i])) { var ay = seq[i].closest('[data-key]'); seqIdx = Math.max(0, seq.indexOf(ay.querySelector('.w'))); return; }
  }
  function onResult(e) {
    for (var r = e.resultIndex; r < e.results.length; r++) {
      var res = e.results[r], spoken = normWord(res[0].transcript).split(' ').filter(Boolean);
      var end = res.isFinal ? spoken.length : spoken.length - 1, j = consumed[r] || 0;
      while (j < end && seqIdx < seq.length) {
        var m = matchAt(spoken, j, end, function (k) { return qn(seqIdx + k); });
        if (!m) { j++; continue; }
        for (var n = 0; n < m.k + m.q; n++) { reveal(seq[seqIdx + n]); if (n < m.k && seq[seqIdx + n]) seq[seqIdx + n].classList.add('qerr');   } hzErrSync();
        seqIdx += m.k + m.q; j += m.s;
        follow(seq[seqIdx - 1]);
      }
      consumed[r] = Math.max(consumed[r] || 0, j);
      if (seqIdx >= seq.length && seq.length) { micStop(); toast('أحسنت! أتممت تسميع السورة.'); return; }
    }
  }
  function follow(w) {
    if (!w) return;
    if (paged) { goNode(w); return; }
    var r = w.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 140 || r.top < 60) { quietUntil = Date.now() + 1200; w.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }
  function startRec() {
    if (!listening) return;
    try {
      rec = new SR(); rec.lang = 'ar-SA'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
      consumed = {};
      rec.onresult = onResult;
      rec.onerror = function (e) {
        var err = e && e.error;
        if (err === 'not-allowed' || err === 'service-not-allowed') { micStop(); toast('لا يمكن استخدام الميكروفون. اسمح للموقع باستخدامه من إعدادات المتصفح (وعلى iPhone فعّل الإملاء).', 6000); }
        else if (err === 'audio-capture') { micStop(); toast('لم يُعثر على ميكروفون في هذا الجهاز.'); }
        else if (err === 'network') { micStop(); toast('التعرّف على التلاوة يحتاج اتصالًا بالإنترنت.'); }
      };
      rec.onend = function () {
        rec = null;
        if (!listening) return;
         
        fails = Date.now() - startedAt < 1500 ? fails + 1 : 0;
        if (fails >= 4) { micStop(); toast('توقف الاستماع. اضغط زر الميكروفون للمتابعة.'); return; }
        setTimeout(startRec, 250);
      };
      startedAt = Date.now();
      rec.start();
    } catch (_) { micStop(); toast('تعذر تشغيل التعرّف على الصوت في هذا المتصفح.'); }
  }
  

  var QA = { on: false, gen: 0, results: [], slot: 0, chain: Promise.resolve(), busy: false, net: true, t: 0 };
  var CAN_QA = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext) && window.fetch);
  function qaScript(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  var qaLibP = null;
  function qaLibs() {
    if (!qaLibP) qaLibP = (window.JawnaTasmeeAsr ? Promise.resolve() : qaScript('/islam/tasmee/tasmee-asr.js?v=06465fa3608d'))
      .then(function () { return window.JawnaTasmeeOnDevice ? null : qaScript('/islam/tasmee/tasmee-ondevice.js?v=ce59ba75339c').catch(function () {}); })
      .then(function () { var OD = window.JawnaTasmeeOnDevice; if (OD && OD.init) OD.init().catch(function () {}); })
      .catch(function (e) { qaLibP = null; throw e; });
    return qaLibP;
  }
  function qaPost(pcm, preview) {
    var A = window.JawnaTasmeeAsr, OD = window.JawnaTasmeeOnDevice, od = !!(OD && OD.ready && OD.ready());
    if (od && !QA.net) return OD.transcribe(pcm, '', { preview: preview });
    var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    var body = (preview && A.encodeWavMulaw ? A.encodeWavMulaw : A.encodeWav)(pcm, A.RATE);
    return fetch('/islam/api/asr', { method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: body, signal: ctl ? ctl.signal : undefined, cache: 'no-store' })
      .then(function (r) { clearTimeout(tm); if (!r.ok) throw new Error('asr ' + r.status); QA.net = true; return r.json(); },
        function (e) { clearTimeout(tm); throw e; })
      .catch(function (e) { if (!od) throw e; QA.net = false; return OD.transcribe(pcm, '', { preview: preview }); });
  }
  function qaFeed(slot, text, fin) {
    if (!QA.on || !listening) return;
    QA.results[slot] = { 0: { transcript: String(text || '') }, length: 1, isFinal: fin };
    onResult({ resultIndex: slot, results: QA.results });
  }
  function qaRun(pcm, slot, fin) {
    var g = QA.gen;
    QA.chain = QA.chain.then(function () {
      if (g !== QA.gen || !QA.on) return;
      if (!fin && slot !== QA.slot) return;  
      QA.busy = true;
      return qaPost(pcm, !fin).then(function (j) { QA.busy = false; QA.fails = 0; if (g === QA.gen) qaFeed(slot, j && j.text, fin); },
        function () { QA.busy = false; if (g !== QA.gen) return; QA.fails = (QA.fails || 0) + 1; if (QA.fails >= 3) { micStop(); toast('التعرّف على التلاوة يحتاج اتصالًا بالإنترنت.'); } });
    });
  }
  

  

  var MK = { quick: false, keep: false, ring: [], abs: 0, base: 0, hold: false, said: false, from: 0, till: 0, fin: false, idle: 0 };
  function tlPush(g, pcm) {
    var d = pcm.length / 16; MK.ring.push({ t: MK.abs, d: d, p: pcm }); MK.abs += d;
    while (MK.ring.length && MK.abs - MK.ring[0].t > 60000) MK.ring.shift();
    if (MK.hold) return;
    tlSurah(g); window.JawnaTilawa.push(pcm);
  }
  function tlAway(g, x) {
    if (!listening || g !== QA.gen || TLR.sw || !body.classList.contains('qrec') || !(x.s >= 1 && x.s <= 114) || x.s === current) return;
    if (x.s === MK.from && MK.base + x.t < MK.till) return;  
    var t0 = MK.said ? Math.max(0, MK.base + x.t - 4000) : MK.base, old = TLR.words[0].s;
    TLR.sw = 1; MK.hold = true;
    function done() { TLR.sw = 0; MK.hold = false; }
    show(x.s, x.a);
    tlBegin(g, x).then(function (ok) {
      if (!ok || g !== QA.gen) { done(); return; }
      var keep = MK.ring.filter(function (e) { return e.t + e.d > t0; });
      MK.base = keep.length ? keep[0].t : MK.abs; MK.from = old; MK.till = MK.abs;
      keep.forEach(function (e) { window.JawnaTilawa.push(e.p); });
      done();
    }, done);
  }
   
  function mkIdle() { clearTimeout(MK.idle); MK.idle = setTimeout(function () { if (listening && MK.fin) micStop(); }, 30000); }
  function mkSync() {
    var b = $('mic-go'), t = listening ? qTx('إيقاف التسميع', 'Stop reciting') : qTx('ابدأ التسميع', 'Start reciting'); if (!b) return;
    b.setAttribute('aria-pressed', String(listening)); b.setAttribute('aria-label', t); b.title = t; if (listening) b.classList.remove('ready');
  }
  function mkStart() {
    if (!data || listening) return;
    if (!SR && !CAN_QA) { micStart(); return; }  
    body.classList.remove('qdone');
    document.querySelectorAll('.w.qerr').forEach(function (w) { w.classList.remove('qerr'); });
    if (!hifz) { MK.quick = true; hifz = true; applyHifz(); show(current, 0, true); allLabel(false); }  
    body.classList.add('qrec'); setHud(false); hzErrSync(); haptic();
    micStart();
  }
  function mkEnd() {  
    if (!MK || !MK.quick) return;
    MK.quick = false; MK.keep = true; hifz = false; body.classList.add('qdone');
    try { applyHifz(); } finally { MK.keep = false; }
    hzErrSync();
  }
  var TLR = { p: null, sess: null, words: null, C: null, bad: 0, s: 0, mine: {}, last: null };
  function tlLibs() {
    if (!TLR.p) { window.JawnaTilawaLazy = true; TLR.p = (window.JawnaTasmeeCore ? Promise.resolve() : qaScript('/islam/tasmee/tasmee-core.js?v=2d3b4ebc08c6'))
      .then(function () { return window.JawnaTilawa ? null : qaScript('/islam/tasmee/tasmee-tilawa.js?v=9e1db871ed73'); })
      .then(function () { var T = window.JawnaTilawa; return !!(window.JawnaTasmeeCore && T && T.usable() && Date.now() - TLR.bad > 60000); })
      .catch(function () { return false; }).then(function (ok) { if (!ok) TLR.p = null; return ok; }); }
    return TLR.p;
  }
  function tlLabel(t) { var s = $('hz-live').querySelector('span'); if (!s) return; if (!TLR.label) TLR.label = s.textContent; s.textContent = t || TLR.label; }
  function tlWord(j) {
    var w = TLR.words[j]; if (!w || w.s !== current) return null;
    if (w.el && w.el.isConnected) return w.el;
    var ns = container().querySelectorAll('[data-key="' + w.s + ':' + w.a + '"] .w'); return (w.el = ns[w.w] || null);
  }
  function tlApply(r) {
    if (!TLR.sess) return;
    var ST = TLR.C.ST, st = TLR.sess.status;
    var nm = 0, due = TLR.due || []; TLR.due = [];  
    due.concat(r.changed || []).forEach(function (j) {
      var n = tlWord(j); if (!n) { if (TLR.due.indexOf(j) < 0) TLR.due.push(j); return; } var s = st[j];
      if (s === ST.hidden) { if (TLR.mine[j]) { n.classList.remove('rv', 'qerr'); delete TLR.mine[j]; } return; }
      if (!n.classList.contains('rv')) { TLR.mine[j] = 1; reveal(n); }
      var bad = s === ST.missed || s === ST.incorrect; if (bad && !n.classList.contains('qerr') && s === ST.missed) nm++;
      n.classList.toggle('qerr', bad);
    });
     
    if (nm >= 3 && !TLR.skipT) { TLR.skipT = 1; toast(qTx('تجاوزت بعض الكلمات، وهي معلَّمة بالأحمر', 'You skipped some words; they are marked in red'), 3600); }
    hzErrSync();
    if (r.said) { QA.heard = Date.now(); MK.said = true; if (MK.fin) mkIdle(); follow(tlWord(r.said[1])); }
    if (r.done && listening && body.classList.contains('qrec')) { if (!MK.fin) { MK.fin = true; mkIdle(); toast('أحسنت! أتممت تسميع السورة.'); } return; }
    if (r.done && listening) { micStop(); toast('أحسنت! أتممت تسميع السورة.'); }
  }
  function tlState(name, i) {
    if (!listening) return;
    if (name === 'loading') { if (i.first) tlLabel(qTx('تنزيل مدقّق التلاوة مرة واحدة: {n}٪', 'One-time download: {n}%').replace('{n}', Math.min(99, Math.round((i.progress || 0) * 100)))); }
    else if (name === 'on') tlLabel('');
    else if (name === 'slow') toast(qTx('تظهر الكلمات متأخرة قليلًا على هذا الجهاز', 'Words show a little late on this phone'), 3600);
  }
  function tlBegin(g, at) {
    return readerFull().then(function () {
      if (g !== QA.gen || !QA.on) return false;
      var T = window.JawnaTilawa, C = TLR.C = window.JawnaTasmeeCore, s = at ? at.s : current, n = qCount(s), vs = [], a;
      for (a = 1; a <= n; a++) vs.push({ s: s, a: a, text: qRow(s, a)[0] });
      var k = seq[seqIdx] && seq[seqIdx].closest('[data-key]'), a1 = at ? Math.min(n, Math.max(1, at.a)) : k && +String(k.getAttribute('data-key')).split(':')[0] === s ? +k.getAttribute('data-key').split(':')[1] : visibleAyah() || 1;
      TLR.words = C.buildWords(vs); TLR.mine = {}; TLR.due = []; TLR.skipT = 0; MK.base = MK.abs; MK.said = MK.fin = false; clearTimeout(MK.idle);
      var sess = TLR.sess = new C.Session(TLR.words, { stopAtMistake: false, tashkeel: false, lenientEdges: false });
      return T.start(function () { return TLR.sess; }, TLR.words, { s: s, a1: a1, a2: n }, tlApply, function () { return TLR.sess === sess; }, {
        main: true, notes: false, state: tlState, far: body.classList.contains('qrec') ? 40 : 0, away: function (x) { setTimeout(function () { tlAway(g, x); }, 0); },
        fail: function (why, live) { if (TLR.sess !== sess) return; var on = listening; TLR.bad = Date.now(); TLR.p = null; TLR.sess = null; micStop();
          if (live) { if (on) toast(qTx('خدمة التعرّف غير متاحة الآن', 'The recognizer is not available right now'), 5000); return; }  
          toast(qTx('تعذّر تنزيل مدقّق التلاوة', 'Could not download the recitation checker') + ' · ' + qTx('تحقق من الاتصال ثم أعد المحاولة.', 'Check your connection and try again.'), 5000); }
      });
    });
  }
   
  function tlSurah(g) {
    if (TLR.sw || !TLR.sess || !TLR.words || !TLR.words.length || TLR.words[0].s === current) return;
    TLR.sw = 1;
    setTimeout(function () {
      if (!listening || g !== QA.gen || !TLR.sess || TLR.words[0].s === current) { TLR.sw = 0; return; }
      tlBegin(g).then(function () { TLR.sw = 0; }, function () { TLR.sw = 0; });
    }, 800);
  }
  function qaStart() {
    var AC = window.AudioContext || window.webkitAudioContext, g = ++QA.gen;
    QA.on = true; MK.ring = []; MK.abs = MK.base = MK.from = MK.till = 0; MK.hold = false; TLR.sw = 0; QA.results = []; QA.slot = 0; QA.fails = 0; QA.chain = Promise.resolve(); consumed = {};
    var actx = QA.actx = new AC(); try { actx.resume(); } catch (_) {}  
     
    var gum = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }).then(function (stream) {
      if (g !== QA.gen || !QA.on) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      QA.stream = stream;
    });
    return Promise.all([gum, qaLibs(), tlLibs().then(function (ok) { return ok ? tlBegin(g) : false; }).catch(function () { return false; })]).then(function (r) {
      if (g !== QA.gen || !QA.on) return;
      var A = window.JawnaTasmeeAsr, onPhone = r[2] === true;
      QA.rs = new A.Resampler(actx.sampleRate);
      QA.seg = new A.Segmenter({ endSilence: 450, maxLen: 20000, overlap: 600, onSegment: function (sg) { var s = QA.slot++; qaRun(sg.pcm, s, true); } });
      QA.src = actx.createMediaStreamSource(QA.stream);
      QA.sink = actx.createGain(); QA.sink.gain.value = 0; QA.sink.connect(actx.destination);
      var sp = actx.createScriptProcessor(4096, 1, 1);
      sp.onaudioprocess = function (e) { if (!QA.on || g !== QA.gen) return; var pcm = QA.rs.push(new Float32Array(e.inputBuffer.getChannelData(0))); if (!pcm.length) return; if (onPhone) tlPush(g, pcm); else QA.seg.push(pcm); };
      QA.src.connect(sp); sp.connect(QA.sink); QA.node = sp;
      clearInterval(QA.t);
      if (!onPhone) QA.t = setInterval(function () { if (!QA.on || QA.busy || !QA.seg) return; var c = QA.seg.current(900); if (c) qaRun(c.pcm, QA.slot, false); }, 700);
      if (actx.state !== 'running') return actx.resume();
    }).catch(function (e) {
      if (g !== QA.gen) return;
      var denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
      micStop();
      toast(!denied && navigator.onLine === false ? qTx('تعذّر تنزيل مدقّق التلاوة', 'Could not download the recitation checker') + ' · ' + qTx('تحقق من الاتصال ثم أعد المحاولة.', 'Check your connection and try again.') : denied ? qTx('لا يمكن استخدام الميكروفون. اسمح للتطبيق باستخدامه من الإعدادات.', 'The microphone is blocked. Allow it for this app in Settings.') : qTx('تعذّر تشغيل الميكروفون. حاول مرة أخرى.', 'The microphone could not start. Please try again.'), 6000);
    });
  }
  function qaStop() {
    if (!QA) return;  
    QA.on = false; QA.gen++; clearInterval(QA.t);
    try { if (QA.node) { QA.node.onaudioprocess = null; QA.node.disconnect(); } } catch (_) {}
    try { if (QA.src) QA.src.disconnect(); } catch (_) {}
    if (QA.stream) QA.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (_) {} });
    try { if (QA.actx && QA.actx.close) QA.actx.close(); } catch (_) {}
    QA.node = QA.src = QA.stream = QA.actx = QA.seg = QA.sink = null;
    if (TLR && TLR.sess) {  
      var ss = TLR.sess, T = window.JawnaTilawa, end = function () { T.end(ss); if (TLR.sess === ss) TLR.sess = null; },  
        p = hifz ? T.ready() || T.lag() > 1000 ? T.settle(Math.max(3000, Math.min(20000, T.lag() * 1.5 + 2000)), ss) : null : null, i = T.info();  
      if (p && !T.ready() && i.first) toast(qTx('تنزيل مدقّق التلاوة مرة واحدة: {n}٪', 'One-time download: {n}%').replace('{n}', Math.min(99, Math.round((i.progress || 0) * 100))), 4000);
      tlLabel(''); if (p) p.then(end, end); else end();
    }
  }
  function micStart() {
    if (!SR && !CAN_QA) { toast('التسميع بالصوت غير مدعوم في هذا المتصفح. جرّب Safari أو Chrome الحديث.', 5000); return; }
    if (!hifz || !data) return;
    qPauseUser();  
    listening = true; fails = 0; buildSeq();
    $('hz-mic').setAttribute('aria-pressed', 'true'); $('hz-live').hidden = false; $('hz-mic').classList.remove('ready'); mkSync();
    if (CAN_QA) qaStart(); else startRec();
  }
  function micStop() {
    listening = false;
    body.classList.remove('qrec');
    if (rec) { try { rec.onend = null; rec.abort(); } catch (_) {} rec = null; }
    qaStop();
    $('hz-mic').setAttribute('aria-pressed', 'false'); $('hz-live').hidden = true;
    if (MK) { clearTimeout(MK.idle); mkSync(); mkEnd(); }
  }
  $('hz-mic').addEventListener('click', function () { $('hz-mic').classList.remove('ready'); if (listening) micStop(); else micStart(); });
  $('hz-live').addEventListener('click', micStop);
  $('mic-go').addEventListener('click', function () { if (listening) micStop(); else mkStart(); });
  mkSync();
   
  if (window.ResizeObserver) new ResizeObserver(function () { $('mic-dock').style.setProperty('--hudb', $('hud-bottom').offsetHeight + 'px'); }).observe($('hud-bottom'));
   
  function hzErrSync() {
    [$('hz-err'), $('mic-err')].forEach(hzErrPill);
  }
  function hzErrPill(c) {
    if (!c) return;
    var n = document.querySelectorAll('#reader .w.qerr').length;
    c.hidden = !n; c.querySelector('b').textContent = qTx(toArabic(n), String(n));
    c.querySelector('span').textContent = n === 1 ? qTx('خطأ', 'mistake') : n === 2 ? qTx('خطآن', 'mistakes') : n <= 10 ? qTx('أخطاء', 'mistakes') : qTx('خطأً', 'mistakes');
    if (!n) hzErrClose(); else if (!$('hz-errs').hidden) hzErrList();
  }
  function hzErrClose() { var p = $('hz-errs'); if (p) p.hidden = true; }
  function hzErrList() {
    var p = $('hz-errs'), ws = document.querySelectorAll('#reader .w.qerr'); p.textContent = '';
    Array.prototype.forEach.call(ws, function (w) {
      var k = w.closest('[data-key]'), a = k ? String(k.getAttribute('data-key')).split(':')[1] : '', b = document.createElement('button');
      b.type = 'button'; b.className = 'hz-errow';
      var t = document.createElement('small'); t.textContent = qTx('الآية ' + toArabic(a), 'Ayah ' + a); t.setAttribute('data-no-i18n', '');
      var q = document.createElement('span'); q.textContent = w.textContent.trim(); q.setAttribute('data-no-i18n', ''); q.setAttribute('lang', 'ar');
      b.appendChild(t); b.appendChild(q);
      b.addEventListener('click', function () { hzErrClose(); w.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' }); w.classList.add('qerr-hl'); setTimeout(function () { w.classList.remove('qerr-hl'); }, 1600); });
      p.appendChild(b);
    });
    if (!listening && ws.length) {  
      var cl = document.createElement('button'); cl.type = 'button'; cl.className = 'hz-errow hz-clear'; cl.setAttribute('data-no-i18n', ''); cl.textContent = qTx('إزالة العلامات', 'Clear marks');
      cl.addEventListener('click', function () { document.querySelectorAll('.w.qerr').forEach(function (w) { w.classList.remove('qerr'); }); body.classList.remove('qdone'); hzErrSync(); });
      p.appendChild(cl);
    }
    var bar = $('hifz-bar').getBoundingClientRect(); if (!bar.height || !hudShown) bar = $('mic-dock').getBoundingClientRect(); p.style.bottom = Math.max(8, innerHeight - bar.top + 8) + 'px';
  }
  [$('hz-err'), $('mic-err')].forEach(function (c) { c.addEventListener('click', function (e) { e.stopPropagation(); hzErrSync(); if (c.hidden) return; var p = $('hz-errs'); if (p.hidden) { p.hidden = false; hzErrList(); } else hzErrClose(); }); });
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('#hz-errs')) hzErrClose(); });

   
  var HL = ['yellow', 'green', 'blue', 'pink', 'purple', 'orange'];
  var HL_NAMES = { yellow: 'أصفر', green: 'أخضر', blue: 'أزرق', pink: qTxtEn() ? 'زهري' : 'وردي', purple: 'بنفسجي', orange: 'برتقالي' };
  if (qTxtEn()) document.querySelectorAll('[data-hl-pick="pink"]').forEach(function (b) { b.setAttribute('aria-label', 'زهري'); });  
  function highlights() { var h = readJSON('highlights', {}); return h && typeof h === 'object' && !Array.isArray(h) ? h : {}; }
  function showHighlights() {
    document.querySelectorAll('#reader [data-hl]').forEach(function (n) { n.removeAttribute('data-hl'); });
    var h = highlights();
    Object.keys(h).forEach(function (key) {
      if (HL.indexOf(h[key]) < 0 || !/^\d{1,3}:\d{1,3}$/.test(key)) return;
      document.querySelectorAll('#reader [data-key="' + key + '"]').forEach(function (n) { n.setAttribute('data-hl', h[key]); });
    });
  }
  function setHighlight(key, color) {
    var h = highlights();
    if (!color || color === 'none') delete h[key]; else h[key] = color;
    if (!saveMarks('highlights', h)) return false;
    showHighlights(); sheetHlState(); return true;
  }
  function sheetHlState() { if (sheetAyah) checkAll('data-hl-pick', highlights()[sheetAyah[0] + ':' + sheetAyah[1]] || 'none'); }
  document.querySelectorAll('[data-hl-pick]').forEach(function (b) { b.addEventListener('click', function () { if (sheetAyah) setHighlight(sheetAyah[0] + ':' + sheetAyah[1], b.getAttribute('data-hl-pick')); }); });
  var marksTab = 'marks';
  function renderHighlightsList() {
    var out = $('marks-list'), h = highlights(), any = false;
    out.textContent = '';
    HL.forEach(function (c) {
      var keys = Object.keys(h).filter(function (k) { return h[k] === c && /^\d{1,3}:\d{1,3}$/.test(k); });
      if (!keys.length) return;
      any = true;
      keys.sort(function (x, y) { var a = x.split(':'), b = y.split(':'); return a[0] - b[0] || a[1] - b[1]; });
      var head = el('li', 'mk-head'); var sw = el('i', 'hl-sw'); sw.setAttribute('data-hl', c); head.appendChild(sw); head.appendChild(document.createTextNode(HL_NAMES[c] + ' · ' + toArabic(keys.length)));
      out.appendChild(head);
      keys.forEach(function (key) {
        var li = markItem(key, 0, null, false); if (!li) return;
        li.querySelector('.mk-dot').setAttribute('data-hl', c); li.querySelector('.mk-dot').className = 'mk-dot hl-sw';
        var del = li.querySelector('.mk-del'), fresh = del.cloneNode(true); fresh.setAttribute('aria-label', qTx('إزالة التظليل', 'Remove highlight'));
        fresh.addEventListener('click', function () { if (!setHighlight(key, 'none')) return; renderHighlightsList(); toast(qTx('أُزيل التظليل', 'Highlight removed'), 5000, function () { setHighlight(key, c); renderHighlightsList(); }); });  
        del.parentNode.replaceChild(fresh, del);
        out.appendChild(li);
      });
    });
    if (!any) out.appendChild(el('li', 'mk-empty hl-empty', 'لا توجد آيات مظلّلة بعد.\nاضغط مطولًا على آية واختر لونًا من «تظليل».'));
  }
  function renderMarksTab() { checkAll('data-mtab', marksTab); if (!reader.complete) { if (!readerMarksPending) { readerMarksPending = true; readerFull().then(function () { readerMarksPending = false; if (!$('marks').hidden) renderMarksTab(); }, function () { readerMarksPending = false; readerError(); }); } return; } if (marksTab === 'hl') renderHighlightsList(); else if ((marksTab === 'notes' || marksTab === 'lists') && window.FawzAyahNotes) FawzAyahNotes.render(marksTab, $('marks-list')); else renderMarks(); }  
  document.querySelectorAll('[data-mtab]').forEach(function (b) { b.addEventListener('click', function () { marksTab = b.getAttribute('data-mtab'); renderMarksTab(); }); });

   
  function openLayout() {
    var l = $('layout'); clearTimeout(l._t);
    l.hidden = false; l.style.transform = ''; l.scrollTop = 0;
    void l.offsetHeight; l.classList.add('in');
    loadTxIndex(); fillTxUI(); updateSteps(); renderPreview();
    setTimeout(function () { $('layout-back').focus({ preventScroll: true }); }, 60);
  }
  function closeLayout(keepTransform) {
    var l = $('layout'); if (l.hidden) return;
    l.classList.remove('in', 'dragging'); clearTimeout(l._t);
    if (!keepTransform) l.style.transform = '';
    function done() { l.hidden = true; l.style.transform = ''; }
    if (reduceMotion) done(); else l._t = setTimeout(done, SHEET_MS);
  }
  $('layout-open').addEventListener('click', openLayout);
  $('layout-back').addEventListener('click', function () { closeLayout(); $('layout-open').focus({ preventScroll: true }); });
  draggable($('layout'), $('settings-backdrop'), function () { closeSettings(true); });
  document.querySelectorAll('[data-layout]').forEach(function (b) { b.addEventListener('click', function () {
    var want = b.getAttribute('data-layout'), ticket = ++readerLayoutIntent; if (want === layout) return;
    if (data && want !== 'text' && !reader.complete) { readerFull().then(function () { if (ticket === readerLayoutIntent) b.click(); }).catch(readerError); return; }
    var a = data ? visibleAyah() : 0;
    layout = want; store('layout', layout); applyLayout();
    var bcP = !msRw() && qPagedFor(layout); if (bcP !== paged) { paged = bcP; applyScrollMode(); }  
    if (layout === 'tx') loadTxIndex();
    if (data) readerReflow(a > 1 ? a : 0, false);
    renderPreview();
  }); });
  function setSwitch(id, key, get, set) {
    $(id).addEventListener('click', function () {
      if ($(id).disabled) return;
      set(!get()); store(key, get() ? '1' : '0'); applyLayout();
       
      if (layout !== 'tx' && (id === 't-ar' ? !get() : get())) { var txb = document.querySelector('.lcards [data-layout="tx"]'); if (txb) { txb.click(); return; } }
      if (data && layout === 'tx') show(current, 0, true);
      renderPreview();
    });
  }
  setSwitch('t-ar', 'arabicOn', function () { return arabicOn; }, function (v) { arabicOn = v; });
  setSwitch('t-tl', 'translit', function () { return translit; }, function (v) { translit = v; });
  setSwitch('t-tx', 'txOn', function () { return txOn; }, function (v) { txOn = v; });
  function fillTxUI() {
    var sel = $('tx-select'), t = txEntry(), l = translitEntry();
    sel.textContent = '';
    if (!txIndex) { $('tx-name').textContent = '…'; return; }
    var tr = txIndex.filter(function (x) { return x.type === 'translation'; });
    tr.forEach(function (x) { var o = el('option', '', x.name + (x.lang ? ' (' + x.lang + ')' : '')); o.value = x.id; sel.appendChild(o); });
    sel.disabled = !tr.length;
    if (t) sel.value = t.id;
    $('tx-name').textContent = t ? t.name : 'غير متاحة بعد';
    $('t-tl').disabled = !l;
    $('tl-name').textContent = l ? l.name : 'غير متاح بعد'; $('tl-name').hidden = !!(l && /^\s*transliteration\s*$/i.test(l.name));  
  }
  $('tx-select').addEventListener('change', function () {
    store('txId', $('tx-select').value); fillTxUI();
    if (data && layout === 'tx') show(current, 0, true);
    renderPreview();
  });
   
  $('tx-size').addEventListener('input', function () {
    txSize = +this.value; store('txSize', String(txSize)); root.style.setProperty('--txsize', txSize + 'px'); updateSteps(); renderPreview(); relayout();
  });
  function updateSteps() {
    var qPc = Math.round(size.value / DEFAULT_SIZE * 100) + '%', tPc = Math.round(txSize / 19 * 100) + '%';  
    $('q-size-value').textContent = qPc; size.setAttribute('aria-valuetext', qPc);
    $('tx-size').value = txSize; $('tx-size-value').textContent = tPc; $('tx-size').setAttribute('aria-valuetext', tPc);
  }
   
  function renderPreview() {
    var box = $('preview');
    if (!box || (!qsLayTabOn() && $('layout').hidden) || !data || !SURAH_START.length) return;  
    if (!reader.hasRange(73, 1, 4)) { if (!readerPreviewPending) { readerPreviewPending = true; reader.ensureSelected(73).then(function () { readerPreviewPending = false; renderPreview(); }, function () { readerPreviewPending = false; readerError(); }); } return; }
    box.textContent = ''; box.className = 'preview pv-' + layout;
    var tj = tajweedOn ? tajweed(73) : null;
    function ay(n, parent) {
      var sp = el('span', 'pv-a'); words(sp, runsFor(73, n, tj), false);
      sp.querySelectorAll('.w').forEach(function (w) { w.classList.add('rv'); });
      sp.appendChild(document.createTextNode(' ')); sp.appendChild(markEl('span', n));
      parent.appendChild(sp); parent.appendChild(document.createTextNode(' '));
    }
    if (layout === 'book') {
      var pg = el('div', 'mpage pv-page'), g = gIndex(73, 1), top = el('header', 'mp-top');
      top.appendChild(el('span', '', 'سورة ' + data.surahs[72].name)); top.appendChild(el('span', '', 'الجزء ' + toArabic(juzOf(73, 1)) + ' · ' + hizbLabel(g))); pg.appendChild(top);
      var bd = el('div', 'mp-body pv-text'); bd.appendChild(frame(73)); bd.appendChild(el('span', 'mp-bsm', BASMALA));
      for (var n = 1; n <= 4; n++) ay(n, bd);
      var pno = el('footer', 'mp-no'); pno.appendChild(el('span', '', toArabic(pageOfG(g))));
      pg.appendChild(bd); pg.appendChild(pno); box.appendChild(pg);
    } else if (layout === 'text') {
      var p = el('p', 'pv-text'); for (var m = 1; m <= 4; m++) ay(m, p); box.appendChild(p);
    } else {
      var t = txLines(73);
      if (arabicOn) { var pa = el('p', 'pv-text'); ay(4, pa); box.appendChild(pa); }
      if (t.tl && t.tl[3]) { var tl = el('p', 'tl', t.tl[3]); tl.dir = 'ltr'; box.appendChild(tl); }
      if (t.tx && t.tx[3]) { var tr = el('p', 'txl', t.tx[3]); tr.dir = t.dir; box.appendChild(tr); }
      if (t.note) box.appendChild(el('p', 'tx-note', t.note));
      else if (txOn && !t.tx) box.appendChild(el('p', 'tx-note', txIndex ? 'جارٍ تحميل الترجمة…' : 'جارٍ التحميل…'));
    }
  }

   
   
  var memOn = read('memTint') === '1', memSet = null;
  function memLoad() {
    memSet = null;
    try {
      var st = JSON.parse(localStorage.getItem('jawna.hifz.state') || 'null');
      if (!st || st.v !== 1 || !Array.isArray(st.mem)) return 0;
      var m = new Uint8Array(6236), n = 0;
      st.mem.forEach(function (r) { if (!Array.isArray(r) || !(r[0] >= 0) || !(r[1] < 6236)) return; for (var g = Math.floor(r[0]); g <= r[1]; g++) if (!m[g]) { m[g] = 1; n++; } });
      if (n) memSet = m;
      return n;
    } catch (_) { return 0; }
  }
  function showMemorized() {
    document.querySelectorAll('#reader .mem').forEach(function (n) { n.classList.remove('mem'); });
    body.classList.toggle('memtint', memOn);
    if (!memOn || !memSet || !SURAH_START.length) return;
    document.querySelectorAll('#reader [data-key]').forEach(function (n) {
      var k = n.getAttribute('data-key').split(':'), g = gIndex(Number(k[0]), Number(k[1])) - 1;
      if (memSet[g]) n.classList.add('mem');
    });
  }
  function applyMem() { $('mem-toggle').setAttribute('aria-checked', String(memOn)); }
  $('mem-toggle').addEventListener('click', function () {
    memOn = !memOn; store('memTint', memOn ? '1' : '0'); applyMem(); haptic();
    var n = memOn ? memLoad() : 0;
    showMemorized();
    if (memOn && !n) toast('لا توجد آيات محفوظة بعد في مساعد الحفظ.', 3200);
  });
  applyMem(); if (memOn) memLoad();
   
  window.addEventListener('storage', function (e) { if (memOn && e.key === 'jawna.hifz.state') { memLoad(); showMemorized(); } });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && memOn) { memLoad(); showMemorized(); } });

   
   
  var AS_PX = [12, 18, 26, 36, 48, 62, 80, 104], AS_SEC = [90, 75, 62, 52, 43, 35, 27, 20];
  var asSpeed = Math.min(8, Math.max(1, Number(read('asSpeed')) || 5)), asY = 0, asOn = false, asRaf = 0, asLast = 0, asAcc = 0, asTimer = null, asLock = null, asPageAt = 0;
  function asLabel() {
    $('as-speed').textContent = 'السرعة ' + asSpeed;
    $('as-slower').disabled = asSpeed <= 1; $('as-faster').disabled = asSpeed >= 8;
    ['as-play', 'as-hud'].forEach(function (id) { var b = $(id); b.setAttribute('aria-pressed', String(asOn)); b.setAttribute('aria-label', asOn ? 'إيقاف التمرير التلقائي' : 'تشغيل التمرير التلقائي'); });
  }
  function asWake(on) {
    try {
      if (on && navigator.wakeLock && !asLock) navigator.wakeLock.request('screen').then(function (l) { if (asOn) asLock = l; else l.release(); }, function () {});
      if (!on && asLock) { asLock.release(); asLock = null; }
    } catch (_) {}
  }
  

  var asFrac = 0, asMax = 0, asMaxN = 0, asSub = $('pages');
  function asShift(f) { f = Math.round(f * 100) / 100; if (f === asFrac) return; asFrac = f; asSub.style.transform = f ? 'translate3d(0,' + (-f) + 'px,0)' : ''; }
  function asTick(t) {  
    if (!asOn) return;
    if (!asLast) { asLast = t; asY = window.scrollY; asMaxN = 0; }
    var dt = Math.min(100, t - asLast); asLast = t;
    var sy = window.scrollY;
    if (Math.abs(sy - Math.floor(asY)) > 3) asY = sy;  
    if (--asMaxN <= 0 || asY >= asMax - 2) { asMax = document.documentElement.scrollHeight - window.innerHeight; asMaxN = 20; }  
    if (asY >= asMax - 1) { asStop(); return; }
    asY = Math.min(asMax, asY + AS_PX[asSpeed - 1] * dt / 1000);
    quietUntil = Date.now() + 400;
    var iy = Math.floor(asY);
    if (iy !== sy) window.scrollTo(0, iy);
    asShift(window.scrollY === iy ? asY - iy : 0);
    asRaf = requestAnimationFrame(asTick);
  }
  function asArmPage() {
    clearTimeout(asTimer);
    var ms = AS_SEC[asSpeed - 1] * 1000;
    asPageAt = Date.now();
    var bar = $('as-bar'); bar.hidden = false; bar.classList.remove('run'); void bar.offsetWidth; bar.style.animationDuration = ms + 'ms'; bar.classList.add('run');
    asTimer = setTimeout(function () {
      if (!asOn) return;
      var before = current + ':' + page + ':' + (book.firstChild && book.firstChild.getAttribute && book.firstChild.getAttribute('data-page'));
      turn(1);
      var after = current + ':' + page + ':' + (book.firstChild && book.firstChild.getAttribute && book.firstChild.getAttribute('data-page'));
      if (before === after) { asStop(); return; }  
      asArmPage();
    }, ms);
  }
  function asStart() {
    if (!data || asOn) return;
    asOn = true; body.setAttribute('data-as-on', '');   asLabel(); asWake(true);
    if (paged) asArmPage(); else { asLast = 0; asAcc = 0; asSub.style.willChange = 'transform'; asRaf = requestAnimationFrame(asTick); }
  }
  function asStop() {
    if (!asOn) return;
    asOn = false; body.removeAttribute('data-as-on'); cancelAnimationFrame(asRaf); clearTimeout(asTimer); asShift(0); asSub.style.willChange = '';
    var bar = $('as-bar'); bar.classList.remove('run'); bar.hidden = true;
    asWake(false); asLabel();
  }
  function asPause() { if (asOn) asStop(); }
  function asSet(v) {
    asSpeed = Math.min(8, Math.max(1, v)); store('asSpeed', String(asSpeed)); asLabel();
    if (asOn && paged) asArmPage();
  }
  $('as-slower').addEventListener('click', function () { asSet(asSpeed - 1); });
  $('as-faster').addEventListener('click', function () { asSet(asSpeed + 1); });
   
  $('as-play').addEventListener('click', function () { if (asOn) { asStop(); return; } closeSettings(); setTimeout(asStart, SHEET_MS); });
  $('as-hud').addEventListener('click', function () { if (asOn) { asStop(); return; } setHud(false); asStart(); });
  ['touchstart', 'wheel', 'keydown'].forEach(function (t) {
    document.addEventListener(t, function (e) { if (asOn && !(e.target.closest && e.target.closest('.as-ctl'))) asStop(); }, { passive: true, capture: true });
  });
  document.addEventListener('pointerdown', function (e) { if (asOn && e.pointerType === 'mouse' && !e.target.closest('.as-ctl')) asStop(); }, true);
  document.addEventListener('visibilitychange', function () { if (document.hidden) asPause(); });
  asLabel();

  function fromHash() {
    var m = /^#(\d{1,3})(?::(\d{1,3}))?$/.exec(location.hash);
    if (!m || m[1] < 1 || m[1] > 114) return false;
    show(Number(m[1]), Number(m[2]) || 0);
    return true;
  }
  function go(surah) { history.replaceState(null, '', '#' + surah); show(surah, 0); }
   

  select.addEventListener('change', function () { go(Number(select.value)); });
  $('prev').addEventListener('click', function () { if (current > 1) go(current - 1); });
  $('next').addEventListener('click', function () { if (current < 114) go(current + 1); });
  size.addEventListener('input', function () { setSize(+size.value); });
  function playReciter() {
    var at = playing; playing = null;
    play(at[0], at[1], phoneHold === 'listen');
  }
  function dropAudio() {
    audio.removeAttribute('src'); audio.load();
    if (blob) { URL.revokeObjectURL(blob); blob = null; }
  }
  reciter.addEventListener('change', function () {
    store('reciter', reciter.value); showReciter();
    if (!playing) return;
    var paused = qUserPaused || failed || (audio.paused && !$('player').classList.contains('is-loading'));
     
    loaded = timings = pendingAyah = null;
    if (phoneAudio) phoneAudio.stop();
    else dropAudio();
    failed = retried = false;
    $('t-el').textContent = '0:00'; $('t-left').textContent = '-0:00'; $('pl-fill').style.width = '0%';
    if (paused) {
      ldBusy(false); playIcon(false); nowMsg(''); qPauseUser();
      return;
    }
    playReciter();
  });
  document.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () {
    var a = data ? visibleAyah() : 0;
    var want = b.getAttribute('data-view'), ticket = ++readerViewIntent; if (want === view) return;
    var target = readerNavigationPending() ? readerRequest.surah : current;
    if (data && !reader.surahs[target - 1].verses) { readerFull().then(function () { if (ticket === readerViewIntent) b.click(); }).catch(readerError); return; }
    view = want; store('view', view); applyView();
    if (data) readerReflow(a > 1 ? a : 0, false);
    renderPreview();
  }); });
  window.addEventListener('hashchange', function () { if (data) { closeContents(); closeMarks(); fromHash(); } });

   
  var openSettingsOnLoad = params.get('settings') === '1' || params.get('preview') === 'sleep-timer';
  if (params.get('settings') || params.get('hifz') || params.get('recite')) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (_) {} }
   
  if (openSettingsOnLoad) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', openSettings); else setTimeout(openSettings, 0); }

  var slowTimer = null;
  function loadQuran() {
  $('error').hidden = true;
  clearTimeout(slowTimer); slowTimer = setTimeout(function () { var w = $('slow'); if (w && !data) { w.textContent = navigator.onLine === false ? 'أنت غير متصل بالإنترنت. سنحاول مجددًا عند عودة الاتصال…' : 'يستغرق التحميل وقتًا أطول من المعتاد…'; w.hidden = false; } }, 6000);
  return readerInitial().then(function (json) {
    data = json; SURAH_START.length = 0; select.textContent = ''; $('index').textContent = ''; $('juz-rail').textContent = '';
    var g = 1; data.surahs.forEach(function (s, i) { SURAH_START.push(g); g += qCount(i + 1); }); TOTAL = g - 1;
    if (layout === 'tx') loadTxIndex();
    data.surahs.forEach(function (s, i) { var o = el('option', '', toArabic(i + 1) + ' - سورة ' + s.name); o.value = String(i + 1); select.appendChild(o); });
    $('credit').textContent = '';  
    contentsBuilt = false;
    var target = readerTarget(); phoneOpen = { surah: target.surah, hash: location.hash }; show(target.surah, target.ayah);
     
    if (target.fromSaved) { var lr7 = readJSON('lastRead', null); if (lr7 && lr7.key === target.surah + ':' + target.ayah) {
      if (!paged && lr7.off > 0 && lr7.w === innerWidth && lr7.fs === size.value) { var n7 = qrAyah(target.ayah); if (n7) { var r7 = n7.getBoundingClientRect(); if (lr7.off < r7.height) { window.scrollBy(0, r7.top - (70 - lr7.off));
         
        var k7 = target.surah + ':' + target.ayah, t7 = 70 - lr7.off;   [QJ.want, QJ.reading, QJ.holdAnchor].forEach(function (o) { if (o && o.key === k7) { o.top = t7; if ('y' in o) o.y = window.scrollY; } }); } } }
      else if (paged && lr7.pg > page && lr7.pg < pages) setPage(lr7.pg, false);
    } }
    if (target.fromSaved && target.ayah > 1) { qsHoldS = target.surah; qsHoldY = window.scrollY; qsHoldP = page; qsHoldU = false; }
    readerBackground();
    if (kh) setTimeout(kh.first, /[?&]khatma=1/.test(location.search) ? 400 : 1600);  
    if (phoneAudio) Promise.resolve(phoneAudio.restore()).then(function () { listenRestoring = false; showListening(); });
    else showListening();
     
    if (recite && !openSettingsOnLoad) {
      $('mic-go').classList.add('ready');  
      toast(SR || CAN_QA ? 'اضغط زر الميكروفون وابدأ التلاوة' : 'التسميع بالصوت غير مدعوم في هذا المتصفح. جرّب Safari أو Chrome الحديث.', 5000);
    }
  }).catch(function () {
    var sk = $('skeleton'); if (sk) sk.hidden = true;
    var off = navigator.onLine === false;
    $('error-title').textContent = off ? 'أنت غير متصل بالإنترنت' : 'تعذّر فتح القرآن';
    $('error-text').textContent = off ? 'اتصل بالإنترنت ثم أعد المحاولة. السور التي نزّلتها صوتيًا تبقى محفوظة على جهازك.' : 'حدث خطأ أثناء تحميل النص. تحقّق من اتصالك ثم حاول مرة أخرى.';
    $('error').hidden = false;
  });
  }
  $('error-retry').addEventListener('click', function () { var sk = $('skeleton'); if (sk) sk.hidden = false; $('error').hidden = true; loadQuran(); });
  window.addEventListener('online', function () { if (!data && !$('error').hidden) $('error-retry').click(); });
    window.FawzReader = {
     
    fullQuran: function(){ return reader.ensureFull().then(function(st){ return { surahs: st.surahs, tafsir: st.tafsir }; }); },
    surahName: function(s){ return data && data.surahs && data.surahs[s - 1] ? data.surahs[s - 1].name : ''; },  
     
    reminderSheet: function(opts){
      var previous=document.activeElement,bd=el('div','backdrop'),sh=el('section','sheet ios-sheet');
      sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-label',opts.title);
      sh.appendChild(el('div','grabber'));var head=el('div','psheet-head');head.appendChild(el('span'));
      head.appendChild(el('h2','',opts.title));var x=el('button','x-btn','×');x.type='button';x.setAttribute('aria-label','Close');head.appendChild(x);sh.appendChild(head);sh.appendChild(opts.body);
      function close(){dismiss(sh,bd);document.removeEventListener('keydown',keys,true);setTimeout(function(){sh.remove();bd.remove();if(previous&&previous.isConnected)previous.focus();},SHEET_MS);}
      function keys(e){if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){var ns=Array.prototype.filter.call(sh.querySelectorAll('button,input,select'),function(n){return n.getClientRects().length&&!n.disabled;}),i=ns.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();ns[ns.length-1].focus();}else if(!e.shiftKey&&i===ns.length-1){e.preventDefault();ns[0].focus();}}}
      bd.onclick=close;x.onclick=close;document.addEventListener('keydown',keys,true);document.body.appendChild(bd);document.body.appendChild(sh);present(sh,bd);draggable(sh,bd,close);sh.tabIndex=-1;sh.focus({preventScroll:true});return {close:close,el:sh};
    },
    ready: function () { return !!data && SURAH_START.length > 0; },
    layout: function () { return layout; },
    rw: function () { return msRw(); },
    name: function (s) { return data && data.surahs[s - 1] ? data.surahs[s - 1].name : ''; },
    pos: function () {
      if (!data || !SURAH_START.length) return null;
      var s = current, a = visibleAyah() || 1, n = qCount(s); if (a > n) a = n;
      var p = bsearch(PAGE, gIndex(s, a)), g0 = Math.max(PAGE[p], gIndex(s, 1)), g1 = Math.min(p + 1 < PAGE.length ? PAGE[p + 1] - 1 : TOTAL, gIndex(s, n));
      return { s: s, a: a, page: p + 1, from: fromG(g0)[1], to: fromG(g1)[1] };
    },
    hifzOff: function () { if (hifz) $('hifz-toggle').click(); },
    tjRuns: function (s, a) {  
      s = +s; a = +a; if (!data || msRw() || !qRow(s, a)) return Promise.resolve(null);
      function go() { var tj = TJ[s]; if (!tj || !tj[a - 1]) return null; var text = msAltText(s, a) || (qmOn() ? qmRow(s, a) : qRow(s, a)[0]); return tcRuns(text, tj[a - 1]); }
      if (TJ[s]) return Promise.resolve(go());
      tajweed(s); return tjLoading[s] ? tjLoading[s].then(go, function () { return null; }) : Promise.resolve(go());
    },
    hifzOn: function (rec) {
      if (rec) { mkStart(); return; }  
      if (!hifz) $('hifz-toggle').click();
    },
    ayah: function (s, a) { openSheet(Number(s), Number(a)); },
    toast: function (t, ms) { toast(t, ms); },
    haptic: function () { haptic(); }
  };
  

  var kh = (function () {
    var K = window.JawnaKhatma, hud = $('hud-top'), run = document.querySelector('.runhead'); if (!K || !hud || !run) return null;
    var strip = el('div', 'kh-strip'), line = el('i', 'kh-line'), fill = el('b'), boot = readJSON('lastRead', null), bootHash = location.hash, sig = '', wasDone = null, calmT = 0, firstDone = false;
    strip.id = 'kh-strip'; line.appendChild(fill); line.hidden = true; line.setAttribute('aria-hidden', 'true'); hud.appendChild(strip); run.appendChild(line);
    function lg() { try { return JawnaSettings.lang() || 'ar'; } catch (e) { return 'ar'; } }
    function N(n) { return lg() === 'ar' ? toArabic(n) : String(n); }
    function T(ar, en, n) { var s = qTx(ar, en); return n == null ? s : s.replace('{n}', n); }
    function pg(n) { var l = lg(), o = null; if (l === 'ar') return n === 1 ? 'صفحة واحدة' : n === 2 ? 'صفحتان' : N(n) + (n >= 3 && n <= 10 ? ' صفحات' : ' صفحة'); if (l === 'en' || qFontEnglish) return n + (n === 1 ? ' page' : ' pages'); try { o = JawnaSettings.plural(n, '{n} صفحة'); } catch (e) {} return o || n + ' ' + qTx('صفحة', 'pages'); }
    function dy(n) { var l = lg(), o = null; if (l === 'ar') return n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : N(n) + (n >= 3 && n <= 10 ? ' أيام' : ' يومًا'); if (l === 'en' || qFontEnglish) return n + (n === 1 ? ' day' : ' days'); try { o = JawnaSettings.plural(n, '{n} يوم'); } catch (e) {} return o || n + ' ' + qTx('يوم', 'days'); }
    function sname(s) { var a = 'سورة ' + (data && data.surahs[s - 1] ? data.surahs[s - 1].name : ''), h = a; if (lg() === 'ar') return a; try { h = JawnaSettings.t(a); } catch (e) {} return h && h !== a ? h : 'Surah ' + searchNames[s - 1]; }
    function place(key) { var m = String(key).split(':'), p = K.readPage({ key: key }); return sname(+m[0]) + ' ' + N(+m[1]) + ' · ' + qTx('صفحة', 'Page') + ' ' + N(p); }
    function when(k) { var p = k.split('-'); try { var s = new Intl.DateTimeFormat(lg() === 'ar' ? 'ar-u-nu-latn' : lg(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(+p[0], p[1] - 1, +p[2], 12)); return lg() === 'ar' && !digitsWest ? s.replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.charAt(+d); }) : s; } catch (e) { return k; } }  
    function curPage() { return data && SURAH_START.length ? pageOfG(gIndex(current, visibleAyah() || 1)) : 0; }
    function goKey(key) { var m = String(key).split(':'); setHud(false); boot = null; history.replaceState(null, '', '#' + key); show(+m[0], +m[1] || 0); var rk = { key: key, at: Date.now() }; store('lastRead', JSON.stringify(rk)); if (K.note) K.note(rk, true, readerNav); qsHoldS = +m[0]; qsHoldY = window.scrollY; qsHoldP = page; qsHoldU = false;   }
    function row(cls, main, end, fn) { var b = el('button', 'kh-row ' + cls); b.type = 'button'; b.appendChild(el('span', 'kh-t', main)); if (end) b.appendChild(el('span', 'kh-e', end)); b.addEventListener('click', fn); return b; }
    function ramadan() { try { var J = JawnaSettings, now = new Date(), h = J.hijriParts(now); if (h.m === 9) return 0;   var d = J.fromHijri(h.m < 9 ? h.y : h.y + 1, 9, 1), n = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5); return n >= 7 && n <= 365 ? n : 0; } catch (e) { return 0; } }
    function draw(force) {
      if (!data || !SURAH_START.length) return;
      var t = K.today(), cp = hudShown || force ? curPage() : -1, s = JSON.stringify([t, cp, lg(), boot && boot.key, t || !K.places ? 0 : K.places()]); if (!force && s === sig) return; sig = s; if (cp < 0) cp = curPage();  
      strip.textContent = '';
      var oth = !t && K.other ? K.other(cp) : null, tk = t ? (t.finished ? '' : t.at.key) : oth ? oth.key : !(K.places && K.places().length) && boot && boot.key,   tp = tk ? K.readPage({ key: tk }) : 0;
      if (tp && cp && (t ? !t.doneToday && (cp < tp - 1 || cp > Math.max(t.toPage, tp) + 1) : Math.abs(cp - tp) > 1)) strip.appendChild(row('kh-go', T('تابع القراءة', 'Continue') + ' · ' + place(tk), '', function () { goKey(tk); }));
      var b;
      if (!t) b = row('kh-plan', T('اختم القرآن في {n} يومًا', 'Finish the Quran in {n} days', N(30)), T('نحو {n} صفحة يوميًا', 'about {n} pages a day', N(Math.ceil(604 / 30))), sheet);  
      else if (t.finished) b = row('kh-plan kh-ok', T('ختمت القرآن، تقبّل الله منك', 'You finished the Quran. May Allah accept it'), '', sheet);
      else if (t.doneToday) b = row('kh-plan kh-ok', T('ورد اليوم تمّ', 'Today’s part is done'), T('{n} حتى الختمة', '{n} to the end', pg(t.remaining)), sheet);
      else b = row('kh-plan', T('ورد اليوم', 'Today’s part') + ' · ' + N(t.fromPage) + (t.toPage !== t.fromPage ? '–' + N(t.toPage) : ''), T('بقي {n}', '{n} left', pg(t.left)), sheet);
      if (t && !t.finished) { var bar = el('i', 'kh-bar'), f = el('b'); f.style.width = (t.doneToday ? 100 : Math.round(100 * t.readToday / Math.max(1, t.perDay))) + '%'; bar.appendChild(f); b.appendChild(bar); }
      strip.appendChild(b);
      line.hidden = !t || t.finished; if (t && !t.finished) fill.style.width = (t.doneToday ? 100 : Math.round(100 * t.readToday / Math.max(1, t.perDay))) + '%';
      calm(t);
      if (hudShown || force) try { var pad = parseFloat(getComputedStyle(hud).paddingTop) - 4; document.documentElement.style.setProperty('--fawz-hud-h', Math.round(hud.offsetHeight - pad) + 'px'); } catch (e) {}
    }
    function calm(t) {
      if (t && wasDone === false && t.doneToday && !calmT) {  
        var j = $('run-juz'); j.textContent = T('ورد اليوم تمّ، بارك الله فيك', 'Today’s part is done'); line.classList.add('is-done');
        calmT = setTimeout(function () { calmT = 0; j.textContent = qpLast.juz; }, 7000);
      }
      if (t) wasDone = t.doneToday || t.finished;
    }
    function first() {
      if (firstDone) return; firstDone = true; K.advance(); draw(true);
      if (/[?&]khatma=1\b/.test(location.search)) {  
        try { history.replaceState(history.state, '', location.pathname + location.search.replace(/[?&]khatma=1\b/, '').replace(/^&/, '?') + location.hash); } catch (e) {}
        setHud(true); sheet(); return;
      }
      if (bootHash && bootHash !== '#') return;  
      var t = K.today(), k = K.key(new Date()), pk = null; try { pk = JSON.parse(localStorage.getItem('fawz.kh.peek')); } catch (e) {}
      pk = pk && typeof pk === 'object' ? pk : { d: '', n: 0 };
      if (t ? t.finished || t.doneToday || pk.d === k : K.other && K.other(curPage()) ? pk.d === k : pk.n >= 3) return;
      try { localStorage.setItem('fawz.kh.peek', JSON.stringify({ d: k, n: (pk.n || 0) + 1 })); } catch (e) {}
      setHud(true); quietUntil = Date.now() + 1500;
    }
     
    function field(box, label, type, value, min, max) { var l = el('label', 'ig-row kh-field'), i = el('input', 'kh-in'); l.appendChild(el('span', 'kh-ot', label)); i.type = type; i.value = value; if (min != null) i.min = min; if (max != null) i.max = max; if (type === 'number') i.inputMode = 'numeric'; l.appendChild(i); box.appendChild(l); return i; }
    function btn(text, fn, cls) { var b = el('button', cls || 'kh-btn'); b.type = 'button'; b.textContent = text; b.addEventListener('click', fn); return b; }
    function chooser(box, close) {
       
      var run = K.today(); if (run && (run.finished || !(run.done > 0))) run = null;
      var last = readJSON('lastRead', null), here = last ? K.readPage(last) : 1, from = run ? 'keep' : 'start';
      function pages() { return from === 'keep' ? run.remaining : from === 'here' ? 605 - here : 604; }
      if (run || here > 1) {
        var seg = el('div', 'seg2 kh-seg'); seg.setAttribute('role', 'radiogroup');
        (run ? [['keep', T('أكمل ختمتي · صفحة {n}', 'Keep my pages · page {n}', N(run.fromPage))], ['start', T('من البداية', 'From the beginning')]] : [['start', T('من البداية', 'From the beginning')], ['here', T('من موضعي · صفحة {n}', 'From where I am · page {n}', N(here))]]).forEach(function (o) {
          var b = el('button', '', o[1]); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(o[0] === from));
          b.addEventListener('click', function () { from = o[0]; seg.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); }); more.textContent = ''; subs(); });
          seg.appendChild(b);
        });
        box.appendChild(seg);
      }
      var list = el('div', 'ig kh-opts'), more = el('div', 'kh-more'), opts = [];
      function opt(main, days, fn) { var b = el('button', 'ig-row kh-opt'), w = el('span', 'kh-ot'), sm = el('small'); b.type = 'button'; w.appendChild(el('b', '', main)); w.appendChild(sm); b.appendChild(w); b.insertAdjacentHTML('beforeend', '<svg class="kh-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>'); b.addEventListener('click', fn); list.appendChild(b); opts.push([sm, days]); }
      function subs() { opts.forEach(function (o) { var d = typeof o[1] === 'function' ? o[1]() : o[1]; o[0].textContent = d ? (typeof o[1] === 'function' ? dy(d) + ' · ' : '') + T('نحو {n} يوميًا', 'about {n} a day', pg(Math.ceil(pages() / d))) : ''; }); }
      function go(o, sure) {
        if (run && from === 'start' && !sure) {
          more.textContent = ''; more.appendChild(el('p', 'kh-note', T('سيُمسح تقدّم ختمتك ({n}) وتبدأ من الصفحة 1.', 'Your khatma progress ({n}) is cleared and you start at page 1.', pg(run.done))));
          var yes = btn(T('ابدأ من البداية', 'Start over'), function () { go(o, true); }); more.appendChild(yes); yes.scrollIntoView({ block: 'nearest' }); return;
        }
        if (from === 'keep') { if (!K.replan(o)) return toast(T('لم يُحفظ التغيير', 'The change was not saved.')); close(); sig = ''; wasDone = false; var t2 = K.today(); draw(true); toast(T('تغيّرت الخطة وبقي تقدّمك. ورد اليوم {n}', 'Plan changed, your pages stay. Today: {n}', pg(t2 ? t2.perDay : 0))); return; }
        o.from = from; if (!K.start(o)) return toast(T('لم يُحفظ التغيير', 'The change was not saved.')); close(); sig = ''; wasDone = false; var t = K.today(); draw(true); if (t && Math.abs(curPage() - t.fromPage) > 1) goKey(t.at.key); toast(T('بدأت الختمة. ورد اليوم {n}', 'Plan started. Today: {n}', pg(t ? t.perDay : 0))); }
      opt(T('{n} يومًا', '{n} days', N(30)), 30, function () { go({ days: 30 }); });
      opt(T('{n} يومًا', '{n} days', N(60)), 60, function () { go({ days: 60 }); });
      var rn = ramadan(); if (rn) opt(T('قبل رمضان', 'Before Ramadan'), function () { return rn; }, function () { go({ days: rn }); });
      opt(T('تاريخ أختاره', 'My own date'), 0, function () {
        more.textContent = ''; var d = new Date(); d.setDate(d.getDate() + 30); var mn = new Date(), mx = new Date(); mn.setDate(mn.getDate() + 1); mx.setDate(mx.getDate() + 364);
        var i = field(more, T('أختم بتاريخ', 'Finish by'), 'date', K.key(d)); i.min = K.key(mn); i.max = K.key(mx);
        more.appendChild(btn(T('ابدأ الخطة', 'Start plan'), function () { if (/^\d{4}-\d\d-\d\d$/.test(i.value) && i.value >= i.min && i.value <= i.max) go({ endDate: i.value }); })); i.focus();
      });
      opt(T('عدد صفحات يوميًا', 'Pages a day'), 0, function () {
        more.textContent = ''; var i = field(more, T('صفحات في اليوم', 'Pages a day'), 'number', 10, 1, 604);
        more.appendChild(btn(T('ابدأ الخطة', 'Start plan'), function () { var n = Math.round(+i.value); if (n >= 1 && n <= 604) go({ days: Math.min(604, Math.ceil(pages() / n)) }); })); i.focus();
      });
      box.appendChild(list); box.appendChild(more); subs();
    }
    function sheet() {
      var body = el('div', 'kh-sheet'), t = K.today(), sh = null, title = t && !t.finished ? T('ختمتي', 'My khatma') : T('ختم القرآن', 'Finish the Quran');
      function close() { if (sh) sh.close(); }
      if (!t) { body.appendChild(el('p', 'kh-note', T('اختر مدة، ونقسم المصحف عليها. تتقدم الخطة وحدها وأنت تقرأ هنا.', 'Pick a length; we split the mushaf over it. The plan moves by itself as you read here.'))); chooser(body, close); }
      else if (t.finished) {
        body.appendChild(el('p', 'kh-big', T('ختمت القرآن، تقبّل الله منك', 'You finished the Quran. May Allah accept it from you.')));
        body.appendChild(el('p', 'kh-note', T('جعله الله نورًا لقلبك.', 'May Allah make it a light for your heart.') + ' ' + T('الختمات المكتملة: {n}', 'Khatmas finished: {n}', N(t.fin))));
        var again = el('div'); body.appendChild(btn(T('ابدأ ختمة جديدة', 'Start again'), function () { again.textContent = ''; chooser(again, close); }));
        body.appendChild(again);
      } else {
        var sum = el('div', 'kh-sum'), prog = el('i', 'kh-prog'), pf = el('b'); sum.appendChild(el('b', '', lg() === 'ar' ? N(t.percent) + '٪' : t.percent + '%')); sum.appendChild(el('span', '', N(t.done) + ' / ' + pg(t.total)));
        pf.style.width = t.percent + '%'; prog.appendChild(pf); body.appendChild(sum); body.appendChild(prog);
        body.appendChild(el('p', 'kh-today', t.doneToday ? T('ورد اليوم تمّ', 'Today’s part is done') : T('ورد اليوم', 'Today’s part') + ' · ' + qTx('صفحة', 'Page') + ' ' + N(t.fromPage) + (t.toPage !== t.fromPage ? '–' + N(t.toPage) : '') + ' · ' + T('بقي {n}', '{n} left', pg(t.left))));
        var note = t.overdue ? T('مرّ موعد الخطة. أكمل على مهلك، أو اختر موعدًا جديدًا.', 'The plan date has passed. Go on at your pace, or pick a new date.') : t.bigger ? T('وزّعنا ما بقي على الأيام الباقية بهدوء: {n} في اليوم.', 'What is left is spread gently over the days left: {n} a day.', pg(t.perDay)) : '';
        body.appendChild(el('p', 'kh-note', (note ? note + ' ' : '') + (t.overdue ? '' : T('تختم يوم {n}', 'Finish on {n}', when(t.endDate)) + ' · ') + T('بقي {n}', '{n} left', dy(t.daysLeft))   + (t.fin ? ' · ' + T('الختمات المكتملة: {n}', 'Khatmas finished: {n}', N(t.fin)) : '')));
        if (!t.doneToday) body.appendChild(btn(T('تابع القراءة', 'Continue') + ' · ' + place(t.at.key), function () { close(); goKey(t.at.key); }));
        var list = el('div', 'ig kh-opts'), more = el('div', 'kh-more'), armed = 0;
        function act(text, fn) { var b = el('button', 'ig-row kh-opt', ''); b.type = 'button'; b.appendChild(el('span', 'kh-ot', text)); b.addEventListener('click', function () { fn(b); }); list.appendChild(b); return b; }
        act(T('قرأت في مصحف آخر', 'I read somewhere else'), function () {
          more.textContent = ''; var i = field(more, T('قرأت حتى الصفحة', 'Read up to page'), 'number', Math.min(604, t.toPage), 1, 604);
          more.appendChild(btn(T('حفظ', 'Save'), function () { var n = Math.round(+i.value); if (!(n >= 1 && n <= 604)) return;
            var cur = t.fromPage - 1, big = n === 604 || n - cur > 40 || n < cur, set = function () { if (!K.setPage(n)) return toast(T('لم يُحفظ التغيير', 'The change was not saved.')); close(); sig = ''; draw(true); toast(T('سُجّلت القراءة حتى الصفحة {n}', 'Read up to page {n}', N(n)), 2600); };
            if (!big) return set();
            var old = more.querySelector('.kh-sure'); if (old) old.remove();  
            var sure = el('div', 'kh-sure'); sure.appendChild(el('p', 'kh-note', n === 604 ? T('الصفحة 604 تعني أنك ختمت القرآن. هل هذا صحيح؟', 'Page 604 means you finished the Quran. Is that right?') : T('موضعك الآن الصفحة {a}. هل تريد تغييره إلى الصفحة {b}؟', 'You are at page {a} now. Change it to page {b}?').replace('{a}', N(cur)).replace('{b}', N(n))));
            var yes = btn(T('نعم، الصفحة {n}', 'Yes, page {n}', N(n)), set); sure.appendChild(yes); more.appendChild(sure); yes.scrollIntoView({ block: 'nearest' }); })); i.focus();
        });
        act(T('تغيير الخطة', 'Change plan'), function () { more.textContent = ''; chooser(more, close); });
        act(T('إيقاف الخطة', 'Stop plan'), function (b) { if (armed) { clearTimeout(armed); if (K.stop() === false || K.get()) return toast(T('لم يُحفظ التغيير', 'The change was not saved.')); close(); draw(true); return; } b.firstChild.textContent = T('اضغط مرة أخرى للإيقاف', 'Tap again to stop'); armed = setTimeout(function () { armed = 0; b.firstChild.textContent = T('إيقاف الخطة', 'Stop plan'); }, 4000); });
        body.appendChild(list); body.appendChild(more);
      }
      sh = window.FawzReader.reminderSheet({ title: title, body: body });
      return sh;
    }
     
    var sa = $('search-all'), sq = $('search-q');
    function saDraw() { var q = sq.value.trim(); sa.hidden = q.length < 2; if (!sa.hidden) { sa.href = '/islam/search/?q=' + encodeURIComponent(q); sa.textContent = ''; sa.appendChild(el('span', '', T('ابحث في كل المطوع عن', 'Search all of Al Mutawwa for') + ' ')); var b = el('bdi', '', '“' + q + '”'); b.setAttribute('data-no-i18n', ''); sa.appendChild(b); } }
    if (sa && sq) { sq.addEventListener('input', saDraw); sq.addEventListener('focus', saDraw); }
    window.addEventListener('storage', function (e) { if (e.key === K.KEY || e.key === 'jawna.quran.lastRead' || e.key === null) draw(true); });
    window.addEventListener('jawna:i18n-ready', function () { draw(true); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { K.advance(); draw(); } });
     
    function read(rec) {
      var n = rec && K.readPage(rec); K.advance(rec && khFrom && khP === n ? { key: rec.key, at: rec.at, from: khFrom } : rec);
      if (hudShown) { draw(); return; }
      var t = K.today(); line.hidden = !t || t.finished; if (t && !t.finished) fill.style.width = (t.doneToday ? 100 : Math.round(100 * t.readToday / Math.max(1, t.perDay))) + '%';
      calm(t);
    }
    return { first: first, draw: draw, read: read, sheet: sheet };
  })();
  loadQuran();
})();
; (function(){document.addEventListener('selectionchange',function(){var s=document.getSelection&&document.getSelection();if(!s||s.isCollapsed||!s.anchorNode)return;var n=s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement;if(n&&n.closest&&n.closest('#pages,#list,#flow'))s.removeAllRanges();});})();
 

 



(function () {
  var lock = null, vid = null, idle = 0, IDLE_MS = 600000;
  function video(on) {
    if (!on) { if (vid) try { vid.pause(); } catch (_) {} return; }
    if (!vid) {
      vid = document.createElement('video');
      vid.setAttribute('playsinline', ''); vid.setAttribute('webkit-playsinline', ''); vid.setAttribute('aria-hidden', 'true'); vid.setAttribute('tabindex', '-1');
      vid.muted = true; vid.loop = true; vid.preload = 'auto';
      vid.style.cssText = 'position:fixed;left:0;bottom:0;width:16px;height:16px;opacity:0.01;pointer-events:none;z-index:-1';
      var b64 = 'AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAYcbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAC7gAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAApp0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAC7gAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAu4AACAAAABAAAAAAISbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABAAAAAwABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABvW1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAX1zdGJsAAAAwXN0c2QAAAAAAAAAAQAAALFhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABFExhdmM2MS4zLjEwMCBsaWJ4MjY0AAAAAAAAAAAAAAAAGP//AAAAN2F2Y0MBZAAK/+EAGWdkAAqscgRewEQAAAMABAAAAwAIPEiWEYABAAdo6EOBlLIs/fj4AAAAABBwYXNwAAAAAQAAAAEAAAAUYnRydAAAAAAAAAelAAAHpQAAABhzdHRzAAAAAAAAAAEAAAADAABAAAAAABRzdHNzAAAAAAAAAAEAAAABAAAAKGN0dHMAAAAAAAAAAwAAAAEAAIAAAAAAAQAAwAAAAAABAABAAAAAAChzdHNjAAAAAAAAAAIAAAABAAAAAgAAAAEAAAACAAAAAQAAAAEAAAAgc3RzegAAAAAAAAAAAAAAAwAAAsQAAAANAAAADQAAABhzdGNvAAAAAAAAAAIAAAZMAAAJMAAAAq10cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAACAAAAAAAAC7gAAAAAAAAAAAAAAAEBAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAu4AAAEAAABAAAAAAIlbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAfQAAAYcBVxAAAAAAALWhkbHIAAAAAAAAAAHNvdW4AAAAAAAAAAAAAAABTb3VuZEhhbmRsZXIAAAAB0G1pbmYAAAAQc21oZAAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABlHN0YmwAAAB+c3RzZAAAAAAAAAABAAAAbm1wNGEAAAAAAAAAAQAAAAAAAAAAAAEAEAAAAAAfQAAAAAAANmVzZHMAAAAAA4CAgCUAAgAEgICAF0AVAAAAAAAfQAAAASYFgICABRWIVuUABoCAgAECAAAAFGJ0cnQAAAAAAAAfQAAAASYAAAAgc3R0cwAAAAAAAAACAAAAGAAABAAAAAABAAABwAAAAChzdHNjAAAAAAAAAAIAAAABAAAAAQAAAAEAAAACAAAAGAAAAAEAAAB4c3RzegAAAAAAAAAAAAAAGQAAABMAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAYc3RjbwAAAAAAAAACAAAJHQAACT0AAAAac2dwZAEAAAByb2xsAAAAAgAAAAH//wAAABxzYmdwAAAAAHJvbGwAAAABAAAAGQAAAAEAAABhdWR0YQAAAFltZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAACxpbHN0AAAAJKl0b28AAAAcZGF0YQAAAAEAAAAATGF2ZjYxLjEuMTAwAAAACGZyZWUAAANZbWRhdAAAAq8GBf//q9xF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQgcjMxOTEgNDYxM2FjMyAtIEguMjY0L01QRUctNCBBVkMgY29kZWMgLSBDb3B5bGVmdCAyMDAzLTIwMjQgLSBodHRwOi8vd3d3LnZpZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0xIHJlZj0xNiBkZWJsb2NrPTE6MDowIGFuYWx5c2U9MHgzOjB4MTMzIG1lPXVtaCBzdWJtZT0xMCBwc3k9MSBwc3lfcmQ9MS4wMDowLjAwIG1peGVkX3JlZj0xIG1lX3JhbmdlPTI0IGNocm9tYV9tZT0xIHRyZWxsaXM9MiA4eDhkY3Q9MSBjcW09MCBkZWFkem9uZT0yMSwxMSBmYXN0X3Bza2lwPTEgY2hyb21hX3FwX29mZnNldD0tMiB0aHJlYWRzPTEgbG9va2FoZWFkX3RocmVhZHM9MSBzbGljZWRfdGhyZWFkcz0wIG5yPTAgZGVjaW1hdGU9MSBpbnRlcmxhY2VkPTAgYmx1cmF5X2NvbXBhdD0wIGNvbnN0cmFpbmVkX2ludHJhPTAgYmZyYW1lcz04IGJfcHlyYW1pZD0yIGJfYWRhcHQ9MiBiX2JpYXM9MCBkaXJlY3Q9MyB3ZWlnaHRiPTEgb3Blbl9nb3A9MCB3ZWlnaHRwPTIga2V5aW50PTI1MCBrZXlpbnRfbWluPTEgc2NlbmVjdXQ9NDAgaW50cmFfcmVmcmVzaD0wIHJjX2xvb2thaGVhZD02MCByYz1jcmYgbWJ0cmVlPTEgY3JmPTUxLjAgcWNvbXA9MC42MCBxcG1pbj0wIHFwbWF4PTY5IHFwc3RlcD00IGlwX3JhdGlvPTEuNDAgYXE9MToxLjAwAIAAAAANZYiBAAL//QnPApRqmQAAAAlBmghNiCv/voDcAExhdmM2MS4zLjEwMAACMEAOAAAACQGeECcgr//ogQEYIAcBGCAHARggBwEYIAcBGCAHARggBwEYIAcBGCAHARggBwEYIAcBGCAHARggBwEYIAcBGCAHARggBwEYIAcBGCAHARggBwEYIAcBGCAHARggBwEYIAcBGCAHARggBw==';
       
      try { var bin = atob(b64), u8 = new Uint8Array(bin.length); for (var bi = 0; bi < bin.length; bi++) u8[bi] = bin.charCodeAt(bi); vid.src = URL.createObjectURL(new Blob([u8], { type: 'video/mp4' })); } catch (_) { vid.src = 'data:video/mp4;base64,' + b64; }
      document.body.appendChild(vid);
    }
    try { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } catch (_) {}
  }
   
  var nat = null;
  function natPlug() { try { var P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.FawzNative; return P && typeof P.keepAwake === 'function' && (!Capacitor.isPluginAvailable || Capacitor.isPluginAvailable('FawzNative')) ? P : null; } catch (_) { return null; } }
  function natSet(v) { var P = natPlug(); if (!P) return false; if (nat !== v) { nat = v; try { var r = P.keepAwake({ on: v }); if (r && r.catch) r.catch(function () {}); } catch (_) {} } return true; }
  function on() {
    if (document.hidden) return;
    clearTimeout(idle); idle = setTimeout(off, IDLE_MS);
    if (natSet(true)) return;
    if (lock) return;
    if (navigator.wakeLock && navigator.wakeLock.request) {
      navigator.wakeLock.request('screen').then(function (l) { lock = l; video(false); l.addEventListener('release', function () { lock = null; }); }, function () { video(true); });
    } else video(true);
  }
  function off() { clearTimeout(idle); natSet(false); if (lock) { try { lock.release(); } catch (_) {} lock = null; } video(false); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) off(); else on(); });
  window.addEventListener('pagehide', off);
  ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(function (t) { document.addEventListener(t, on, { passive: true, capture: true }); });
  var st = 0; window.addEventListener('scroll', function () { if (!st) st = setTimeout(function () { st = 0; on(); }, 2000); }, { passive: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', on); else on();
})();
