/* ส่วนที่ใช้ร่วมกันทุกหน้า: ปุ่มปรับขนาดตัวอักษร A A A และส่วนท้ายเว็บไซต์ */
(function () {
  var KEY = 'kpiTextSize';
  function apply(size) {
    document.documentElement.dataset.size = size;
    document.querySelectorAll('.kpi-textsize button').forEach(function (b) {
      var on = b.dataset.size === size;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  var saved = 's';
  try { saved = localStorage.getItem(KEY) || 's'; } catch (e) {}
  document.documentElement.dataset.size = saved;
  document.addEventListener('DOMContentLoaded', function () {
    apply(saved);
    document.querySelectorAll('.kpi-textsize button').forEach(function (b) {
      b.addEventListener('click', function () {
        apply(b.dataset.size);
        try { localStorage.setItem(KEY, b.dataset.size); } catch (e) {}
      });
    });
  });
})();

window.kpiEsc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};

/* เติมส่วนท้ายจากข้อมูล library ใน books.json */
window.kpiFooter = function (lib, root) {
  root = root || './';   // หน้าในโฟลเดอร์ย่อย (เช่นหน้าประจำเล่ม b/<id>/) ส่ง '../../'
  var el = document.getElementById('footer');
  if (!el) return;
  var esc = window.kpiEsc;
  var org = lib.org || 'สถาบันพระปกเกล้า';
  var year = new Date().getFullYear() + 543;
  el.innerHTML =
    '<div class="kpi-footer-main"><div class="kpi-container">' +
      '<div><h4>' + esc(org) + '</h4>' +
        (lib.address ? '<p>' + esc(lib.address) + '</p>' : '') +
        (lib.phone ? '<p>โทร ' + esc(lib.phone) + '</p>' : '') +
        (lib.email ? '<p>อีเมล ' + esc(lib.email) + '</p>' : '') +
      '</div>' +
      '<div><h4>ลิงก์</h4><a href="' + esc(root) + '">' + esc(lib.name || 'ห้องสมุดออนไลน์') + '</a>' +
        (lib.website && /^https?:\/\//i.test(lib.website) ? '<a href="' + esc(lib.website) + '" target="_blank" rel="noopener">เว็บไซต์' + esc(org) + '</a>' : '') +
      '</div>' +
    '</div></div>' +
    '<div class="kpi-footer-bar"><div class="kpi-container">© ' + year + ' ' + esc(lib.orgEn || org) + '</div></div>';
};
