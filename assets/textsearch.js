/* ค้นหาข้อความในหนังสือ: ใช้ร่วมกันในหน้าอ่าน หน้าห้องสมุด และหน้าแอดมิน
   PDF ภาษาไทยมักเก็บข้อความแบบแตกชิ้นหรือแทรกช่องว่างกลางคำ จึงเทียบแบบไม่สนช่องว่าง */
(function () {
  // ตัวอักษรไทยแบบ Private Use Area ที่ฟอนต์ไทยรุ่นเก่า (เช่น TH Sarabun จาก Word) ใช้วางวรรณยุกต์
  var THAI_PUA = { 0xF700:'ฐ',0xF701:'ั',0xF702:'ี',0xF703:'ึ',0xF704:'ื',0xF705:'่',0xF706:'้',0xF707:'๊',0xF708:'๋',0xF709:'์',
    0xF70A:'่',0xF70B:'้',0xF70C:'๊',0xF70D:'๋',0xF70E:'์',0xF70F:'ญ',0xF710:'ั',0xF711:'ํ',0xF712:'็',0xF713:'่',0xF714:'้',
    0xF715:'๊',0xF716:'๋',0xF717:'์',0xF718:'ุ',0xF719:'ู',0xF71A:'ฺ' };
  function fixChar(ch) { return THAI_PUA[ch.codePointAt(0)] || ch; }

  // แปลงข้อความเป็นรูปแบบสำหรับเทียบ: ตัดช่องว่าง ตัวพิมพ์เล็ก รวม ํ+า เป็น ำ
  // คืน norm (ข้อความที่เทียบ) และ map (ตำแหน่งใน norm → ตำแหน่งในข้อความเดิม)
  function normalize(raw) {
    var norm = '', map = [], chars = Array.from(raw), pos = 0;
    for (var i = 0; i < chars.length; i++) {
      var here = pos; pos += chars[i].length;
      var ch = fixChar(chars[i]).normalize('NFC');
      if (/\s/.test(ch) || ch === '​') continue;
      if (ch === 'ํ') {
        var j = i + 1; while (j < chars.length && /\s/.test(chars[j])) j++;
        if (fixChar(chars[j] || '') === 'า') { ch = 'ำ'; for (var k = i + 1; k <= j; k++) pos += chars[k].length; i = j; }
      }
      ch = ch.toLowerCase();
      for (var m = 0; m < ch.length; m++) { norm += ch[m]; map.push(here); }
    }
    return { norm: norm, map: map };
  }

  // ตำแหน่งที่พบทั้งหมด (ใน norm)
  function findAll(norm, qn, limit) {
    var out = [], from = 0, at;
    limit = limit || Infinity;
    while (out.length < limit && (at = norm.indexOf(qn, from)) !== -1) { out.push(at); from = at + qn.length; }
    return out;
  }

  // จัดข้อความตัวอย่างให้อ่านง่าย: ลบช่องว่างที่อยู่ติดสระ วรรณยุกต์ หรือหลังสระหน้า (เช่น "เลื อกตั้ ง")
  // ส่วนช่องว่างจริงระหว่างวลียังคงไว้
  var TH = /[฀-๿]/, TH_MARK = /[ัิ-ฺ็-๎]/,
      TH_NONINIT = /[ะ-ฺๅ็-๎]/, TH_LEAD = /[เ-ไ]/, SENT = /[\u0001\u0002]/;
  function tidy(t) {
    var chars = Array.from(Array.from(t).map(fixChar).join('').replace(/ํ\s*า/g, 'ำ'));
    var out = '';
    for (var i = 0; i < chars.length; i++) {
      if (!/\s/.test(chars[i])) { out += chars[i]; continue; }
      var j = i; while (j < chars.length && /\s/.test(chars[j])) j++;
      var prev = '', next = '';
      for (var a = out.length - 1; a >= 0; a--) if (!SENT.test(out[a])) { prev = out[a]; break; }
      for (var b = j; b < chars.length; b++) if (!SENT.test(chars[b])) { next = chars[b]; break; }
      var artifact = TH.test(prev) && TH.test(next) && (TH_MARK.test(prev) || TH_LEAD.test(prev) || TH_NONINIT.test(next));
      if (!artifact && out && j < chars.length) out += ' ';
      i = j - 1;
    }
    return out;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  // ข้อความตัวอย่างรอบคำที่พบ (HTML ที่ escape แล้ว คำที่พบอยู่ใน <mark>)
  // raw = ข้อความเดิม, rs/re = ช่วงของคำที่พบในข้อความเดิม
  function snippet(raw, rs, re, before, after) {
    var a = Math.max(0, rs - (before || 40)), b = Math.min(raw.length, re + (after || 60));
    while (a > 0 && TH_NONINIT.test(fixChar(raw[a]))) a--;   // ไม่เริ่มด้วยสระหรือวรรณยุกต์ลอย ๆ
    var w = tidy(raw.slice(a, rs) + '\u0001' + raw.slice(rs, re) + '\u0002' + raw.slice(re, b));
    return (a > 0 ? '…' : '') + esc(w).replace('\u0001', '<mark>').replace('\u0002', '</mark>') + (b < raw.length ? '…' : '');
  }
  // snippet จากผลของ normalize: s/e = ช่วงใน norm
  function snippetAt(raw, map, s, e) { return snippet(raw, map[s], map[e - 1] + 1); }

  // ข้อความแต่ละหน้าสำหรับเก็บเป็นดัชนี (แก้อักษรไทยพิเศษ และรวมช่องว่างซ้ำ)
  async function extractPages(pdf, onProgress) {
    var pages = [];
    for (var n = 1; n <= pdf.numPages; n++) {
      var raw = '';
      try {
        var tc = await (await pdf.getPage(n)).getTextContent();
        tc.items.forEach(function (it) { if (typeof it.str === 'string') { raw += it.str; if (it.hasEOL) raw += '\n'; } });
      } catch (e) { /* หน้าที่อ่านไม่ได้ เก็บเป็นหน้าว่าง */ }
      pages.push(Array.from(raw).map(fixChar).join('').replace(/\s+/g, ' ').trim());
      if (onProgress && (n % 5 === 0 || n === pdf.numPages)) onProgress(n, pdf.numPages);
    }
    return pages;
  }

  window.KpiText = { fixChar: fixChar, normalize: normalize, findAll: findAll, tidy: tidy,
    snippet: snippet, snippetAt: snippetAt, extractPages: extractPages, TH_NONINIT: TH_NONINIT };
})();
