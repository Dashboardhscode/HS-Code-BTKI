// Editable dashboard functions. Source data is loaded from data.json.
const FTA_NAMES = {"AHKFTA":"ASEAN-Hong Kong Free Trade Agreement","AKFTA":"ASEAN-Korea Free Trade Agreement","IACEPA":"Indonesia-Australia Comprehensive Economic Partnership Agreement","AANZFTA":"ASEAN-Australia-New Zealand Free Trade Agreement","ACFTA":"ASEAN-China Free Trade Area","AIFTA":"ASEAN-India Free Trade Agreement","AJCEP":"ASEAN-Japan Comprehensive Economic Partnership","ATIGA":"ASEAN Trade in Goods Agreement","ICACEPA":"Indonesia-Canada Free Trade Agreement","ICCEPA":"Indonesia-Chile Comprehensive Economic Partnership Agreement","IECEPA":"Indonesia-European Free Trade Association Comprehensive Economic Partnership","IJEPA":"Indonesia-Japan Economic Partnership Agreement","IKCEPA":"Indonesia-Korea Comprehensive Economic Partnership Agreement","IUAE-CEPA":"Indonesia-United Arab Emirates Comprehensive Economic Partnership Agreement","RCEP-ASEAN":"Regional Comprehensive Economic Partnership Agreement - ASEAN","RCEP-Australia":"Regional Comprehensive Economic Partnership Agreement - Australia","RCEP-China":"Regional Comprehensive Economic Partnership Agreement - China"};
let DB = {}, codes = [], chosen = '', modalRows = [], modalHeads = [], isCodeList = false, page = 0;
const $ = id => document.getElementById(id);
const format = n => Number(n).toLocaleString('id-ID');
const percent = v => typeof v === 'number' ? (v * 100).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '%' : (v ?? '—');
const safe = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EMBEDDED_XLSX_BASE64 = null;
const EMBEDDED_GALLERY = null;
function lartasStatus(items) { const kinds = new Set(items.map(x => String(x[0]).toLowerCase())); const a = []; if (kinds.has('border')) a.push('Border'); if (kinds.has('postborder')) a.push('Postborder'); return a.join(' + ') || 'Tidak ada'; }
function gauge(value) { const angle = -90 + Math.max(0, Math.min(100, value)) * 1.8; return `<svg class="gauge" viewBox="0 0 240 145"><path d="M25 120 A95 95 0 0 1 215 120" fill="none" stroke="#e4ece7" stroke-width="17"/><path d="M25 120 A95 95 0 0 1 64 47" fill="none" stroke="#48bb55" stroke-width="17"/><path d="M64 47 A95 95 0 0 1 176 47" fill="none" stroke="#e4dc00" stroke-width="17"/><path d="M176 47 A95 95 0 0 1 215 120" fill="none" stroke="#e75b5b" stroke-width="17"/><g class="needle" style="transform:rotate(${angle}deg)"><line x1="120" y1="120" x2="120" y2="42" stroke="#6b7470" stroke-width="5" stroke-linecap="round"/><circle cx="120" cy="120" r="7" fill="#6b7470"/></g><text x="18" y="142" font-size="11">0</text><text x="207" y="142" font-size="11">100</text></svg>`; }
function renderCards() { const groups = [1.5, .9, .5].map(v => codes.filter(h => DB[h][0] === v).length), total = codes.length; const cards = [['TOTAL HS CODE', total, 100, 'all'], ['BM 150%', groups[0], groups[0] / total * 100, '150'], ['BM 90%', groups[1], groups[1] / total * 100, '90'], ['BM 50%', groups[2], groups[2] / total * 100, '50']]; $('metrics').innerHTML = cards.map(([title, count, rate, key]) => `<article class="card"><h3>${title}</h3><p>${key === 'all' ? 'Seluruh klasifikasi' : key === '150' ? 'Tarif BM Tertinggi 1' : key === '90' ? 'Tarif BM Tertinggi 2' : 'Tarif BM Tertinggi 3'}</p>${gauge(rate)}<strong>${format(count)}</strong><small>${rate.toLocaleString('id-ID', { maximumFractionDigits: 2 })}% ${key === 'all' ? '' : 'dari ' + format(total) + ' HS Code'}</small><button data-group="${key}">More Detail ↗</button></article>`).join(''); document.querySelectorAll('[data-group]').forEach(b => b.onclick = () => showGroup(b.dataset.group)); }
function resetHSDisplay() { chosen = ''; $('detail').innerHTML = ''; $('fta').innerHTML = ''; $('showLartas').style.display = 'none'; }
function selectCode(h) { if (!DB[h]) { alert('HS Code tidak ditemukan.'); return; } chosen = h;$('showLartas').style.display = '';$('hs').value = h; const row = DB[h], lar = row[4]; const border = lar.filter(x => x[0].toLowerCase() === 'border').length, post = lar.filter(x => x[0].toLowerCase() === 'postborder').length; const labels = ['BM', 'PPN', 'PPH', 'TOTAL LARTAS', 'BORDER', 'POSTBORDER'], values = [percent(row[0]), percent(row[1]), percent(row[2]), format(lar.length), border, post]; $('detail').innerHTML = labels.map((v, i) => `<div class="stat"><small>${v}</small><strong>${safe(values[i])}</strong></div>`).join(''); $('fta').innerHTML = row[3].length ? row[3].map((v, i) => `<div class="ftaitem"><div><small>FTA ${i + 1}</small><div><b>${safe(v[0])}</b><small class="fta-fullname">${FTA_NAMES[v[0]] ? '(' + safe(FTA_NAMES[v[0]]) + ')' : ''}</small></div><small>${safe(v[2])}</small></div><strong>${v[1].toLocaleString('id-ID', { maximumFractionDigits: 2 })}%</strong></div>`).join('') : '<p class="muted">Tidak ada tarif FTA numerik.</p>'; }
function showGroup(key) { const hs = codes.filter(h => key === 'all' || DB[h][0] === Number(key) / 100); showModal('Daftar HS Code · ' + (key === 'all' ? 'Semua' : 'BM ' + key + '%'), ['HS Code', 'BM', 'PPN', 'PPH', 'Satuan Wajib', 'Lartas', 'Border / Postborder'], hs.map(h => [h, percent(DB[h][0]), percent(DB[h][1]), percent(DB[h][2]), DB[h][5] ?? '-', DB[h][4].length, lartasStatus(DB[h][4])]), true); }
function showLartas(h) { showModal('Ketentuan Lartas · HS ' + h, ['Jenis', 'Nama Izin', 'Kode', 'Komoditi', 'Regulasi', 'Deskripsi'], DB[h][4], false); }
function showModal(title, heads, rows, codeList) { $('modalTitle').textContent = title; modalRows = rows; modalHeads = heads; isCodeList = codeList; page = 0; $('filter').value = ''; $('backdrop').classList.add('open'); renderTable(); }
function renderTable() { const query = $('filter').value.toLowerCase(), rows = modalRows.filter(r => r.some(v => String(v).toLowerCase().includes(query))), pages = Math.max(1, Math.ceil(rows.length / 50)); page = Math.max(0, Math.min(page, pages - 1)); $('thead').innerHTML = '<tr>' + modalHeads.map(h => `<th>${safe(h)}</th>`).join('') + '</tr>'; $('tbody').innerHTML = rows.slice(page * 50, page * 50 + 50).map(r => '<tr>' + r.map((v, i) => `<td ${isCodeList && i === 0 ? 'class="click" data-hs="' + safe(v) + '"' : ''}>${safe(v)}</td>`).join('') + '</tr>').join(''); $('pages').textContent = `${page + 1} / ${pages} · ${format(rows.length)} baris`; $('prev').disabled = page === 0; $('next').disabled = page >= pages - 1; document.querySelectorAll('[data-hs]').forEach(el => el.onclick = () => { selectCode(el.dataset.hs); $('backdrop').classList.remove('open'); $('explorer').scrollIntoView({ behavior: 'smooth' }); }); }
function renderCharts() { const stat = new Map(); codes.forEach(h => { const bm = DB[h][0]; if (typeof bm === 'number') stat.set(bm, (stat.get(bm) || 0) + 1); }); $('bars').innerHTML = [...stat.entries()].sort((a, b) => parseFloat(String(a[0]).replace(",", ".")) - parseFloat(String(b[0]).replace(",", "."))).map(([v, n]) => `<div class="bar"><span>BM ${percent(v)}</span><div class="track"><i style="width:${n / codes.length * 100}%"></i></div><b>${format(n)}</b></div>`).join(''); const top = codes.filter(h => DB[h][4].length).sort((a, b) => DB[b][4].length - DB[a][4].length).slice(0, 10); $('top').innerHTML = top.map(h => `<div class="toprow" data-top="${h}" title="Klik untuk melihat nama izin"><b>${h}</b><span>${DB[h][4].length} Lartas ↗</span></div>`).join(''); document.querySelectorAll('[data-top]').forEach(el => el.onclick = () => showLartas(el.dataset.top)); }
function downloadBlob(blob, name) { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000); }
async function downloadExcel() { const status = $('downloadStatus'); status.textContent = 'Menyiapkan Excel...'; try { let blob; if (EMBEDDED_XLSX_BASE64) { const chunks = [], step = 32768; for (let i = 0; i < EMBEDDED_XLSX_BASE64.length; i += step) { const raw = atob(EMBEDDED_XLSX_BASE64.slice(i, i + step)), bytes = new Uint8Array(raw.length); for (let j = 0; j < raw.length; j++)bytes[j] = raw.charCodeAt(j); chunks.push(bytes); } blob = new Blob(chunks, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); } else { const r = await fetch('HS%20Code.xlsx'); if (!r.ok) throw Error('File Excel tidak ditemukan'); blob = await r.blob(); } downloadBlob(blob, 'HS Code.xlsx'); status.textContent = 'Download dimulai.'; } catch (e) { status.textContent = 'Gagal: ' + e.message; } }
function addImage(src, caption) { const grid = $('galleryItems'); grid.querySelector('.gallery-empty')?.remove(); const card = document.createElement('div'), img = document.createElement('img'), p = document.createElement('p'); card.className = 'gallery-tile'; img.src = src; img.alt = caption; img.loading = 'lazy'; p.textContent = caption; card.append(img, p); grid.appendChild(card); }
async function initGallery() { let images = []; if (Array.isArray(EMBEDDED_GALLERY)) images = EMBEDDED_GALLERY; else { try { const r = await fetch('gallery.json'); if (r.ok) images = await r.json(); } catch (e) { } } for (const im of images) addImage(im.src, im.caption); if (!images.length) $('galleryItems').innerHTML = '<div class="gallery-empty">Belum ada gambar. Tambahkan melalui folder images atau tombol di bawah.</div>'; }
async function start() { try { const r = await fetch('data.json', { cache: 'no-store' }); if (!r.ok) throw Error('data.json tidak tersedia'); DB = await r.json(); codes = Object.keys(DB).sort(); renderCards(); renderCharts(); selectCode(DB['01022100'] ? '01022100' : codes[0]); } catch (e) { $('metrics').textContent = 'Gagal memuat data. Jalankan run.bat. ' + e.message; } }
$('find').onclick = () => selectCode($('hs').value.trim()); $('hs').onkeydown = e => { if (e.key === 'Enter') selectCode(e.target.value.trim()); }; $('showLartas').onclick = () => showLartas(chosen); $('close').onclick = () => $('backdrop').classList.remove('open'); $('backdrop').onclick = e => { if (e.target === $('backdrop')) $('backdrop').classList.remove('open'); }; $('filter').oninput = () => { page = 0; renderTable(); }; $('prev').onclick = () => { page--; renderTable(); }; $('next').onclick = () => { page++; renderTable(); }; $('downloadExcel').onclick = downloadExcel; $('galleryUpload').onchange = e => { for (const file of e.target.files) { if (/^image\/(png|jpeg|webp|gif)$/.test(file.type)) addImage(URL.createObjectURL(file), file.name); } }; document.onkeydown = e => { if (e.key === 'Escape') $('backdrop').classList.remove('open'); }; initGallery(); start();

// V4: reliable popup navigation (delegated click events).
function openExtraMenu(which) {
  const overlay = $('extraMenuOverlay');
  if (!overlay) return;
  $('database').hidden = which !== 'database';
  $('gallery').hidden = which !== 'gallery';
  $('extraMenuTitle').textContent = which === 'database' ? 'Download Database Excel' : 'Jika Bermanfaat? Dukung Developer ❤️☕';
  overlay.hidden = false;
  overlay.classList.add('visible');
  document.body.classList.add('popup-active');
  $('closeExtraMenu').focus();
}
function closeExtraMenuPopup() {
  const overlay = $('extraMenuOverlay');
  if (!overlay) return;
  overlay.hidden = true;
  overlay.classList.remove('visible');
  document.body.classList.remove('popup-active');
}
document.addEventListener('click', event => {
  const menu = event.target.closest('#openDatabase, #openGallery');
  if (menu) {
    event.preventDefault();
    openExtraMenu(menu.id === 'openDatabase' ? 'database' : 'gallery');
    return;
  }
  if (event.target.closest('#closeExtraMenu') || event.target.id === 'extraMenuOverlay') {
    event.preventDefault(); closeExtraMenuPopup();
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeExtraMenuPopup();
});
closeExtraMenuPopup();

// V4: Cari HS button states: empty/invalid = disabled; new valid input = pulse;
// after search = normal. Keep 8-digit HS codes as strings (leading zeros).
let lastSearchedHS = '';
function updateSearchButton() {
  const input = $('hs'), button = $('find');
  const code = input.value.trim();
  const ready = /^\d{8}$/.test(code);
  button.disabled = !ready;
  button.classList.toggle('search-pulse', ready && code !== lastSearchedHS);
  button.classList.toggle('search-done', ready && code === lastSearchedHS);
  button.title = ready ? 'Cari HS Code ' + code : 'Masukkan 8 digit HS Code';
}
const originalSelectCode = selectCode;
selectCode = function (h) {
  const found = Boolean(DB[h]);
  const result = originalSelectCode(h);
  if (found) lastSearchedHS = h;
  updateSearchButton();
  return result;
};
$('hs').addEventListener('input', () => {
  $('hs').value = $('hs').value.replace(/\D/g, '').slice(0, 8);
  updateSearchButton();
});
$('hs').addEventListener('change', updateSearchButton);
updateSearchButton();
$('hs').addEventListener('input', function () { if (this.value.trim() === '') resetHSDisplay(); });