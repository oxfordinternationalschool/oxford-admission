/**
 * Oxford International School — Beydjik arizalari (backend)
 * Sheet "Arizalar": Vaqt | Ism va familiya | Lavozim | Beydjik turi | Telefon | Tasdiqlandi | Manba
 * Saytdagi jonli ro'yxatda faqat "Tasdiqlandi" katagi belgilangan xodimlar ko'rinadi.
 * Telefon raqamlari saytga hech qachon chiqmaydi.
 */
var SHEET = 'Arizalar';
var HEAD = ['Vaqt', 'Ism va familiya', 'Lavozim', 'Beydjik turi', 'Telefon', 'Tasdiqlandi', 'Manba'];

var SEED = [
  ["Abduvaxabova Navshoda", "Mentor", "Staff"],
  ["Sherzod Bozorov", "Inspector", "Staff"],
  ["Rahmatullayev Jaloliddin", "Math Teacher", "Teacher"],
  ["Yulduz Pirmatova", "Librarian", "Staff"],
  ["Fayzullayeva Sevinch Raximovna", "Mentor", "Staff"],
  ["Zinep Islyamova", "Math Teacher", "Teacher"],
  ["Gadayeva Aziza", "Assistant Teacher", "Teacher"],
  ["Dilnora Hasanova", "Taekwondo Coach", "Teacher"],
  ["Amirov Dilshod", "English Teacher", "Teacher"],
  ["Isroilova Zebiniso", "PE Teacher", "Teacher"],
  ["Buriboyev Ilhom", "Acting Teacher", "Teacher"],
  ["Pokiza Bayanova", "English Teacher", "Teacher"],
  ["Zarshedjon Negmatov", "Robotics Teacher", "Teacher"],
  ["Muborakhon Nursaidovna", "Mental Arithmetic Teacher", "Teacher"],
  ["Isakova Yorkinoy", "Physics Teacher", "Teacher"],
  ["Manuchehr Vahidov", "Chess Teacher", "Teacher"],
  ["Aziza Ixtiyorova", "Math Teacher", "Teacher"],
  ["Ibodullayev Rashid", "Physics Teacher", "Teacher"],
  ["Maratbek Xudoykulov", "SMM", "Staff"],
  ["Farangiz Bobokulova", "English Teacher", "Teacher"],
  ["Saodat Qamarovna", "Mentor", "Staff"],
  ["Sitora Nabieva", "English Teacher", "Teacher"],
  ["Dildora Akramovna", "Doctor", "Staff"],
  ["Gulnoza Djuraeva", "Admin", "Staff"],
  ["Saydaliyev Baxtiyor", "Pre-Military Teacher", "Teacher"],
  ["Usmonova To'lg'anoy Tuychiyevna", "Uzbek Language & Literature Teacher", "Teacher"],
  ["Evgeniy Yugay", "IT Teacher", "Teacher"],
  ["Ozodbek Jumayev", "Assistant Manager", "Staff"]
];

function sh_() {
  var ss = SpreadsheetApp.getActive();
  return ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
}

/** Bir marta ishga tushiring: sarlavha + hozirgi 28 kishi (tasdiqlangan). */
function setup() {
  var s = sh_();
  if (s.getLastRow() > 1) throw new Error('Arizalar varag\'i bo\'sh emas, setup qayta ishlatilmaydi.');
  s.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold')
    .setBackground('#1b2141').setFontColor('#ffffff');
  s.setFrozenRows(1);
  var rows = SEED.map(function (r) { return ['', r[0], r[1], r[2], '', true, "Ro'yxat (e'lon)"]; });
  s.getRange(2, 1, rows.length, HEAD.length).setValues(rows);
  s.getRange(2, 6, rows.length, 1).insertCheckboxes();
  s.getRange(2, 6, rows.length, 1).setValue(true);
  s.getRange('E:E').setNumberFormat('@');
  s.setColumnWidths(1, 1, 140); s.setColumnWidths(2, 1, 260); s.setColumnWidths(3, 1, 260);
  s.setColumnWidths(4, 2, 130);
}

function doGet(e) {
  var v = sh_().getDataRange().getValues().slice(1);
  var list = [], kutish = 0;
  v.forEach(function (r) {
    if (!r[1]) return;
    if (r[5] === true) list.push({ ism: String(r[1]), lavozim: String(r[2]), tur: String(r[3]) });
    else kutish++;
  });
  return out_({ ok: true, list: list, kutish: kutish, vaqt: new Date().toISOString() });
}

function doPost(e) {
  var d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { d = (e && e.parameter) || {}; }
  if (d.website) return out_({ ok: true }); // bot tuzog'i
  var ism = clean_(d.ism, 80), lav = clean_(d.lavozim, 80);
  var tur = d.tur === 'Teacher' ? 'Teacher' : (d.tur === 'Staff' ? 'Staff' : '');
  var tel = String(d.telefon || '').replace(/[^\d+()\-\s]/g, '').trim().slice(0, 25);
  if (!ism || !lav || !tur || tel.replace(/\D/g, '').length < 9) return out_({ ok: false, error: 'maydon' });
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var s = sh_();
    s.appendRow([new Date(), ism, lav, tur, "'" + tel, false, 'Sayt']);
    s.getRange(s.getLastRow(), 6).insertCheckboxes();
  } finally { lock.releaseLock(); }
  return out_({ ok: true });
}

function clean_(x, n) {
  return String(x || '').replace(/\s+/g, ' ').trim().replace(/^[=+\-@]+/, '').slice(0, n);
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
