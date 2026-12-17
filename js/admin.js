const MENU=[['dashboard','home','Dashboard'],['siswa','users','Data Siswa'],['iuran','wallet','Data Iuran'],['tagihan','file','Tagihan'],['transaksi','wallet','Transaksi'],['verifikasi','check','Verifikasi Pembayaran'],['laporan','history','Laporan']];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const simpan=()=>{try{localStorage.setItem('kp_db',JSON.stringify(DB));return true}catch(e){toast('Gagal menyimpan data. Periksa penyimpanan browser.');return false}};
const tabel=(head,rows)=>`<div class="tbl"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${head.length}">Belum ada data.</td></tr>`}</tbody></table></div>`;
const tombol=(label,aksi,i,cls='')=>`<button type="button" class="btn sm ${cls}" data-aksi="${aksi}" data-i="${i}">${label}</button>`;
const menunggu=()=>DB.tagihan.filter(t=>t.status==='Menunggu');
const tabelVerif=()=>tabel(['Nama Siswa','NIS','Jenis','Periode','Nominal','Status','Aksi'],menunggu().map(t=>[esc(t.nama),esc(t.nis),esc(t.jenis),esc(t.periode),rp(t.nominal),badge(t.status),tombol('Terima','terima',t.id)+tombol('Tolak','tolak',t.id,'ghost')]));
const kartu=(icon,label,nilai)=>`<div class="sc"><div class="ci" style="background:#dce8ff;color:var(--blue)">${ic(icon)}</div><div><small>${label}</small><b>${nilai}</b></div></div>`;
const namaDari=r=>{const t=DB.tagihan.find(x=>Number(x.id)===Number(r.tagihanId));return t?t.nama:r.nis};
const STATUS=['Belum Bayar','Menunggu','Lunas','Berhasil','Ditolak'];
const fil=`<select id="fil"><option value="">Semua status</option>${STATUS.map(s=>`<option>${s}</option>`).join('')}</select>`;
const judul=t=>`<h1>${t}</h1>`;
const cari=ph=>`<input id="cari" type="search" placeholder="${ph}">`;

let FSISWA={kelas:'',jurusan:''};
const VIEW={
 siswa:()=>{const f=FSISWA,rows=DB.siswa.map((x,i)=>({x,i})).filter(({x})=>(!f.kelas||x.kelas===f.kelas)&&(!f.jurusan||x.jurusan===f.jurusan));
  return `<h1>Data Siswa</h1><p class="sub2">Kelola data dan lihat informasi siswa.</p><div class="tools-s"><label class="srch">${ic('search')}<input id="cari" type="search" placeholder="Cari nama atau NIS..."></label><button type="button" class="btn ghost" data-aksi="filter-siswa">Filter${f.kelas||f.jurusan?' •':''}</button><button type="button" class="btn" data-aksi="siswa" data-i="-1">+ Tambah Siswa</button></div>`+tabel(['NIS','Nama Lengkap','Kelas','Jurusan','Status','Aksi'],rows.map(({x,i})=>[`<b>${esc(x.nis)}</b>`,esc(x.nama),esc(x.kelas),esc(x.jurusan||'-'),'<span class="badge b-green">Aktif</span>',tombol('Detail','detail-siswa',i,'ghost')]));},
 iuran:()=>judul('Data Iuran')+`<div class="tools-a">${cari('Cari iuran...')}<button type="button" class="btn" data-aksi="iuran" data-i="-1">+ Tambah Iuran</button></div>`+tabel(['No','Nama Iuran','Nominal','Periode','Aksi'],DB.iuran.map((x,i)=>[i+1,esc(x.jenis),rp(x.nominal),esc(x.periode),tombol('Ubah','iuran',i)+tombol('Hapus','hapus',i,'ghost')])),
 tagihan:()=>judul('Tagihan')+`<div class="tools-a">${cari('Cari nama, iuran, atau status...')}${fil}<button type="button" class="btn" data-aksi="baru">+ Buat Tagihan</button></div>`+tabel(['No','Nama Siswa','NIS','Jenis','Periode','Nominal','Status','Aksi'],DB.tagihan.map((t,i)=>[i+1,esc(t.nama),esc(t.nis),esc(t.jenis),esc(t.periode),rp(t.nominal),badge(t.status),tombol('Edit','edit-tagihan',t.id)+tombol('Hapus','hapus-tagihan',t.id,'ghost')])),
 transaksi:()=>judul('Transaksi Pembayaran')+`<div class="tools-a">${cari('Cari kode, nama, atau jenis...')}${fil}</div>`+tabel(['Kode','Nama Siswa','Jenis','Periode','Tanggal','Nominal','Metode','Status','Aksi'],DB.riwayat.map((r,i)=>[esc(r.kode),esc(namaDari(r)),esc(r.jenis),esc(r.periode),r.tgl+' '+r.jam,rp(r.nominal),esc(r.metode),badge(r.status),tombol('Detail','detail-trx',i,'ghost')])),
 laporan:()=>{const ok=DB.riwayat.filter(r=>r.status==='Berhasil'),tot=ok.reduce((a,r)=>a+(Number(r.nominal)||0),0),per=[...new Set(DB.riwayat.map(r=>r.periode))];return judul('Laporan Pembayaran')+`<div class="tools-a"><select id="fil"><option value="">Semua periode</option>${per.map(p=>`<option>${esc(p)}</option>`).join('')}</select><button type="button" class="btn" onclick="window.print()">Cetak Laporan</button></div><div class="sgrid">${kartu('wallet','Total Pemasukan',rp(tot))+kartu('check','Transaksi Berhasil',ok.length)+kartu('history','Menunggu Verifikasi',menunggu().length)}</div>`+tabel(['Kode','Nama Siswa','Jenis','Periode','Tanggal','Nominal','Metode'],ok.map(r=>[esc(r.kode),esc(namaDari(r)),esc(r.jenis),esc(r.periode),r.tgl,rp(r.nominal),esc(r.metode)]))},
 verifikasi:()=>judul('Verifikasi Pembayaran')+`<div class="tools-a">${cari('Cari nama siswa...')}</div>`+tabelVerif()
};

function dashboard(){
 const lunas=DB.tagihan.filter(t=>t.status==='Lunas').reduce((a,t)=>a+(Number(t.nominal)||0),0);
 return `<div class="page"><header class="nav"><a class="brand" href="#dashboard"><img src="images/logo.png" alt="" class="logo-img">KomitePay</a><nav class="pill">${MENU.map(([k,i,l])=>`<a href="#${k}" class="${k==='dashboard'?'active':''}">${ic(i)}<span>${l}</span></a>`).join('')}</nav><div class="right"><a class="userchip" href="login.html" title="Keluar"><div class="avatar">A</div>Admin · Keluar</a></div></header><section class="hero"><div class="photo"></div><div class="txt"><span class="spark">✦</span><div class="hi">Selamat Datang di</div><div class="title">KomitePay</div><p>Kelola iuran, tagihan, dan verifikasi<br>pembayaran dengan mudah.</p><a class="btn white" href="#verifikasi">Verifikasi Pembayaran ${ic('arrow')}</a></div></section><section class="content"><div><div class="sec">Ringkasan</div><div class="sgrid">${kartu('file','Total Tagihan',DB.tagihan.length)+kartu('history','Menunggu',menunggu().length)+kartu('wallet','Pemasukan',rp(lunas))}</div><div class="sec">Menu Cepat</div><div class="quick">${MENU.slice(1).map(([k,i,l])=>`<a href="#${k}"><span class="qi">${ic(i)}</span>${l}</a>`).join('')}</div></div><div class="ann"><div class="top"><span class="mi">${ic('mega')}</span><h3>Pengumuman</h3></div><p>${PENGUMUMAN[0].teks}</p><small>${ic('cal')} ${PENGUMUMAN[0].tanggal}</small></div></section></div>`;
}
function render(){
 const h=location.hash.slice(1),hal=VIEW[h]?h:'dashboard';
 $('app').innerHTML=hal==='dashboard'?dashboard():`<div class="shell"><aside class="side"><div class="logo"><img src="images/logo.png" alt="">KomitePay</div><div class="portal">PORTAL ADMIN</div>${MENU.map(([k,i,l])=>`<a href="#${k}" class="${k===hal?'active':''}">${ic(i)}${l}</a>`).join('')}<a class="out" href="login.html">${ic('left')}Keluar</a></aside><main class="main"><div class="achip"><div class="avatar">N</div><div><b>Nadia</b><small>Admin Sekolah</small></div></div>${VIEW[hal]()}</main></div>`;
 const c=$('cari');
 const fl=$('fil'),saring=()=>document.querySelectorAll('.tbl tbody tr').forEach(r=>{const t=r.textContent.toLowerCase();r.hidden=!((!c||t.includes(c.value.toLowerCase()))&&(!fl||!fl.value||t.includes(fl.value.toLowerCase())))});
 if(c)c.addEventListener('input',saring);if(fl)fl.addEventListener('change',saring);
}
function form(isi,onSave){
 const m=$('modal');
 m.innerHTML=`<form>${isi}<button type="submit" class="btn">Simpan</button><button type="button" class="btn ghost" id="batal">Batal</button></form>`;
 const f=m.querySelector('form');
 m.querySelector('#batal').addEventListener('click',()=>m.close());
 f.addEventListener('submit',e=>{e.preventDefault();const hasil=onSave(Object.fromEntries(new FormData(f)));if(hasil===false)return;if(!simpan())return;m.close();render();toast('Data berhasil disimpan');});
 if(!m.open)m.showModal();
}
function bukaFormSiswa(index){
 const sedangEdit=index>=0;
 const x=sedangEdit?DB.siswa[index]:{nama:'',nis:'',kelas:'',jurusan:''};
 if(!x)return;
 form(`<h2>${sedangEdit?'Edit':'Tambah'} Data Siswa</h2><label>Nama Siswa</label><input name="nama" value="${esc(x.nama)}" placeholder="Nama lengkap siswa" required maxlength="100"><label>NIS</label><input name="nis" value="${esc(x.nis)}" placeholder="Nomor Induk Siswa" required maxlength="30"><label>Kelas</label><input name="kelas" value="${esc(x.kelas)}" placeholder="Contoh: XII RPL 2" required maxlength="30"><label>Jurusan</label><input name="jurusan" value="${esc(x.jurusan)}" placeholder="Contoh: Rekayasa Perangkat Lunak" maxlength="60">`,d=>{
  d.nama=d.nama.trim();d.nis=d.nis.trim();d.kelas=d.kelas.trim();d.jurusan=(d.jurusan||'').trim();
  if(!d.nama||!d.nis||!d.kelas){toast('Semua kolom wajib diisi');return false;}
  if(DB.siswa.some((s,k)=>String(s.nis).toLowerCase()===d.nis.toLowerCase()&&k!==index)){toast('NIS sudah terdaftar');return false;}
  if(sedangEdit)DB.siswa[index]={...DB.siswa[index],...d};
  else DB.siswa.push({id:Math.max(0,...DB.siswa.map(s=>Number(s.id)||0))+1,...d});
 });
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-aksi]');if(!el)return;
 const aksi=el.dataset.aksi,i=Number(el.dataset.i);
 const info=(h,rows)=>{const m=$('modal');m.innerHTML=`<div style="display:grid;gap:10px"><h2>${h}</h2>${rows.map(([k,v])=>`<div class="row"><span>${k}</span><b>${v}</b></div>`).join('')}<button type="button" class="btn" id="tutup">Tutup</button></div>`;m.querySelector('#tutup').onclick=()=>m.close();m.showModal();};
 if(aksi==='detail-siswa'){const x=DB.siswa[i];if(!x)return;const m=$('modal');m.innerHTML=`<div style="display:grid;gap:10px"><h2>Detail Siswa</h2>${[['NIS',x.nis],['Nama Lengkap',x.nama],['Kelas',x.kelas],['Jurusan',x.jurusan||'-'],['Status','Aktif'],['Jumlah tagihan',DB.tagihan.filter(t=>String(t.nis)===String(x.nis)).length]].map(([k,v])=>`<div class="row"><span>${k}</span><b>${esc(v)}</b></div>`).join('')}<div style="display:flex;gap:8px"><button type="button" class="btn" data-aksi="siswa" data-i="${i}">Ubah</button><button type="button" class="btn ghost" data-aksi="hapus-siswa" data-i="${i}">Hapus</button><button type="button" class="btn ghost" id="tutup">Tutup</button></div></div>`;m.querySelector('#tutup').onclick=()=>m.close();if(!m.open)m.showModal();return;}
 if(aksi==='filter-siswa'){const ks=[...new Set(DB.siswa.map(x=>x.kelas))],js=[...new Set(DB.siswa.map(x=>x.jurusan).filter(Boolean))],op=(a,v)=>a.map(k=>`<option ${k===v?'selected':''}>${esc(k)}</option>`).join('');const m=$('modal');m.innerHTML=`<form><h2>Filter Data Siswa</h2><label>Kelas</label><select name="kelas"><option value="">Semua</option>${op(ks,FSISWA.kelas)}</select><label>Jurusan</label><select name="jurusan"><option value="">Semua</option>${op(js,FSISWA.jurusan)}</select><button class="btn">Terapkan</button><button type="button" class="btn ghost" id="reset">Reset</button></form>`;const f=m.querySelector('form');f.onsubmit=ev=>{ev.preventDefault();FSISWA={kelas:f.kelas.value,jurusan:f.jurusan.value};m.close();render();};m.querySelector('#reset').onclick=()=>{FSISWA={kelas:'',jurusan:''};m.close();render();};m.showModal();return;}
 if(aksi==='detail-trx'){const r=DB.riwayat[i];if(r)info('Detail '+esc(r.kode),[['Nama siswa',esc(namaDari(r))],['Jenis',esc(r.jenis)],['Periode',esc(r.periode)],['Tanggal',r.tgl+' '+r.jam],['Nominal',rp(r.nominal)],['Metode',esc(r.metode)],['Status',badge(r.status)]]);return;}
 if(aksi==='edit-tagihan'){const t=DB.tagihan.find(x=>Number(x.id)===i);if(!t)return;form(`<h2>Edit Tagihan</h2><label>Jenis</label><input name="jenis" value="${esc(t.jenis)}" required><label>Periode</label><input name="periode" value="${esc(t.periode)}" required><label>Nominal</label><input name="nominal" type="number" min="1" value="${esc(t.nominal)}" required>`,d=>{t.jenis=d.jenis.trim();t.periode=d.periode.trim();t.nominal=Number(d.nominal);const r=DB.riwayat.find(x=>Number(x.tagihanId)===i&&x.status==='Menunggu');if(r){r.jenis=t.jenis;r.periode=t.periode;r.nominal=t.nominal;}});return;}
 if(aksi==='hapus-tagihan'){const k=DB.tagihan.findIndex(x=>Number(x.id)===i);if(k>-1&&confirm('Hapus tagihan ini?')){DB.tagihan.splice(k,1);if(simpan()){render();toast('Tagihan dihapus');}}return;}
 if(aksi==='siswa'){bukaFormSiswa(i);return;}
 if(aksi==='hapus-siswa'){
  const siswa=DB.siswa[i];if(!siswa)return;
  const punyaTagihan=DB.tagihan.some(t=>String(t.nis)===String(siswa.nis));
  const pesan=`Hapus data siswa ${siswa.nama}?${punyaTagihan?'\n\nRiwayat/tagihan yang sudah dibuat tetap disimpan.':''}`;
  if(confirm(pesan)){DB.siswa.splice(i,1);if(simpan()){$('modal').close();render();toast('Data siswa berhasil dihapus');}}return;
 }
 if(aksi==='iuran'){
  const x=DB.iuran[i]||{jenis:'',nominal:'',periode:''};
  form(`<h2>Data Iuran</h2><label>Nama Iuran</label><input name="jenis" placeholder="Nama iuran" value="${esc(x.jenis)}" required><label>Nominal</label><input name="nominal" type="number" min="1" placeholder="Nominal" value="${esc(x.nominal)}" required><label>Periode</label><input name="periode" placeholder="Periode" value="${esc(x.periode)}" required>`,d=>{d.nominal=Number(d.nominal);if(i<0)DB.iuran.push(d);else DB.iuran[i]=d;});return;
 }
 if(aksi==='baru'){
  if(!DB.iuran.length){toast('Tambahkan data iuran dulu');return;}
  if(!DB.siswa.length){toast('Tambahkan data siswa dulu');return;}
  form(`<h2>Buat Tagihan</h2><label>Nama Siswa</label><select name="s" required>${DB.siswa.map((x,k)=>`<option value="${k}">${esc(x.nama)} (${esc(x.nis)})</option>`).join('')}</select><label>Jenis Iuran</label><select name="k" required>${DB.iuran.map((x,k)=>`<option value="${k}">${esc(x.jenis)} - ${rp(x.nominal)}</option>`).join('')}</select>`,d=>{const siswa=DB.siswa[Number(d.s)],iuran=DB.iuran[Number(d.k)];if(!siswa||!iuran)return false;DB.tagihan.push({id:Math.max(0,...DB.tagihan.map(t=>Number(t.id)||0))+1,nama:siswa.nama,nis:siswa.nis,...iuran,status:'Belum Bayar'});});return;
 }
 if(aksi==='hapus'&&confirm('Hapus iuran ini?')){DB.iuran.splice(i,1);if(simpan()){render();toast('Data iuran dihapus');}return;}
 if(aksi==='terima'||aksi==='tolak'){
  const ok=aksi==='terima',tagihan=DB.tagihan.find(t=>Number(t.id)===i);if(!tagihan||!confirm((ok?'Terima':'Tolak')+' pembayaran '+tagihan.nama+'?'))return;
  tagihan.status=ok?'Lunas':'Belum Bayar';const r=DB.riwayat.find(x=>Number(x.tagihanId)===i&&x.status==='Menunggu');if(r)r.status=ok?'Berhasil':'Ditolak';
  if(simpan()){render();toast(ok?'Pembayaran diterima':'Pembayaran ditolak');}
 }
});
window.addEventListener('hashchange',render);
render();
