 
'use strict';
function readableText(text) {
  var words = {"\uFD40":"رحمه الله","\uFD41":"رضي الله عنه","\uFD42":"رضي الله عنها","\uFD43":"رضي الله عنهم","\uFD44":"رضي الله عنهما","\uFD45":"رضي الله عنهن","\uFD46":"صلى الله عليه وآله","\uFD47":"عليه السلام","\uFD48":"عليهم السلام","\uFD49":"عليهما السلام","\uFD4A":"عليه الصلاة والسلام","\uFD4B":"قدس سره","\uFD4C":"صلى الله عليه وآله وسلم","\uFD4D":"عليها السلام","\uFD4E":"تبارك وتعالى","\uFD4F":"رحمهم الله","\uFDFE":"سبحانه وتعالى","\uFDFF":"عز وجل"};
  return String(text == null ? '' : text)
    .replace(/[ \t]*[-–—][ \t]*([\uFD40-\uFD4F\uFDFA\uFDFB\uFDFE\uFDFF])[ \t]*[-–—][ \t]*/g, ' $1 ')
    .replace(/([\uFD40-\uFD4F\uFDFA\uFDFB\uFDFE\uFDFF]) ([:،؛.,])/g, '$1$2')
    .replace(/[\uFD40-\uFD4F\uFDFE\uFDFF]/g, function (c) { return words[c]; });
}
onmessage = function (e) {
  var r;
  try {
    var j = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(e.data));
    if (!j || !Array.isArray(j.hadiths) || !j.hadiths.length || !Array.isArray(j.books) || !Array.isArray(j.chapters) || !Array.isArray(j.grades)) {
      throw new Error('Invalid Hadith corpus');
    }
    var o = {};
    j.hadiths.forEach(function (h) {
      var t = h[1], v = readableText(t);
      if (v !== t) { o[h[0]] = t; h[1] = v; } else delete o[h[0]];
    });
    j.__rd = o;
    r = { j: j };
  } catch (x) {
    r = { e: String(x && x.message || x) };
  }
  postMessage(r);
};
