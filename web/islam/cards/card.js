 
(function () {
  'use strict';
  const labels = {
    "ar":["مشاركة كصورة","مشاركة","حفظ","إغلاق","مربّع","قصة","نص","اللغة","التالي","السابق","تتوفر هذه البطاقة بالنص العربي فقط."],
    "en":["Share as picture","Share","Save","Close","Square","Story","Text","Language","Next","Previous","Only the Arabic text is available for this card."],
    "ur":["تصویر شیئر کریں","شیئر کریں","محفوظ کریں","بند کریں","مربع","اسٹوری","متن","زبان","اگلا","پچھلا","اس کارڈ کے لیے صرف عربی متن دستیاب ہے۔"],
    "id":["Bagikan gambar","Bagikan","Simpan","Tutup","Persegi","Cerita","Teks","Bahasa","Berikutnya","Sebelumnya","Kartu ini hanya tersedia dalam bahasa Arab."],
    "bn":["ছবি হিসেবে শেয়ার করুন","শেয়ার করুন","সংরক্ষণ করুন","বন্ধ করুন","বর্গাকার","স্টোরি","লেখা","ভাষা","পরবর্তী","পূর্ববর্তী","এই কার্ডের জন্য শুধু আরবি পাঠ পাওয়া যায়।"],
    "tr":["Resim olarak paylaş","Paylaş","Kaydet","Kapat","Kare","Hikâye","Metin","Dil","Sonraki","Önceki","Bu kart için yalnızca Arapça metin mevcut."],
    "fr":["Partager en image","Partager","Enregistrer","Fermer","Carré","Story","Texte","Langue","Suivant","Précédent","Seul le texte arabe est disponible pour cette carte."],
    "ms":["Kongsi sebagai gambar","Kongsi","Simpan","Tutup","Segi empat sama","Cerita","Teks","Bahasa","Seterusnya","Sebelumnya","Hanya teks Arab tersedia untuk kad ini."],
    "fa":["اشتراک‌گذاری تصویر","اشتراک‌گذاری","ذخیره","بستن","مربع","استوری","متن","زبان","بعدی","قبلی","برای این کارت فقط متن عربی در دسترس است."],
    "ru":["Поделиться картинкой","Поделиться","Сохранить","Закрыть","Квадрат","История","Текст","Язык","Далее","Назад","Для этой карточки доступен только арабский текст."],
    "es":["Compartir como imagen","Compartir","Guardar","Cerrar","Cuadrado","Historia","Texto","Idioma","Siguiente","Anterior","Para esta tarjeta solo está disponible el texto en árabe."],
    "de":["Als Bild teilen","Teilen","Speichern","Schließen","Quadrat","Story","Text","Sprache","Weiter","Zurück","Für diese Karte ist nur der arabische Text verfügbar."],
    "az":["Şəkil kimi paylaş","Paylaş","Saxla","Bağla","Kvadrat","Hekayə","Mətn","Dil","Növbəti","Əvvəlki","Bu kart üçün yalnız ərəbcə mətn mövcuddur."],
    "sq":["Ndaje si figurë","Ndaje","Ruaje","Mbyll","Katror","Story","Tekst","Gjuha","Tjetri","I mëparshmi","Për këtë kartë ka vetëm tekst arabisht."],
    "uz":["Rasm sifatida ulashish","Ulashish","Saqlash","Yopish","Kvadrat","Hikoya","Matn","Til","Keyingi","Oldingi","Bu kartada faqat arabcha matn mavjud."],
    "ps":["د انځور په توګه شریکول","شریکول","خوندي کول","تړل","مربع","سټوري","متن","ژبه","بل","مخکینی","د دې کارت لپاره یوازې عربي متن شته."],
    "hi":["चित्र के रूप में साझा करें","साझा करें","सहेजें","बंद करें","वर्गाकार","स्टोरी","पाठ","भाषा","अगला","पिछला","इस कार्ड के लिए केवल अरबी पाठ उपलब्ध है।"],
    "sw":["Shiriki kama picha","Shiriki","Hifadhi","Funga","Mraba","Hadithi","Maandishi","Lugha","Ifuatayo","Iliyotangulia","Kadi hii ina maandishi ya Kiarabu pekee."],
    "so":["La wadaag sawir ahaan","La wadaag","Kaydi","Xir","Afar gees","Sheeko","Qoraal","Luqad","Xiga","Hore","Kaarkan waxaa loo heli karaa qoraalka Carabiga oo keliya."],
    "ha":["Raba a matsayin hoto","Raba","Ajiye","Rufe","Murabba’i","Labari","Rubutu","Harshe","Na gaba","Na baya","Rubutun Larabci kawai ake samu a wannan kati."],
    "ku":["وەک وێنە بڵاوی بکەرەوە","بڵاوکردنەوە","پاشەکەوتکردن","داخستن","چوارگۆشە","ستۆری","دەق","زمان","دواتر","پێشوو","بۆ ئەم کارتە تەنها دەقی عەرەبی بەردەستە."],
    "kk":["Сурет ретінде бөлісу","Бөлісу","Сақтау","Жабу","Шаршы","Хикая","Мәтін","Тіл","Келесі","Алдыңғы","Бұл карточкада тек арабша мәтін бар."],
    "pt":["Compartilhar como imagem","Partilhar","Salvar","Fechar","Formato quadrado","Story","Texto","Idioma","Seguinte","Anterior","Só o texto em árabe está disponível para este cartão."],
    "it":["Condividi come immagine","Condividi","Salva","Chiudi","Formato quadrato","Storia","Testo","Lingua","Successivo","Precedente","Scheda con solo testo arabo."],
    "nl":["Delen als afbeelding","Delen","Opslaan","Sluiten","Vierkant formaat","Story","Tekst","Taal","Volgende","Vorige","Voor deze kaart is alleen de Arabische tekst beschikbaar."],
    "bs":["Podijeli kao sliku","Podijeli","Sačuvaj","Zatvori","Kvadrat","Story","Tekst","Jezik","Sljedeće","Prethodno","Za ovu karticu dostupan je samo tekst na arapskom jeziku."],
    "pl":["Udostępnij jako obraz","Udostępnij","Zapisz","Zamknij","Kwadrat","Relacja","Tekst","Język","Następny","Poprzedni","Na tej karcie dostępny jest tylko tekst arabski."],
    "ml":["ചിത്രമായി പങ്കിടുക","പങ്കിടുക","സേവ് ചെയ്യുക","അടയ്ക്കുക","ചതുരശ്ര രൂപം","സ്റ്റോറി","എഴുത്ത്","ഭാഷ","അടുത്തത്","മുമ്പത്തേത്","ഈ കാർഡിന് അറബി പാഠം മാത്രമേ ലഭ്യമാകൂ."],
    "ta":["படமாகப் பகிரவும்","பகிர்","சேமி","மூடு","சதுர வடிவம்","ஸ்டோரி","உரை","மொழி","அடுத்தது","முந்தையது","இந்த அட்டைக்கு அரபு உரை மட்டுமே கிடைக்கிறது."],
    "te":["చిత్రంగా పంచుకోండి","పంచుకోండి","సేవ్ చేయండి","మూసివేయండి","చతురస్ర ఆకృతి","స్టోరీ","పాఠ్యం","భాష","తదుపరిది","మునుపటిది","ఈ కార్డుకు అరబిక్ పాఠం మాత్రమే అందుబాటులో ఉంది."],
    "gu":["ચિત્ર તરીકે શેર કરો","શેર કરો","સાચવો","બંધ કરો","ચોરસ","સ્ટોરી","લખાણ","ભાષા","આગલું","પાછલું","આ કાર્ડ માટે ફક્ત અરબી લખાણ ઉપલબ્ધ છે."],
    "pa":["تصویر دے طور تے سانجھا کرو","سانجھا کرو","سانبھ لو","بند کرو","چوکور","سٹوری","متن","بولی","اگلا","پچھلا","ایس کارڈ لئی صرف عربی متن موجود اے۔"],
    "sd":["تصوير طور شيئر ڪريو","شيئر ڪريو","محفوظ ڪريو","بند ڪريو","چورس","اسٽوري","متن","ٻولي","اڳتي","پويون","هن ڪارڊ لاءِ رڳو عربي متن موجود آهي."],
    "zh":["分享为图片","分享","保存","关闭","正方形","限时动态","文本","语言","下一个","上一个","这张卡片仅提供阿拉伯语原文。"],
    "th":["แชร์เป็นรูปภาพ","แชร์","บันทึก","ปิด","ขนาดจัตุรัส","สตอรี่","ข้อความ","ภาษา","ถัดไป","ก่อนหน้า","เฉพาะข้อความภาษาอาหรับ"],
    "vi":["Chia sẻ dưới dạng hình ảnh","Chia sẻ","Lưu","Đóng","Hình vuông","Story","Văn bản","Ngôn ngữ","Tiếp","Trước","Thẻ này chỉ có văn bản tiếng Ả Rập."],
    "tl":["Ibahagi bilang larawan","Ibahagi","I-save","Isara","Format na parisukat","Story","Teksto","Wika","Susunod","Nakaraan","Tekstong Arabe lang ang available para sa kard na ito."],
    "am":["እንደ ምስል ያጋሩ","አጋራ","አስቀምጥ","ዝጋ","ካሬ","ስቶሪ","ጽሑፍ","ቋንቋ","ቀጣይ","ቀዳሚ","ለዚህ ካርድ የሚገኘው የዐረብኛ ጽሑፍ ብቻ ነው።"],
    "yo":["Pín gẹ́gẹ́ bí àwòrán","Pín","Fipamọ́","Pa á dé","Síkúwẹ́ẹ̀","Story","Ọ̀rọ̀","Èdè","Èyí tó kàn","Ti ṣáájú","Lárúbáwá nìkan"],
    "ky":["Сүрөттү бөлүшүү","Бөлүшүү","Сактоо","Жабуу","Чарчы (1:1)","Сторис","Текст","Тил","Кийинки","Мурунку","Бул карточка үчүн арабча текст гана бар."],
    "tg":["Ҳамчун тасвир мубодила кунед","Мубодила","Захира кардан","Пӯшидан","Шакли мураббаъ","Сторӣ","Матн","Забон","Баъдӣ","Қаблӣ","Барои ин корт танҳо матни арабӣ дастрас аст."],
    "ug":["رەسىم سۈپىتىدە ھەمبەھىرلەش","ھەمبەھرىلەش","ساقلاش","يېپىش","كىۋادرات","ھېكايە","تېكىست","تىل","كېيىنكى","ئالدىنقى","بۇ كارتا ئۈچۈن پەقەت ئەرەبچە تېكىست بار."]
  };
  const contentLanguages = ["ar","en","ur","id","bn","tr","fr","ms","fa","ru","es","de","az","sq","uz","ps","hi","sw","so","ha","ku","kk"];
  const retryWords = {
    "ar":"إعادة المحاولة",
    "en":"Try again",
    "ur":"دوبارہ کوشش کریں",
    "id":"Coba lagi",
    "bn":"আবার চেষ্টা করুন",
    "tr":"Tekrar dene",
    "fr":"Réessayer",
    "ms":"Cuba lagi",
    "fa":"تلاش دوباره",
    "ru":"Повторить",
    "es":"Reintentar",
    "de":"Erneut versuchen",
    "az":"Yenidən cəhd et",
    "sq":"Provo përsëri",
    "uz":"Qayta urinish",
    "ps":"بیا هڅه وکړئ",
    "hi":"फिर कोशिश करें",
    "sw":"Jaribu tena",
    "so":"Mar kale isku day",
    "ha":"Sake gwadawa",
    "ku":"دووبارە هەوڵ بدەوە",
    "kk":"Қайталап көру",
    "pt":"Tentar novamente",
    "it":"Riprova",
    "nl":"Opnieuw proberen",
    "bs":"Pokušaj ponovo",
    "pl":"Spróbuj ponownie",
    "ml":"വീണ്ടും ശ്രമിക്കുക",
    "ta":"மீண்டும் முயற்சி",
    "te":"మళ్లీ ప్రయత్నించండి",
    "gu":"ફરી પ્રયાસ કરો",
    "pa":"مُڑ کوشش کرو",
    "sd":"وري ڪوشش ڪريو",
    "zh":"重试",
    "th":"ลองอีกครั้ง",
    "vi":"Thử lại",
    "tl":"Subukan muli",
    "am":"እንደገና ሞክር",
    "yo":"Tún gbìyànjú",
    "ky":"Кайра аракет кылуу",
    "tg":"Кӯшиши дубора",
    "ug":"قايتا سىناش"
  };
  const link = 'https://jawna.app/islam/home/?src=fawzcard';
   
  const qrSource='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAN4AAADeCAIAAADdBSngAAAEgklEQVR4nO3dS24dNxBA0TjIBjLx/tfniZegzNMeNAgWefVwztCA30e6IFDqbvLH19fXX9Dz9+0PAH8mTaKkSZQ0iZImUdIkSppESZMoaRIlTaKkSZQ0iZImUdIkSppESZMoaRIlTaKkSZQ0iZImUdIkSppE/bPrhX7+/HfXSy349ev3//5l7fM8X+eN53vt+jxvnHyvN9Z+hk9WTaKkSZQ0iZImUdIkatuE/rRrUnvaNX0/X+fkXH/ylWu/izesmkRJkyhpEiVNoqRJ1OCE/nRy/l27svzmvd7M9W9eZ+0vBrtm7drfIp6smkRJkyhpEiVNoqRJ1NEJ/aRdd56vTbK73v3kRFxj1SRKmkRJkyhpEiVNoj52Qn8zEc/dQ77ravjcZ+6zahIlTaKkSZQ0iZImUUcn9Np0+Wb+nbvH/jP2c5tj1SRKmkRJkyhpEiVNogYn9LsT6Nxd7ruuzq+9zq5r8X1WTaKkSZQ0iZImUdIk6sfX19ftzzDiM04361/pnmPVJEqaREmTKGkSJU2iBs9D37U32tzZanPuvvvcM+8nd7ezahIlTaKkSZQ0iZImUdsm9F33bK+919Pc2Wprr7Nm11y/61uc/MuDVZMoaRIlTaKkSZQ0ibp8HvrcCWhzs+TczF6b9O/+dcKqSZQ0iZImUdIkSppEXX4OfW5vtLV33+Xk8+O7vsXaZ5777Vg1iZImUdIkSppESZOobRP6yXva754SPncF/+5d93evmD9ZNYmSJlHSJEqaREmTqI+9hn73LwZv/tcbc9997d3fcA2dDydNoqRJlDSJkiZRg3u57zJ3DX1t2r07/969gn+SVZMoaRIlTaKkSZQ0iTp6Df3uU+dr+p/55HPoJ7+pVZMoaRIlTaKkSZQ0iRrcy31tmuuf3N3fue7uvQG7WDWJkiZR0iRKmkRJk6jBa+j9feHmnlV/Ovl8/dr/uvvU+ZNVkyhpEiVNoqRJlDSJGnwO/e7ObG9eZ9d0efe575Mzu73cQZpUSZMoaRIlTaK2Tei77mB/Orkz29q3mNvzbe7da/vCPVk1iZImUdIkSppESZOoo3e5z91D/nR3r7a5k83nfmJvuIYO0qRKmkRJkyhpEnX5PPQ5J3dde2PXXeV3z3p7w3nofDhpEiVNoqRJlDSJ+gbnob9x8onykzu377p/ftd58U5bA2lSJU2ipEmUNIkaPG1tbnabe4J77kr32udZM/eTd5c7SJMqaRIlTaKkSdTghP50ck+zu6ebvbFrij95Htza66yxahIlTaKkSZQ0iZImUUcn9JPm9lf/jle6177Xrv3u1lg1iZImUdIkSppESZOoj53Qn2rnwfVPW3MeOvyBNImSJlHSJEqaRB2d0E/Od3Oz9snd23bd075rHrdTHEiTKmkSJU2ipEnU4IR+d3f3tae8d11nP/nd585ev8uqSZQ0iZImUdIkSppEfex56Hx3Vk2ipEmUNImSJlHSJEqaREmTKGkSJU2ipEmUNImSJlHSJEqaREmTKGkSJU2ipEmUNImSJlHSJEqaREmTqP8AS5QgoPn6MJEAAAAASUVORK5CYII=';
  const colors = { paper:'#faf5e9', ink:'#24251f', green:'#224d3d', gold:'#987b48' };
  const arabicFont = '"Fawz Source Signs","Fawz Card Quran","Jawna Amiri Quran","Noto Naskh Arabic","Geeza Pro",serif';
  const uiFont = '"Fawz Source Signs",system-ui,"Noto Sans",sans-serif';
  const imageCache = new Map();
  let active;
  function uiLang() {
    return (window.JawnaSettings?.lang?.() || document.documentElement.lang || 'ar').toLowerCase().split('-')[0];
  }
  function copy() { return labels[uiLang()] || labels.en; }
  function node(tag,cls,text) {
    const el=document.createElement(tag);
    if (cls) el.className=cls;
    if (text) el.textContent=text;
    return el;
  }
  function button(label,action,cls) {
    const el=node('button',cls,label);
    el.type='button';el.addEventListener('click',action);
    return el;
  }
  function image(src) {
    if (!imageCache.has(src)) {
      const im=new Image();
      imageCache.set(src,new Promise((resolve,reject)=>{
        im.onload=()=>resolve(im);
        im.onerror=()=>{imageCache.delete(src);reject(new Error('Image unavailable'));};
        im.src=src;
      }));
    }
    return imageCache.get(src);
  }
  function textDirection(text,lang) {
    if (lang) return /^(ar|ur|fa|ps|ku|sd|ug|pa|he)(-|$)/.test(lang)?'rtl':'ltr';
    return /^[^\p{L}]*[\u0590-\u08ff]/u.test(text)?'rtl':'ltr';
  }
   
  function lines(ctx,text,width,lang) {
    const result=[];
    for (const paragraph of String(text).split(/\r\n|\r|\n/)) {
      let line='';
      let words=paragraph.match(/\s+|[^\s]+/gu)||[];
      if (typeof Intl.Segmenter==='function' && /^(zh|ja|th|lo|km|my)(-|$)/.test(lang||''))
        words=Array.from(new Intl.Segmenter(lang,{granularity:'word'}).segment(paragraph),x=>x.segment);
      for (const word of words) {
        if (line && ctx.measureText(line+word).width>width) {result.push(line);line='';}
        if (ctx.measureText(word).width<=width) {line+=word;continue;}
        const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(lang||'ar',{granularity:'grapheme'}).segment(word),x=>x.segment):Array.from(word);
        for (const ch of chars) {
          if (line && ctx.measureText(line+ch).width>width) {result.push(line);line='';}
          line+=ch;
        }
      }
      result.push(line);
    }
    return result;
  }
  function countShare() {
    
  }
  function layout(card,format,translation,lang) {
    const W=1080,H=format==='story'?1920:1080;
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    const blocks=[];
    function block(text,size,family,color,language,weight=400) {
      if (!text) return;
      const font=weight+' '+size+'px '+family;
      ctx.font=font;
      const dir=textDirection(text,language);
      const rows=lines(ctx,text,878,language);
      rows.forEach((content,i)=>blocks.push({content,font,dir,color,language,leading:Math.ceil(size*(language==='ar'?1.8:1.48)),gap:i===0?16:0}));
    }
    const length=Array.from(card.text||'').length;
    if (card.timeRows && card.title) block(card.title,58,uiFont,colors.ink,uiLang(),700);  
    if (lang==='en'&&card.referenceEn) block(card.referenceEn,31,uiFont,colors.green,'en',600); else block(card.reference,31,uiFont,colors.green,card.referenceLang,600);  
    if (card.timeRows) {
      for (const row of card.timeRows) blocks.push({time:row,dir:textDirection(row[0],uiLang()),leading:86,gap:0});
    } else {
      block(card.text,length>480?46:length>180?52:61,arabicFont,colors.ink,'ar');
    }
    if (translation?.text) {
      block(translation.text,38,uiFont,colors.ink,lang);
      block(translation.notes,28,uiFont,colors.ink,lang);
      block(translation.credit,25,uiFont,colors.green);
    }
    const pages=[[]],capacity=H-315;
    let used=0;
    for (const row of blocks) {
      let needed=row.leading+(used?row.gap:0);
      if (used && used+needed>capacity) {pages.push([]);used=0;needed=row.leading;}
      pages[pages.length-1].push({...row,gap:used?row.gap:0});
      used+=needed;
    }
    return {W,H,pages,citation:card.citation || card.reference};
  }
  async function draw(plan,index,brand,qr) {
    const {W,H,pages}=plan;
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const ctx=cv.getContext('2d');ctx.fillStyle=colors.paper;ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='#cdbb97';ctx.lineWidth=2;ctx.strokeRect(36,36,W-72,H-72);
    ctx.fillStyle=colors.green;ctx.fillRect(91,82,74,5);
    if (index>0 && plan.citation) {
      ctx.font='500 26px '+uiFont;ctx.textAlign='left';ctx.direction=textDirection(plan.citation);
      ctx.fillStyle=colors.green;ctx.fillText(plan.citation,188,101,W-380);
    }
    if (pages.length>1) {
      ctx.fillStyle=colors.green;ctx.font='500 27px '+uiFont;ctx.direction='ltr';ctx.textAlign='right';ctx.fillText((index+1)+' / '+pages.length,W-95,99);
    }
    const page=pages[index],total=page.reduce((s,r)=>s+r.gap+r.leading,0);
    let y=121+Math.max(0,Math.min((H-315-total)/2,H*.13));
    for (const row of page) {
      y+=row.gap;
      if (row.time) {
        let rtl=row.dir==='rtl';
        ctx.font='500 39px '+uiFont;ctx.fillStyle=colors.ink;ctx.direction=row.dir;ctx.textAlign=rtl?'right':'left';
        ctx.fillText(row.time[0],rtl?W-101:101,y+54,545);
        ctx.direction='ltr';ctx.textAlign=rtl?'left':'right';ctx.font='600 42px '+uiFont;ctx.fillStyle=colors.green;
        ctx.fillText(row.time[1],rtl?101:W-101,y+54,300);
        ctx.strokeStyle='#decfb3';ctx.beginPath();ctx.moveTo(101,y+75);ctx.lineTo(W-101,y+75);ctx.stroke();
      } else {
        ctx.font=row.font;ctx.fillStyle=row.color;ctx.direction=row.dir;ctx.textAlign=row.dir==='rtl'?'right':'left';ctx.textBaseline='alphabetic';
        ctx.fillText(row.content,row.dir==='rtl'?W-101:101,y+row.leading*.72);
      }
      y+=row.leading;
    }
    ctx.strokeStyle='#cdbb97';ctx.beginPath();ctx.moveTo(91,H-172);ctx.lineTo(W-91,H-172);ctx.stroke();
    if(brand)ctx.drawImage(brand,91,H-137,61,61);
    ctx.direction='ltr';ctx.textAlign='left';ctx.fillStyle=colors.ink;ctx.font='600 31px '+uiFont;ctx.fillText((window.JawnaSettings&&JawnaSettings.lang&&JawnaSettings.lang()==='ar')?'المطوع':'Al Mutawwa',brand?168:91,H-107); 
    ctx.fillStyle=colors.green;ctx.font='25px '+uiFont;ctx.fillText('jawna.app/islam',brand?168:91,H-74);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(qr,W-199,H-162,119,119);
    return cv;
  }
  function nativePlugin(name,method) {
    const cap=window.Capacitor,head=cap?.PluginHeaders?.find(h=>h.name===name);
    if (!cap?.isNativePlatform?.() || !head?.methods?.some(m=>m.name===method)) return null;
    return cap.Plugins?.[name] || cap.registerPlugin?.(name);
  }
  function save(s) {
    if (!s.blob) return;
    const url=URL.createObjectURL(s.blob),a=node('a');
    a.href=url;a.download=fileName(s);document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
  }
  function fileName(s){return 'fawz-'+s.card.kind+'-'+s.format+'-'+(s.page+1)+'.png';}
  async function share(s) {
    if (!s.blob || s.busy) return;
    s.busy=true;s.share.disabled=true;
    try {
      const file=new File([s.blob],fileName(s),{type:'image/png'});
      const media=nativePlugin('FawzMedia','shareImage');
      const storage=nativePlugin('FawzMedia','saveImage'),sheet=nativePlugin('Share','share');
      let result;
      if (media) result=await media.shareImage({base64:s.canvas.toDataURL('image/png').split(',')[1],filename:file.name,title:s.card.reference});
      else if (storage && sheet) {
        const saved=await storage.saveImage({base64:s.canvas.toDataURL('image/png').split(',')[1],filename:file.name});
        if (!saved?.uri) throw Error('image');
        result=await sheet.share({files:[saved.uri],text:link,title:s.card.reference});
      } else if (navigator.canShare?.({files:[file]})) {
        await navigator.share({files:[file],title:s.card.reference,text:link});
      } else { save(s);return; }
      if (result?.cancelled || result?.canceled) return;
      if (result===false || result?.ok===false || result?.success===false || result?.error) throw Error('share');
      countShare();
    } catch (e) {
      if (e?.name!=='AbortError' && !/cancel|dismiss/i.test(String(e?.message))) { s.note.textContent=retryWords[uiLang()] || retryWords.en; s.save.focus(); }
    } finally {s.busy=false;s.share.disabled=!s.blob;}
  }
  function close(s) {
    if (active!==s) return;
    active=null;s.generation++;if(s.dialog.close)s.dialog.close();s.dialog.remove();s.backdrop?.remove();s.trigger?.focus?.({preventScroll:true});
  }
  async function paint(s,reset) {
    const id=++s.generation;
    s.blob=null;s.save.disabled=s.share.disabled=true;s.preview.setAttribute('aria-busy','true');
    try {
      if (reset) {
        s.page=0;s.preview.replaceChildren();
        let translation=null,failed=false;
        s.retry.hidden=true;
        if (s.lang!=='ar' && s.card.translation) {
          try{translation=await s.card.translation(s.lang);}catch(_){failed=true;}
        }
        if (id!==s.generation || active!==s) return;
        s.retry.hidden=!failed;
        s.note.textContent=!failed && s.lang!=='ar' && s.card.translation && !translation?.text?copy()[10]:'';
        if(s.card.text && document.fonts) {
          let timer;
          try {await Promise.race([document.fonts.load('48px "Fawz Card Quran"','القرآن'),new Promise(resolve=>{timer=setTimeout(resolve,900);})]);}catch(_){}finally{clearTimeout(timer);}
        }
        const written=[s.card.text,s.card.reference,translation?.text,translation?.notes,translation?.credit].filter(Boolean).join('');
        const signs=written.match(/[﵀-﵏ﷻ﷾﷿]/gu);
        if (signs && document.fonts) {
           
           
          const loaded=await document.fonts.load('48px "Fawz Source Signs"',Array.from(new Set(signs)).join(''));
          if (!loaded.length) throw new Error('Source sign font unavailable');
        }
        if(id!==s.generation || active!==s)return;
        s.plan=layout(s.card,s.format,translation,s.lang);
      }
      const [mark,qr]=await Promise.all([image('/islam/icons/app-black.png?v=3c2c822f9636').catch(()=>null),image(qrSource)]);
      const cv=await draw(s.plan,s.page,mark,qr);
      const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));
      if (id!==s.generation || active!==s) return;
      if (!blob) throw Error("image");
      s.canvas=cv;s.blob=blob;s.preview.replaceChildren(cv);cv.setAttribute('role','img');cv.setAttribute('aria-label',s.card.reference);
      s.pages.hidden=s.plan.pages.length<2;s.pageNo.textContent=(s.page+1)+' / '+s.plan.pages.length;
      s.prev.disabled=s.page===0;s.next.disabled=s.page===s.plan.pages.length-1;
      const file=new File([blob],fileName(s),{type:'image/png'});
      s.share.hidden=!(nativePlugin('FawzMedia','shareImage') || (nativePlugin('FawzMedia','saveImage') && nativePlugin('Share','share')) || navigator.canShare?.({files:[file]}));
      s.share.disabled=s.save.disabled=false;
      if(s.autoShare) {
        s.autoShare=false;
        if(s.retry.hidden && !s.share.hidden && !s.note.textContent && s.plan.pages.length===1 && navigator.userActivation?.isActive) await share(s);
      }
    } catch (_) {if (id===s.generation) {s.preview.replaceChildren();s.retry.hidden=false;}}
    finally{if(id===s.generation)s.preview.setAttribute('aria-busy','false');}
  }
  function open(card) {
    if (!card || (!card.text && !card.timeRows?.length)) return;
    if (active) close(active);
    const l=copy(),dialog=node('dialog','fz-card-dialog'),inner=node('div','fz-card-inner');
    dialog.setAttribute('aria-label',l[0]);dialog.setAttribute('data-no-i18n','');dialog.append(inner);
    const s={card,dialog,generation:0,format:'square',page:0,busy:false,trigger:document.activeElement};
    try {if(localStorage.getItem('fawz.cards.format')==='story')s.format='story';}catch(_){}
    s.autoShare=navigator.userActivation?.isActive===true;
    active=s;
    const bar=node('div','fz-card-toolbar'),x=button('×',()=>close(s));
    x.setAttribute('aria-label',l[3]);bar.append(node('h2','',l[0]),x);inner.append(bar);
    const formats=node('div','fz-card-formats'),choices=[];
    for (const [key,title] of [['square',l[4]],['story',l[5]]]) {
      const b=button(title,()=>{if(s.format===key)return;s.autoShare=false;s.format=key;try{localStorage.setItem('fawz.cards.format',key);}catch(_){}choices.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));paint(s,true);});
      b.setAttribute('aria-pressed',String(key===s.format));choices.push(b);formats.append(b);
    }
    inner.append(formats);
    s.lang='ar';
    if (card.translation) {
      const select=node('select');select.setAttribute('aria-label',l[7]);
      const options=card.languages || contentLanguages;
      let initial=window.JawnaTr?.lang?.() || uiLang();
      if (!options.includes(initial)) initial='ar';
      for (const lang of options) {
        const o=node('option');o.value=lang;
        try {o.textContent=new Intl.DisplayNames([lang],{type:'language'}).of(lang);} catch (_) {o.textContent=lang;}
        if (lang===initial) o.selected=true;
        select.append(o);
      }
      s.lang=select.value;
      select.addEventListener('change',()=>{s.autoShare=false;s.lang=select.value;paint(s,true);});inner.append(select);
    }
    s.preview=node('div','fz-card-preview');s.note=node('p','fz-card-note');s.note.setAttribute('aria-live','polite');
    s.pages=node('div','fz-card-pages');s.prev=button('‹',()=>{if(s.page>0){s.page--;paint(s,false);}});
    s.next=button('›',()=>{if(s.page+1<s.plan.pages.length){s.page++;paint(s,false);}});
    s.prev.setAttribute('aria-label',l[9]);s.next.setAttribute('aria-label',l[8]);s.pageNo=node('span');s.pages.append(s.prev,s.pageNo,s.next);s.pages.hidden=true;
    const actions=node('div','fz-card-actions');
    s.share=button(l[1],()=>share(s),'fz-card-share');s.save=button(l[2],()=>save(s));actions.append(s.share,s.save);
    if (card.textAction) actions.append(button(l[6],()=>{close(s);card.textAction();}));
    if (card.advanced) {
      const adv=button(card.advancedLabel,()=>{close(s);card.advanced();});actions.append(adv);
    }
    s.retry=button(retryWords[uiLang()] || retryWords.en,()=>{s.autoShare=false;paint(s,true);});s.retry.hidden=true;
    inner.append(s.preview,s.note,s.retry,s.pages,actions);document.body.append(dialog);
    dialog.addEventListener('cancel',e=>{e.preventDefault();close(s);});
    dialog.addEventListener('click',e=>{if(e.target===dialog)close(s);});
    if(dialog.showModal)dialog.showModal();
    else {
      s.backdrop=node('div','fz-card-backdrop');document.body.insertBefore(s.backdrop,dialog);
      dialog.setAttribute('open','');dialog.setAttribute('aria-modal','true');dialog.classList.add('fz-card-legacy');
      s.backdrop.addEventListener('click',()=>close(s));
      dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close(s);}});
    }
    x.focus();paint(s,true);
  }
  const checkedBooks = new Map();
  let reviewIndex;
   
  async function reviewList(code){
    if(!reviewIndex)reviewIndex=fetch('/islam/cards/reviewed.json?v=a41d9ff991ae').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).catch(e=>{reviewIndex=null;throw e;});
    const index=await reviewIndex;
    if(!index[code])return false;
    if(!checkedBooks.has(code))checkedBooks.set(code,fetch('/islam/cards/reviewed-'+code+'.json?v='+index[code]).then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).catch(e=>{checkedBooks.delete(code);throw e;}));
    return true;
  }
  function warm(code){reviewList(code).catch(()=>{});window.JawnaTr?.entry?.(code)?.catch?.(()=>{});}
  async function checkedPublicTranslation(code,id,arabic,text){
    if(!window.crypto?.subtle)return null;
    if(!(await reviewList(code)))return null;
    const expected=(await checkedBooks.get(code))[id];
    if(!expected)return null;
    const bytes=new TextEncoder().encode(JSON.stringify([arabic,text]));
    const digest=await crypto.subtle.digest('SHA-256',bytes);
    const actual=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
    return expected===actual?'approved':expected==='!'+actual?'held':null;
  }
  async function hadithTranslation(code,book,id,arabic,pack0){
    const tr=window.JawnaTr,entry=await tr?.entry(code);
    if(!entry?.items?.hadith || tr.flagged(entry,'h:'+id))return null;
     
    const pack=pack0?{[id]:pack0.t?.[id],_he:pack0.he||[]}:await tr.hadithBook(entry,book),text=pack?.[id];
    if(!tr.usable(entry,text))return null;
    const status=await checkedPublicTranslation(code,id,arabic,text);
    if(status==='held')return null;
     
    const shown=code==='en'?String(text).replace(/\s*\(may Allah[’']s peace and blessings be upon him\)/g,' ﷺ').replace(/''/g,'"'):text;  
    if((pack._he || []).some(n=>String(n)===String(id)))return {text:shown,credit:'HadeethEnc.com'};
    if(status!=='approved')return null;
    return {text:shown,credit:'Fawz · AI · '+(entry.items.hadith.note || entry.name)};
  }
   
  function balQ(t){t=String(t).replace(/(['’])\s+(["”])\s*$/,'$1$2');var q=t.match(/["“”]/g)||[];if(q.length%2===0)return t;var i=t.search(/["“”]/),c=t.charAt(i),op=c==='“'||(c==='"'&&(i===0||/[\s(\[:,]/.test(t.charAt(i-1)))&&/\S/.test(t.charAt(i+1)||''));return op?t.replace(/\s*$/,'')+(c==='“'?'”':'"'):(c==='”'?'“':'"')+t}
  async function ayahTranslation(code,surah,first,last){
    const tr=window.JawnaTr,entry=await tr?.entry(code),edition=entry && tr.quranEdition(entry);
    if(!edition)return null;
    const rows=await tr.quran(entry,surah),texts=[],notes=[];
    for(let n=first;n<=last;n++){
      const row=rows?.[n-1];
      if(tr.flagged(entry,'q:'+surah+':'+n) || !Array.isArray(row) || !tr.usable(entry,row[0]))return null;
      texts.push(String(row[0]).replace(/\s?\[\d{1,5}\]/g,''));  
      for(const note of row.slice(1))if(note&&!/^\s*\[?\d+\]?\s*[-–]?\s*See (the )?footnote/i.test(note))notes.push(String(note).replace(/^\s*\[\d+\]\s*[-–]?\s*/,''));
    }
    return {text:balQ(texts.join('\n')), notes:notes.join('\n'), credit:[edition.title,edition.publisher,edition.source,edition.version,edition.url].filter(Boolean).join(' · ')};
  }
  const prayerNames = {
    "ar":["الفجر","الشروق","الظهر","العصر","المغرب","العشاء","نطاق الآيات"],
    "en":["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha","Verse range"],
    "ur":["فجر","طلوعِ آفتاب","ظہر","عصر","مغرب","عشاء","آیات منتخب کریں"],
    "id":["Subuh","Matahari terbit","Zuhur","Asar","Magrib","Isya","Rentang ayat"],
    "bn":["ফজর","সূর্যোদয়","যোহর","আসর","মাগরিব","এশা","আয়াত নির্বাচন"],
    "tr":["İmsak","Güneş","Öğle","İkindi","Akşam","Yatsı","Ayet aralığı"],
    "fr":["Fajr","Lever du soleil","Dhuhr","Asr","Maghrib","Isha","Choisir les versets"],
    "ms":["Subuh","Syuruk","Zohor","Asar","Maghrib","Isyak","Julat ayat"],
    "fa":["فجر","طلوع آفتاب","ظهر","عصر","مغرب","عشا","انتخاب آیات"],
    "ru":["Фаджр","Восход","Зухр","Аср","Магриб","Иша","Выбрать аяты"],
    "es":["Fajr","Amanecer","Dhuhr","Asr","Maghrib","Isha","Elegir aleyas"],
    "de":["Fadschr","Sonnenaufgang","Dhuhr","Asr","Maghrib","Ischa","Verse auswählen"],
    "az":["Sübh","Günəş","Zöhr","Əsr","Məğrib","İşa","Ayələri seç"],
    "sq":["Sabahu","Lindja e diellit","Dreka","Ikindia","Akshami","Jacia","Zgjidh ajetet"],
    "uz":["Bomdod","Quyosh chiqishi","Peshin","Asr","Shom","Xufton","Oyatlarni tanlash"],
    "ps":["سهار","لمر ختل","ماسپښین","مازیګر","ماښام","ماخستن","آیتونه ټاکل"],
    "hi":["फ़ज्र","सूर्योदय","ज़ुहर","अस्र","मग़रिब","इशा","आयतें चुनें"],
    "sw":["Alfajiri","Mawio","Adhuhuri","Alasiri","Magharibi","Isha","Chagua aya"],
    "so":["Subax","Qorrax soo bax","Duhur","Casar","Maqrib","Cishe","Dooro aayadaha"],
    "ha":["Asuba","Fitowar rana","Azahar","La’asar","Magariba","Isha’i","Zaɓi ayoyi"],
    "ku":["بەیانی","خۆرهەڵاتن","نیوەڕۆ","عەسر","مەغریب","عیشا","ئایەتەکان هەڵبژێرە"],
    "kk":["Таң","Күн шығуы","Бесін","Екінті","Ақшам","Құптан","Аяттарды таңдау"],
    "pt":["Fajr","Nascer do sol","Dhuhr","Asr","Maghrib","Isha","Selecionar intervalo de versículos"],
    "it":["Fajr","Sorgere del sole","Dhuhr","Asr","Maghrib","Isha","Seleziona un intervallo di versetti"],
    "nl":["Fajr","Zonsopkomst","Dhuhr","Asr","Maghrib","Isha","Selecteer verzen"],
    "bs":["Sabah","Izlazak sunca","Podne","Ikindija","Akšam","Jacija","Odaberi ajete"],
    "pl":["Fajr","Wschód słońca","Dhuhr","Asr","Maghrib","Isha","Wybierz wersety"],
    "ml":["ഫജ്ർ","സൂര്യോദയം","ളുഹ്ർ","അസർ","മഗ്‌രിബ്","ഇശാ","ആയത്തുകൾ തിരഞ്ഞെടുക്കുക"],
    "ta":["ஃபஜ்ர்","சூரிய உதயம்","ளுஹ்ர்","அஸ்ர்","மஃக்ரிப்","இஷா","குர்ஆன் வசனங்களைத் தேர்ந்தெடு"],
    "te":["ఫజ్ర్","సూర్యోదయం","జుహ్ర్","అస్ర్","మగ్రిబ్","ఇషా","ఆయతులను ఎంచుకోండి"],
    "gu":["ફજ્ર","સૂર્યોદય","ઝુહર","અસ્ર","મગરિબ","ઇશા","આયતો પસંદ કરો"],
    "pa":["فجر","سورج چڑھن دا ویلا","ظہر","عصر","مغرب","عشاء","آیتاں چُنو"],
    "sd":["فجر","سج اڀرڻ","ظهر","عصر","مغرب","عشاء","آيتون چونڊيو"],
    "zh":["晨礼","日出","晌礼","晡礼","昏礼","宵礼","选择经文"],
    "th":["ฟัจญ์ร","ดวงอาทิตย์ขึ้น","ซุฮ์ริ","อัศริ","มัฆริบ","อิชาอ์","เลือกอายะฮ์"],
    "vi":["Fajr","Mặt trời mọc","Dhuhr","Asr","Maghrib","Isha","Chọn đoạn câu kinh"],
    "tl":["Fajr","Pagsikat ng araw","Dhuhr","Asr","Maghrib","Isha","Piliin ang mga ayah"],
    "am":["ፈጅር","ፀሐይ መውጫ","ዙህር","ዐስር","መግሪብ","ዒሻ","የቁርአን አንቀጾች ምርጫ"],
    "yo":["Fajr","Ìlà oòrùn","Dhuhr","Asr","Maghrib","Isha","Yan àwọn āyah láti inú Al-Qur'ān"],
    "ky":["Фажр","Күндүн чыгышы","Зухр","Аср","Магриб","Иша","Аяттарды тандоо"],
    "tg":["Фаҷр","Тулӯи офтоб","Зуҳр","Аср","Мағриб","Ишо","Оятҳоро интихоб кунед"],
    "ug":["بامدات","كۈن چىقىش","پېشىن","ئەسىر","شام","خۇپتەن","ئايەتلەرنى تاللاش"]
  };
  function names(){return prayerNames[uiLang()] || prayerNames.en;}
  window.FawzCards={open,warm,ayahTranslation,hadithTranslation,pictureLabel:()=>copy()[0],rangeLabel:()=>names()[6],dailyLabel:()=>window.JawnaSettings?.t?.("اليوم") || "اليوم",prayerName:key=>names()[['fajr','sunrise','dhuhr','asr','maghrib','isha'].indexOf(key)],link};
})();
