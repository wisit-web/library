/* หน้าประจำเล่ม (b/<id>/): ใช้สีตู้และข้อมูลส่วนท้ายล่าสุดจาก books.json
   เนื้อหาหลักของหน้า (ชื่อเรื่อง ผู้แต่ง ตัวอย่างเนื้อหา) อยู่ใน HTML แล้ว Google อ่านได้โดยไม่ต้องรันสคริปต์ */
(function () {
  var s = document.currentScript, root = s.getAttribute('data-root') || '../../', shelfId = s.getAttribute('data-shelf');
  fetch(root + 'books.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
    var lib = d.library || {}, shelf = (d.shelves || []).filter(function (x) { return x.id === shelfId; })[0];
    if (window.KpiTheme) KpiTheme.applyColor(document.documentElement, KpiTheme.shelfColor(lib, shelf));
    if (window.kpiFooter) kpiFooter(lib, root);
  }).catch(function () { /* แสดงตามที่สร้างไว้ */ });
})();
