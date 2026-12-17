// Fungsi bersama untuk semua halaman
const rp = n => 'Rp ' + n.toLocaleString('id-ID');
const badgeClass = s => (s === 'Lunas' || s === 'Berhasil') ? 'b-green' : s === 'Menunggu' ? 'b-amber' : 'b-red';
const badge = s => `<span class="badge ${badgeClass(s)}">${s}</span>`;
const $ = id => document.getElementById(id);
const escHtml = v => String(v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

const FOTO = (() => { try { return localStorage.getItem('kp_foto'); } catch (e) { return null; } })();

// Ikon SVG (gaya garis)
const ICONS = {
  home: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8',
  check: 'M22 11.08V12a10 10 0 1 1-5.93-9.14 M22 4L12 14.01l-3-3',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  bell: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 0 1-3.46 0',
  wallet: 'M21 12V7H5a2 2 0 0 1 0-4h14v4 M3 5v14a2 2 0 0 0 2 2h16v-5 M18 12a2 2 0 0 0 0 4h4v-4z',
  history: 'M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5 M12 7v5l4 2',
  mega: 'M3 11l18-5v12L3 14v-3z M11.6 16.8a3 3 0 1 1-5.8-1.6',
  cal: 'M3 4h18v18H3z M16 2v4 M8 2v4 M3 10h18',
  arrow: 'M5 12h14 M12 5l7 7-7 7',
  left: 'M19 12H5 M12 19l-7-7 7-7',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 16v-4 M12 8h.01',
  chev: 'M9 18l6-6-6-6',
  tick: 'M20 6L9 17l-5-5',
  x: 'M18 6L6 18 M6 6l12 12',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  trash: 'M3 6h18 M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2 M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6 M10 11v6 M14 11v6',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-4.3-4.3',
  lock: 'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',
  qr: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h-3z M20 14v7 M14 20h3',
  bank: 'M3 21h18 M3 10h18 M5 6l7-3 7 3 M4 10v11 M20 10v11 M8 14v3 M12 14v3 M16 14v3'
};
const ic = name => `<svg class="ic" viewBox="0 0 24 24"><path d="${ICONS[name]}"/></svg>`;

function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('on');
  setTimeout(() => t.classList.remove('on'), 2200);
}

// Navbar dibuat dari JS supaya tidak diulang di tiap halaman
function renderLayout(active) {
  const nav = [
    ['index.html', 'home', 'Dashboard', 'dashboard'],
    ['tagihan.html', 'file', 'Tagihan', 'tagihan'],
    ['riwayat.html', 'check', 'Riwayat', 'riwayat'],
    ['profil.html', 'user', 'Profil', 'profil']
  ];
  $('nav').innerHTML = `
    <a class="brand" href="index.html"><img src="images/logo.png" alt="" class="logo-img">KomitePay</a>
    <nav class="pill">
      ${nav.map(([href, icon, label, key]) =>
        `<a href="${href}" class="${key === active ? 'active' : ''}" ${href === '#' ? 'data-soon="1"' : ''}>${ic(icon)}<span>${label}</span></a>`).join('')}
    </nav>
    <div class="right">
      <button class="bellbtn" id="bell" title="Notifikasi">${ic('bell')}</button>
      <div class="userchip" id="userchip"><div class="avatar" ${FOTO ? `style="background:url(${FOTO}) center/cover"` : ''}>${FOTO ? '' : SISWA.panggilan[0]}</div>${SISWA.panggilan} ▾</div>
    </div>`;
  document.querySelectorAll('[data-soon]').forEach(a => a.onclick = e => { e.preventDefault(); toast('Halaman ini belum dibuat'); });
  $('bell').onclick = () => toast('Tidak ada notifikasi baru');
  $('userchip').onclick = () => location.href = 'login.html';
}
