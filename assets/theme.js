/* หน้าตาห้องสมุด: สีตู้ ขนาดหนังสือ และจำนวนเล่มต่อตู้ในหน้า "ทั้งหมด"
   ตั้งค่าได้ในหน้าแอดมิน เก็บใน books.json ที่ library.theme และสีรายตู้ที่ shelves[].color
   ทุกชุดสี: ตัวอักษรขาวบนกรอบ และตัวอักษรสีกรอบบนแผ่นหลัง ผ่านเกณฑ์ความคมชัด AA */
(function () {
  var palettes = {
    green:    { name: 'เขียวสถาบัน',  frame: '#003b17', back: '#e8f3ee', board: '#005f25', lip: '#00451b', edge: '#cfdcd6' },
    teal:     { name: 'เขียวหัวเป็ด', frame: '#034138', back: '#e6f1ef', board: '#00695c', lip: '#024a41', edge: '#c9dcd8' },
    forest:   { name: 'เขียวป่า',     frame: '#1a543b', back: '#edf3ef', board: '#2c6e49', lip: '#1f5537', edge: '#d0ddd5' },
    graphite: { name: 'เทาเข้ม',      frame: '#2f2f2f', back: '#f1f1f1', board: '#5a5a5a', lip: '#3d3d3d', edge: '#d6d6d6' },
    teak:     { name: 'ไม้สัก',       frame: '#4a2e1a', back: '#f4ede4', board: '#8a5a33', lip: '#653f22', edge: '#e0d4c4', outside: true }
  };
  // ความกว้าง/สูงของปก (px) บนจอคอมพิวเตอร์ และบนมือถือ
  var sizes = {
    s: { name: 'เล็ก', bw: 100, ch: 138, mbw: 78,  mch: 108 },
    m: { name: 'กลาง', bw: 120, ch: 166, mbw: 92,  mch: 127 },
    l: { name: 'ใหญ่', bw: 144, ch: 199, mbw: 108, mch: 149 }
  };
  var defaults = { color: 'green', size: 'm', preview: 12 };

  function get(lib) {
    var t = (lib && lib.theme) || {};
    var preview = parseInt(t.preview, 10);
    return {
      color: palettes[t.color] ? t.color : defaults.color,
      size: sizes[t.size] ? t.size : defaults.size,
      preview: preview >= 3 && preview <= 60 ? preview : defaults.preview
    };
  }
  function palette(key) { return palettes[key] || palettes[defaults.color]; }
  // ใส่สีตู้ลงในองค์ประกอบ (ตัวแปร CSS ถ่ายทอดถึงทุกอย่างข้างใน)
  function applyColor(el, key) {
    var p = palette(key);
    el.style.setProperty('--frame', p.frame);
    el.style.setProperty('--back', p.back);
    el.style.setProperty('--board', p.board);
    el.style.setProperty('--lip', p.lip);
    el.style.setProperty('--edge', p.edge);
  }
  function applySize(el, key) {
    var z = sizes[key] || sizes[defaults.size];
    el.style.setProperty('--bw-d', z.bw + 'px');
    el.style.setProperty('--ch-d', z.ch + 'px');
    el.style.setProperty('--bw-m', z.mbw + 'px');
    el.style.setProperty('--ch-m', z.mch + 'px');
  }
  // สีของตู้หนึ่งตู้: สีที่ตั้งไว้ให้ตู้นั้น หรือสีหลักของห้องสมุด
  function shelfColor(lib, shelf) {
    return shelf && palettes[shelf.color] ? shelf.color : get(lib).color;
  }

  window.KpiTheme = { palettes: palettes, sizes: sizes, defaults: defaults, get: get, palette: palette,
    applyColor: applyColor, applySize: applySize, shelfColor: shelfColor };
})();
