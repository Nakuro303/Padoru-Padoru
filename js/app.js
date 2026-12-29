const $ = (id) => document.getElementById(id);
const ctx = $("kanvas").getContext("2d");
let gambar = null;
var stiker = [];

function muat(src) {
  const img = new Image();
  img.onload = () => {
    gambar = img;
    gambarMeme();
  };
  img.src = src;
}

function tulis(teks, y, dariBawah) {
  let ukuran = 48;
  ctx.font = `900 ${ukuran}px Impact, sans-serif`;
  while (ctx.measureText(teks).width > 560 && ukuran > 18) {
    ctx.font = `900 ${--ukuran}px Impact, sans-serif`;
  }
  ctx.textAlign = "center";
  ctx.textBaseline = dariBawah ? "bottom" : "top";
  ctx.lineWidth = 7;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#000";
  ctx.fillStyle = "#fff";
  ctx.strokeText(teks, 300, y, 570);
  ctx.fillText(teks, 300, y, 570);
}

function gambarMeme() {
  ctx.fillStyle = $("warna").value;
  ctx.fillRect(0, 0, 600, 600);
  if (gambar) {
    const s = Math.min(600 / gambar.width, 600 / gambar.height);
    const w = gambar.width * s,
      h = gambar.height * s;
    ctx.drawImage(gambar, (600 - w) / 2, (600 - h) / 2, w, h);
  }
  stiker.forEach(gambarStiker);
  tulis($("atas").value.toUpperCase(), 20, false);
  tulis($("bawah").value.toUpperCase(), 580, true);
}
for (const id of ["video"]) {
  const el = $(id),
    [kepala, isi] = el.getAttribute("src").split(",");
  if (!isi) continue;
  const byte = Uint8Array.from(atob(isi), (c) => c.charCodeAt(0));
  el.src = URL.createObjectURL(
    new Blob([byte], { type: kepala.slice(5).split(";")[0] }),
  );
}
muat($("maskot").src);

$("warna").oninput = gambarMeme;
$("atas").oninput = $("bawah").oninput = gambarMeme;
$("file").onchange = (e) => {
  if (e.target.files[0]) muat(URL.createObjectURL(e.target.files[0]));
};

const acak = [
  ["PADORU PADORU", "THESIS STILL ON CHAPTER 1"],
  ["CHRISTMAS BREAK IS HERE", "SO ARE THE REVISIONS"],
  ["CODE WORKS ON FIRST RUN", "SOMETHING IS WRONG"],
  ["EMPTY WALLET", "HEART STILL PADORU"],
];
let i = 0;
$("btnAcak").onclick = () => {
  [$("atas").value, $("bawah").value] = acak[i++ % acak.length];
  gambarMeme();
};
$("btnUnduh").onclick = () => {
  const a = document.createElement("a");
  a.download = "meme-padoru.png";
  a.href = $("kanvas").toDataURL("image/png");
  a.click();
};
function tanda(id, aktif, label) {
  const b = $(id);
  b.classList.toggle("aktif", aktif);
  b.title = label;
  b.setAttribute("aria-label", label);
}
let bisu = false,
  mau = true,
  nonton = false,
  nomor = Math.floor(Math.random() * 8);
const lagu = new Audio();
const putarLagu = () => {
  if (mau && !nonton) lagu.play().catch(() => {});
  ikonLagu();
};
const daftarLagu = [["Padoru Padoru (Azure Project Remix)", "StarlingEDM"], ["Padoru Padoru (Nyanko Remix)", "StarlingEDM"], ["Padoru Padoru (Kizu Remix)", "Kizu"], ["Padoru Padoru (Starling 2021 Remix)", "StarlingEDM"], ["Padoru Padoru (Starling Remix)", "StarlingEDM"], ["PADORU PADORU - Hardstyle Remix", "IMOJIST"], ["PADORU PADORU - KenZ Remix", "Kenji ART"], ["Padoru Padoru (Sirius Remix)", "Sirius 🌟"]];
let modeAcak = true, ulang = "all", antre = [], pos = 0;
function susun() {
  const lain = daftarLagu.map((x, i) => i).filter((i) => i !== nomor);
  for (let i = lain.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [lain[i], lain[k]] = [lain[k], lain[i]];
  }
  antre = [nomor, ...lain];
  pos = 0;
}
function pindah(arah) {
  if (!modeAcak) nomor = (nomor + arah + 8) % 8;
  else {
    pos += arah;
    if (pos >= antre.length) {
      susun();
      pos = 1;
    }
    if (pos < 0) pos = antre.length - 1;
    nomor = antre[pos];
  }
  muatLagu();
}
function muatLagu() {
  lagu.src = `Music/padoru%20${nomor + 1}.mp3`;
  $("npJudul").textContent = daftarLagu[nomor][0];
  $("npArtis").textContent = daftarLagu[nomor][1];
  document.querySelectorAll("#listLagu button").forEach((b, i) => b.classList.toggle("pilih", i === nomor));
}
function ikonLagu() {
  tanda("btnMusik", !lagu.paused, lagu.paused ? "Play song" : "Pause");
  $("piringan").classList.toggle("putar", !lagu.paused);
  $("mpPutar").classList.toggle("main", !lagu.paused);
}
lagu.onended = () => {
  const habis = modeAcak ? pos === antre.length - 1 : nomor === 7;
  if (ulang === "one") lagu.currentTime = 0;
  else {
    pindah(1);
    if (ulang === "off" && habis) mau = false;
  }
  putarLagu();
};
lagu.onplay = lagu.onpause = ikonLagu;
lagu.onplaying = () => {
  gagal = 0;
};
let gagal = 0;
lagu.onerror = () => {
  if (++gagal >= 8) return;
  pindah(1);
  putarLagu();
};
$("btnMusik").onclick = () => {
  if (nonton) {
    mau = true;
    return suaraVideo(false);
  }
mau = lagu.paused;
  mau ? putarLagu() : lagu.pause();
};
function suaraVideo(hidup) {
  const v = $("video");
  nonton = hidup;
  v.muted = !hidup;
  $("labelVideo").textContent = hidup ? "🔊 Tap to mute" : "🔇 Tap for sound";
  v.play().catch(() => {});
  if (hidup) lagu.pause();
  else putarLagu();
}
function aturBisu(nilai) {
  bisu = lagu.muted = nilai;
  if (nilai && nonton) suaraVideo(false);
  tanda("btnMute", nilai, nilai ? "Unmute" : "Mute");
}
$("btnMute").onclick = () => aturBisu(!bisu);
$("video").onclick = () => suaraVideo($("video").muted);
$("video").play().catch(() => {});
document.querySelectorAll("[data-tab]").forEach((b) =>
  b.addEventListener("click", () => {
    if (b.dataset.tab !== "beranda") {
      if (nonton) suaraVideo(false);
    } else $("video").play().catch(() => {});
  }),
);
["pointerup", "touchend", "click", "keydown"].forEach((a) =>
  addEventListener(
    a,
    (e) => {
      if (
        lagu.paused &&
        !(e.target.closest && e.target.closest("#btnMusik,#video,#tab-sound"))
      )
        putarLagu();
    },
    true,
  ),
);
daftarLagu.forEach(([judul, artis], i) => {
  const b = document.createElement("button");
  b.innerHTML = "<b></b><small></small>";
  b.firstChild.textContent = `${i + 1}. ${judul}`;
  b.lastChild.textContent = artis;
  b.onclick = () => {
    mau = true;
    nomor = i;
    susun();
    muatLagu();
    if (nonton) suaraVideo(false);
    else putarLagu();
  };
  $("listLagu").appendChild(b);
});
susun();
muatLagu();
putarLagu();

let n = 0;
try {
  n = Number(localStorage.getItem("padoru")) || 0;
} catch (e) {}
$("hitung").textContent = n;
let suara;
function bunyiPop() {
  suara = suara || new AudioContext();
  const o = suara.createOscillator(),
    v = suara.createGain(),
    t = suara.currentTime;
  o.frequency.setValueAtTime(300, t);
  o.frequency.exponentialRampToValueAtTime(900, t + 0.07);
  v.gain.setValueAtTime(0.25, t);
  v.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
  o.connect(v).connect(suara.destination);
  o.start(t);
  o.stop(t + 0.1);
}
const daftarGelar = [
  [0, "Regular Citizen"],
  [10, "Padoru Rookie"],
  [50, "Padoru Follower"],
  [100, "Gift Tycoon"],
  [250, "Padoru Elder"],
  [500, "Your Finger Needs a Break"],
  [1000, "Eternal Padoru"],
];
function perbaruiGelar() {
  const sekarang = daftarGelar.filter((g) => n >= g[0]).pop();
  $("gelar").textContent = "Title: " + sekarang[1];
}
function hujanPadoru() {
  for (let k = 0; k < 30; k++) {
    const p = document.createElement("img");
    p.src = $("maskot").src;
    p.alt = "";
    p.className = "hujan";
    p.style.left = Math.random() * 90 + "vw";
    p.style.width = 36 + Math.random() * 44 + "px";
    p.style.animationDelay = Math.random() * 1.2 + "s";
    p.onanimationend = () => p.remove();
    document.body.appendChild(p);
  }
}
perbaruiGelar();
const ramalan = [
  "A warm surprise will find you before the last candle goes out.",
  "Someone is thinking of you more kindly than you know.",
  "The best gift this season will not come in a box.",
  "A small kindness today will return to you doubled.",
  "An old friend may soon knock on your door.",
  "Peace will settle in your home like fresh snow.",
  "Laughter at the dinner table is coming your way.",
  "A wish you stopped waiting for is still on its way.",
  "Your kindness is someone's favorite memory this year.",
  "Good news will arrive wrapped in an ordinary day.",
  "Rest is a gift too. Accept it gladly.",
  "A new tradition will begin with you.",
  "What you give with love will be remembered.",
  "The light you are looking for is closer than it seems.",
  "A sweet moment is waiting. Slow down to taste it.",
  "Forgiveness will make your heart feel lighter.",
  "Your patience is about to be rewarded.",
  "Joy will visit when you least expect a guest.",
  "A warm hug is in your near future.",
  "The new year holds a door that opens just for you."
];
let terakhir = -1;
$("kado").onclick = () => {
  let i;
  do i = Math.floor(Math.random() * ramalan.length);
  while (i === terakhir);
  terakhir = i;
  $("ramalan").textContent = ramalan[i];
  $("kado").classList.remove("goyang");
  void $("kado").offsetWidth;
  $("kado").classList.add("goyang");
};
function pop(x, y) {
  $("hitung").textContent = ++n;
  perbaruiGelar();
  if (n % 50 === 0) hujanPadoru();
  try {
    localStorage.setItem("padoru", n);
  } catch (e) {}
  if (!bisu) bunyiPop();
  $("pop").classList.add("tekan");
  const s = document.createElement("span");
  s.className = "melayang " + (n % 2 ? "merah" : "hijau");
  s.textContent = "PADORU!";
  s.style.left = x + "px";
  s.style.top = y + "px";
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 700);
}
const lepas = () => $("pop").classList.remove("tekan");
$("pop").onpointerdown = (e) => pop(e.clientX, e.clientY);
$("pop").onpointerup =
  $("pop").onpointerleave =
  $("pop").onpointercancel =
    lepas;
$("pop").onkeydown = (e) => {
  if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
    e.preventDefault();
    const r = $("pop").getBoundingClientRect();
    pop(r.x + r.width / 2, r.y + 40);
  }
};
$("pop").onkeyup = lepas;

const G = $("layar"),
  g = G.getContext("2d");
const P_IMG = $("maskot");
const padoru = (x, y, w) =>
  g.drawImage(P_IMG, x, y, w, (w * P_IMG.naturalHeight) / P_IMG.naturalWidth);
const latar = () => {
  kotak(0, 0, 360, 480, "#458026");
  for (let i = 0; i < 40; i++)
    kotak((i * 97) % 360, (i * 53) % 480, 3, 3, "#ffffff88");
};
let modeTtt = "ai",
  timer = null,
  aktif = null,
  kontrol = () => {},
  skor = 0;
const info = (t) => ($("status").textContent = t);
const kotak = (x, y, w, h, c) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};
const teks = (t, x, y, s = 24) => {
  g.fillStyle = "#fff";
  g.font = `700 ${s}px system-ui`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(t, x, y);
};
const rnd = (n) => Math.floor(Math.random() * n);
let jeda = false, tamat = false, rekor = {};
try {
  rekor = JSON.parse(localStorage.getItem("padoruhigh")) || {};
} catch (e) {}
const berkala = (fn, ms) => setInterval(() => jeda || fn(), ms);
function tulisRekor() {
  const n = rekor[aktif];
  const label = { memori: "Best (fewest moves)", tictactoe: "Wins vs AI" }[aktif] || "Highscore";
  $("rekor").textContent = `${label}: ${n ?? (aktif === "memori" ? "-" : 0)}`;
}
function simpanRekor(n) {
  rekor[aktif] = n;
  try {
    localStorage.setItem("padoruhigh", JSON.stringify(rekor));
  } catch (e) {}
  tulisRekor();
}
function catat() {
  if (["tetris", "ular", "hadiah"].includes(aktif) && skor > (rekor[aktif] || 0)) simpanRekor(skor);
}
function lapisan(judul, isi, tombol) {
  $("lapis").hidden = !judul;
  $("lapisJudul").textContent = judul || "";
  $("lapisIsi").textContent = isi || "";
  $("lapisTombol").textContent = tombol || "";
}
function aturJeda(nilai) {
  if (tamat || !aktif) return;
  jeda = nilai;
  $("jeda").textContent = nilai ? "▶ Resume" : "❚❚ Pause";
  lapisan(nilai ? "PAUSED" : "", "", "Resume");
}
function kombo(teksnya) {
  const k = $("kombo");
  k.textContent = teksnya;
  k.classList.remove("muncul");
  void k.offsetWidth;
  k.classList.add("muncul");
}
const selesai = (t) => {
  clearInterval(timer);
  kontrol = () => {};
  G.onclick = null;
  tamat = true;
  catat();
  if (aktif === "memori" && !(rekor.memori <= skor)) simpanRekor(skor);
  if (aktif === "tictactoe" && !pvpAktif() && t.startsWith("Padoru ")) simpanRekor((rekor.tictactoe || 0) + 1);
  const kalah = t.startsWith("Game over");
  lapisan(kalah ? "GAME OVER" : t, kalah ? "Score " + skor : "", "↻ Restart");
};
const pvpAktif = () => document.querySelector('[data-mode="pvp"]').classList.contains("pilih");

const permainan = {
  tetris() {
    const B = Array.from({ length: 20 }, () => Array(10).fill(0));
    const bentuk = [
      [[1, 1, 1, 1]],
      [
        [1, 1],
        [1, 1],
      ],
      [
        [0, 1, 0],
        [1, 1, 1],
      ],
      [
        [1, 0, 0],
        [1, 1, 1],
      ],
      [
        [0, 0, 1],
        [1, 1, 1],
      ],
      [
        [0, 1, 1],
        [1, 1, 0],
      ],
      [
        [1, 1, 0],
        [0, 1, 1],
      ],
    ];
    const warna = [
      "#e51c24",
      "#f9ec6b",
      "#57a332",
      "#ffffff",
      "#ff9800",
      "#f6a5a5",
      "#af1e18",
    ];
    let p, simpan = null, sudahSimpan = false, nanti = rnd(7);
    const ambil = (k) => ({ k, m: bentuk[k], c: warna[k], x: 3, y: 0 });
    const tabrak = (m, x, y) =>
      m.some((r, j) =>
        r.some(
          (v, i) =>
            v && (x + i < 0 || x + i > 9 || y + j < 0 || y + j > 19 || B[y + j][x + i]),
        ),
      );
    const cek = () => {
      if (tabrak(p.m, p.x, p.y)) selesai("Game over! Score " + skor + ".");
    };
    const baru = () => {
      p = ambil(nanti);
      nanti = rnd(7);
      sudahSimpan = false;
      cek();
    };
    const gambar = () => {
      latar();
      kotak(60, 0, 240, 480, "#101c2c");
      g.globalAlpha = 0.25;
      padoru(75, 120, 210);
      g.globalAlpha = 1;
      padoru(2, 400, 56);
      padoru(302, 400, 56);
      B.forEach((r, j) =>
        r.forEach((c, i) => c && kotak(60 + i * 24, j * 24, 23, 23, c)),
      );
      let bayang = p.y;
      while (!tabrak(p.m, p.x, bayang + 1)) bayang++;
      g.strokeStyle = "rgba(255,255,255,0.28)";
      g.lineWidth = 1;
      p.m.forEach((r, j) =>
        r.forEach((v, i) => v && g.strokeRect(60.5 + (p.x + i) * 24, (bayang + j) * 24 + 0.5, 22, 22)),
      );
      g.fillStyle = "#fff";
      g.font = "bold 13px monospace";
      g.textAlign = "center";
      g.fillText("HOLD", 30, 24);
      if (simpan !== null)
        bentuk[simpan].forEach((r, j) =>
          r.forEach((v, i) => v && kotak(30 - r.length * 6 + i * 12, 34 + j * 12, 11, 11, warna[simpan])),
        );
      p.m.forEach((r, j) =>
        r.forEach(
          (v, i) =>
            v && kotak(60 + (p.x + i) * 24, (p.y + j) * 24, 23, 23, p.c),
        ),
      );
      const mini = (k, tengah) => bentuk[k].forEach((r, j) =>
        r.forEach((v, i) => v && kotak(tengah - r.length * 6 + i * 12, 114 + j * 12, 11, 11, warna[k])),
      );
      g.fillStyle = "#fff";
      g.font = "bold 13px monospace";
      g.textAlign = "center";
      g.fillText("SCORE", 330, 24);
      g.fillText(skor, 330, 44);
      g.fillText("NEXT", 330, 100);
      mini(nanti, 330);
      catat();
    };
    const turun = () => {
      if (!tabrak(p.m, p.x, p.y + 1)) p.y++;
      else {
        p.m.forEach((r, j) =>
          r.forEach((v, i) => {
            if (v) B[p.y + j][p.x + i] = p.c;
          }),
        );
        let baris = 0;
        for (let j = 19; j >= 0; j--)
          if (B[j].every(Boolean)) {
            B.splice(j, 1);
            B.unshift(Array(10).fill(0));
            skor += 100;
            baris++;
            j++;
          }
        if (baris > 1) kombo(["", "", "DOUBLE!", "TRIPLE!", "TETRIS!"][baris]);
        gambar();
        baru();
        return;
      }
      gambar();
    };
    kontrol = (a) => {
      if (a === "kiri" && !tabrak(p.m, p.x - 1, p.y)) p.x--;
      if (a === "kanan" && !tabrak(p.m, p.x + 1, p.y)) p.x++;
      if (a === "bawah") {
        if (!tabrak(p.m, p.x, p.y + 1)) skor++;
        return turun();
      }
      if (a === "jatuh") {
        while (!tabrak(p.m, p.x, p.y + 1)) {
          p.y++;
          skor += 2;
        }
        return turun();
      }
      if (a === "atas") {
        const m = p.m[0].map((_, i) => p.m.map((r) => r[i]).reverse());
        const geser = [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [-3, 0], [3, 0], [0, -1], [-1, -1], [1, -1], [0, -2]];
        const pas = geser.find(([dx, dy]) => !tabrak(m, p.x + dx, p.y + dy));
        if (pas) {
          p.m = m;
          p.x += pas[0];
          p.y += pas[1];
        }
      }
      if (a === "simpan" && !sudahSimpan) {
        const lama = simpan;
        simpan = p.k;
        p = ambil(lama === null ? nanti : lama);
        if (lama === null) nanti = rnd(7);
        sudahSimpan = true;
        cek();
      }
      gambar();
    };
    baru();
    gambar();
    timer = berkala(turun, 500);
  },

  ular() {
    let s = [{ x: 5, y: 10 }],
      a = { x: 1, y: 0 },
      gerak = a,
      makan = { x: 10, y: 10 };
    const arah = {
      kiri: { x: -1, y: 0 },
      kanan: { x: 1, y: 0 },
      atas: { x: 0, y: -1 },
      bawah: { x: 0, y: 1 },
    };
    kontrol = (k) => {
      const n = arah[k];
      if (n.x !== -gerak.x || n.y !== -gerak.y) a = n;
    };
    const gambar = () => {
      latar();
      s.slice(1).forEach((q) => teks("🎁", q.x * 24 + 12, q.y * 24 + 12, 20));
      teks("🎄", makan.x * 24 + 12, makan.y * 24 + 12, 22);
      padoru(s[0].x * 24 - 6, s[0].y * 24 - 8, 36);
      info("Gifts carried: " + skor);
    };
    gambar();
    timer = berkala(() => {
      gerak = a;
      const k = { x: (s[0].x + a.x + 15) % 15, y: (s[0].y + a.y + 20) % 20 };
      if (s.some((q) => q.x === k.x && q.y === k.y))
        return selesai("Game over! Score " + skor + ".");
      s.unshift(k);
      if (k.x === makan.x && k.y === makan.y) {
        skor++;
        do makan = { x: rnd(15), y: rnd(20) };
        while (s.some((q) => q.x === makan.x && q.y === makan.y));
      } else s.pop();
      gambar();
    }, 160);
  },

  hadiah() {
    let x = 180,
      hx = 30 + rnd(300),
      hy = 0,
      nyawa = 3;
    kontrol = (k) => {
      if (k === "kiri") x = Math.max(40, x - 40);
      if (k === "kanan") x = Math.min(320, x + 40);
    };
    G.onpointermove = (e) => {
      const r = G.getBoundingClientRect();
      x = ((e.clientX - r.left) * 360) / r.width;
    };
    timer = berkala(() => {
      hy += 4 + skor * 0.2;
      if (hy > 440) {
        if (Math.abs(hx - x) < 50) skor++;
        else nyawa--;
        hy = 0;
        hx = 30 + rnd(300);
      }
      latar();
      teks("🎁", hx, hy, 34);
      padoru(x - 45, 378, 90);
      info("Score: " + skor + " | Lives: " + nyawa);
      if (nyawa === 0) selesai("Game over! Score " + skor + ".");
    }, 30);
  },

  memori() {
    const ikon = ["🎄", "🎅", "🎁", "⛄", "🔔", "⭐", "🍪", "🦌"];
    const k = [...ikon, ...ikon]
      .map((v) => [Math.random(), v])
      .sort((a, b) => a[0] - b[0])
      .map((v) => ({ v: v[1], buka: false }));
    let pilih = [],
      kunci = false;
    const gambar = () => {
      kotak(0, 0, 360, 480, "#101c2c");
      k.forEach((c, i) => {
        const x = (i % 4) * 90 + 5,
          y = Math.floor(i / 4) * 120 + 5;
        kotak(x, y, 80, 110, c.buka ? "#57a332" : "#e51c24");
        if (!c.buka) padoru(x + 8, y + 20, 64);
        else teks(c.v, x + 40, y + 55, 36);
      });
      info("Moves: " + skor);
    };
    G.onclick = (e) => {
      const r = G.getBoundingClientRect();
      const i =
        Math.floor(((e.clientX - r.left) / r.width) * 4) +
        4 * Math.floor(((e.clientY - r.top) / r.height) * 4);
      if (kunci || !k[i] || k[i].buka) return;
      k[i].buka = true;
      pilih.push(k[i]);
      gambar();
      if (pilih.length < 2) return;
      skor++;
      gambar();
      if (pilih[0].v === pilih[1].v) {
        pilih = [];
        if (k.every((c) => c.buka)) selesai("You won in " + skor + " moves!");
      } else {
        kunci = true;
        timer = setTimeout(() => {
          pilih.forEach((c) => (c.buka = false));
          pilih = [];
          kunci = false;
          gambar();
        }, 800);
      }
    };
    gambar();
  },

  tictactoe() {
    const P = Array(9).fill(""),
      pvp = modeTtt === "pvp";
    let giliran = "X",
      tunggu = false;
    const garis = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    const menang = (s) => garis.some((l) => l.every((i) => P[i] === s));
    const nama = (s) => (s === "X" ? "Padoru" : "Christmas Tree");
    const gambar = () => {
      latar();
      teks("Padoru vs Christmas Tree", 180, 30, 22);
      P.forEach((v, i) => {
        const x = (i % 3) * 120,
          y = 60 + Math.floor(i / 3) * 120;
        kotak(x + 4, y + 4, 112, 112, "#17395a");
        if (v === "X") padoru(x + 14, y + 8, 92);
        else if (v) teks("🎄", x + 60, y + 60, 64);
      });
    };
    const jalan = (i, s) => {
      P[i] = s;
      gambar();
      if (menang(s)) selesai(nama(s) + " wins!");
      else if (P.every(Boolean)) selesai("Draw!");
      else {
        giliran = s === "X" ? "O" : "X";
        info("Turn: " + nama(giliran));
        return true;
      }
      return false;
    };
    const komputer = () => {
      const kosong = P.map((v, i) => (v ? null : i)).filter((v) => v !== null);
      const coba = (s) =>
        kosong.find((i) => {
          P[i] = s;
          const m = menang(s);
          P[i] = "";
          return m;
        });
      const acak = kosong[rnd(kosong.length)];
      const i =
        Math.random() < 0.4
          ? acak
          : (coba("O") ?? coba("X") ?? (P[4] ? acak : 4));
      tunggu = false;
      jalan(i, "O");
    };
    G.onclick = (e) => {
      const r = G.getBoundingClientRect();
      const x = Math.floor(((e.clientX - r.left) / r.width) * 3),
        y = Math.floor((((e.clientY - r.top) * 480) / r.height - 60) / 120);
      const i = y * 3 + x;
      if (tunggu || x < 0 || x > 2 || y < 0 || y > 2 || P[i]) return;
      if (jalan(i, giliran) && !pvp) {
        tunggu = true;
        timer = setTimeout(komputer, 400);
      }
    };
    gambar();
    info(pvp ? "PvP. Turn: Padoru" : "vs AI. You are Padoru.");
  },
};

function mulai(nama) {
  clearInterval(timer);
  clearTimeout(timer);
  G.onclick = G.onpointermove = null;
  kontrol = () => {};
  skor = 0;
  aktif = nama;
  jeda = tamat = false;
  lapisan("");
  $("jeda").textContent = "❚❚ Pause";
  $("daftar").hidden = true;
  $("mainGame").hidden = false;
  $("kombo").classList.remove("muncul");
  tulisRekor();
  info("");
  $("mode").hidden = nama !== "tictactoe";
  $("arah").hidden = !["tetris", "ular", "hadiah"].includes(nama);
  document
    .querySelectorAll("[data-game]")
    .forEach((b) => b.classList.toggle("pilih", b.dataset.game === nama));
  $('konsol').className = 'konsol' + ({tetris:' gameboy', ular:' nokia', hadiah:' hadiah'}[nama] || '');
  $('ulang').textContent = nama === 'tetris' ? 'START' : 'Restart';
  $("panduan").textContent = {
    tetris: "← → move · ↑ / A rotate · ↓ soft drop · Space / B hard drop · Shift / SELECT hold",
    ular: "Arrow keys or 2 4 6 8 to steer · edges wrap around",
    hadiah: "← → or drag to move and catch the gifts",
    memori: "Tap two cards to find a matching pair",
    tictactoe: "Tap a square to place your mark",
  }[nama];
  permainan[nama]();
}
document
  .querySelectorAll("[data-game]")
  .forEach((b) => (b.onclick = () => mulai(b.dataset.game)));
document.querySelectorAll("[data-arah]").forEach(
  (b) =>
    (b.onclick = () => {
      if (!jeda && (b.dataset.arah !== "jatuh" || aktif === "tetris"))
        kontrol(b.dataset.arah);
    }),
);
document.querySelectorAll("[data-mode]").forEach(
  (b) =>
    (b.onclick = () => {
      modeTtt = b.dataset.mode;
      document
        .querySelectorAll("[data-mode]")
        .forEach((c) => c.classList.toggle("pilih", c === b));
      mulai("tictactoe");
    }),
);
$("ulang").onclick = () => aktif && mulai(aktif);
addEventListener("keydown", (e) => {
  if (jeda || $("tab-game").hidden || $("mainGame").hidden) return;
  const angka = {2:'atas', 4:'kiri', 6:'kanan', 8:'bawah'}[e.key];
  if (angka && aktif === 'ular' && e.target.tagName !== 'INPUT') kontrol(angka);
  const k = {
    ArrowLeft: "kiri",
    ArrowRight: "kanan",
    ArrowUp: "atas",
    ArrowDown: "bawah",
    " ": "jatuh",
    Shift: "simpan",
  }[e.key];
  if (k && aktif && e.target.tagName !== "INPUT") {
    e.preventDefault();
    if ((k !== "jatuh" && k !== "simpan") || aktif === "tetris") kontrol(k);
  }
});
const awal = () => {
  latar();
  padoru(90, 90, 180);
  teks("Pick a Padoru game!", 180, 370);
};
P_IMG.complete ? awal() : (P_IMG.onload = awal);

document.querySelectorAll("[data-tab]").forEach(
  (b) =>
    (b.onclick = () => {
      document
        .querySelectorAll("[data-tab]")
        .forEach((c) => c.classList.toggle("pilih", c === b));
      document
        .querySelectorAll(".panel")
        .forEach((p) => (p.hidden = p.id !== "tab-" + b.dataset.tab));
      if (b.dataset.tab !== "game" && aktif) {
        clearInterval(timer);
        clearTimeout(timer);
        aktif = null;
        kontrol = () => {};
        G.onclick = G.onpointermove = null;
        info("");
        $("mode").hidden = $("arah").hidden = true;
        document
          .querySelectorAll("[data-game]")
          .forEach((c) => c.classList.remove("pilih"));
        latar();
        padoru(90, 90, 180);
        teks("Pick a Padoru game!", 180, 370);
      }
    }),
);
var stiker = stiker || [];
function gambarStiker(s) {
  const m = $("maskot");
  if (s.jenis === "mini")
    ctx.drawImage(
      m,
      s.x - 70,
      s.y - 77,
      140,
      (140 * m.naturalHeight) / m.naturalWidth,
    );
  else if (s.jenis === "kado") {
    ctx.font = "100px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#000";
    ctx.fillText("🎁", s.x, s.y);
  } else {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#000";
    const isi = (c) => {
      ctx.fillStyle = c;
      ctx.fill();
      ctx.stroke();
    };
    ctx.beginPath();
    ctx.moveTo(-70, 35);
    ctx.quadraticCurveTo(-20, -90, 75, -15);
    ctx.lineTo(45, 35);
    ctx.closePath();
    isi("#e51c24");
    ctx.beginPath();
    ctx.roundRect(-82, 25, 145, 28, 14);
    isi("#fff");
    ctx.beginPath();
    ctx.arc(76, -10, 18, 0, 7);
    isi("#fff");
    ctx.restore();
  }
}
const titik = (e) => {
  const r = $("kanvas").getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) * 600) / r.width,
    y: ((e.clientY - r.top) * 600) / r.height,
  };
};
let seret = null;
document.querySelectorAll("[data-stiker]").forEach(
  (b) =>
    (b.onclick = () => {
      const n = stiker.length % 5;
      stiker.push({
        jenis: b.dataset.stiker,
        x: 300 + n * 25,
        y: 300 + n * 25,
      });
      gambarMeme();
    }),
);
$("hapusStiker").onclick = () => {
  stiker.pop();
  gambarMeme();
};
$("kanvas").style.touchAction = "none";
$("kanvas").onpointerdown = (e) => {
  const p = titik(e);
  seret =
    [...stiker].reverse().find((s) => Math.hypot(s.x - p.x, s.y - p.y) < 90) ||
    null;
  if (seret) $("kanvas").setPointerCapture(e.pointerId);
};
$("kanvas").onpointermove = (e) => {
  if (seret) {
    Object.assign(seret, titik(e));
    gambarMeme();
  }
};
$("kanvas").onpointerup = $("kanvas").onpointercancel = () => (seret = null);
function mundur() {
  const s = new Date(),
    natal = s.getMonth() === 11 && s.getDate() === 25;
  let t = new Date(s.getFullYear(), 11, 25);
  if (s >= t) t = new Date(s.getFullYear() + 1, 11, 25);
  const d = Math.floor((t - s) / 1000);
  $("mundur").textContent =
    (natal ? "Merry Christmas! Next one in " : "") +
    `${Math.floor(d / 86400)} days ${Math.floor(d / 3600) % 24} hours ${Math.floor(d / 60) % 60} min ${d % 60} sec (Christmas ${t.getFullYear()})`;
}
mundur();
setInterval(mundur, 1000);
let gila = null,
  warnaKe = 0;
$("btnGila").onclick = () => {
  const b = $("btnGila");
  if (gila) {
    gila = null;
    document.body.classList.remove("disko");
  } else {
    gila = true;
    document.body.classList.add("disko");
    if ($("btnMusik").title === "Play song") $("btnMusik").click();
  }
  b.classList.toggle("pilih", !!gila);
  $("maskot").classList.toggle("ngebut", !!gila);
};
const kk = $("kartu").getContext("2d");
function baris(t, y, ukuran, warna) {
  kk.font = `800 ${ukuran}px system-ui`;
  kk.fillStyle = warna;
  kk.textAlign = "center";
  let b = "";
  for (const kata of t.split(" ")) {
    if (b && kk.measureText(b + " " + kata).width > 500) {
      kk.fillText(b, 300, y);
      b = kata;
      y += ukuran * 1.3;
    } else b = b ? b + " " + kata : kata;
  }
  kk.fillText(b, 300, y, 500);
}
function gambarKartu() {
  const m = $("maskot");
  kk.fillStyle = "#458026";
  kk.fillRect(0, 0, 600, 750);
  kk.fillStyle = "#fff";
  kk.fillRect(22, 22, 556, 706);
  kk.strokeStyle = "#e51c24";
  kk.lineWidth = 6;
  kk.strokeRect(38, 38, 524, 674);
  baris("Merry Christmas", 112, 54, "#e51c24");
  if ($("kepada").value) baris("To: " + $("kepada").value, 165, 30, "#57a332");
  const t = 340,
    l = (t * m.naturalWidth) / m.naturalHeight;
  if (m.naturalWidth) kk.drawImage(m, 300 - l / 2, 190, l, t);
  baris($("ucapan").value, 575, 28, "#1c2320");
  if ($("dari").value) baris("From: " + $("dari").value, 690, 26, "#57a332");
}
["kepada", "ucapan", "dari"].forEach((i) => ($(i).oninput = gambarKartu));
$("maskot").complete
  ? gambarKartu()
  : $("maskot").addEventListener("load", gambarKartu);
$("unduhKartu").onclick = () => {
  const a = document.createElement("a");
  a.download = "padoru-card.png";
  a.href = $("kartu").toDataURL("image/png");
  a.click();
};
let papan;
function nada(f1, f2, mulai, lama, jenis) {
  const o = papan.createOscillator(),
    v = papan.createGain(),
    t = papan.currentTime + mulai;
  o.type = jenis;
  o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + lama);
  v.gain.setValueAtTime(jenis === "sine" ? 0.25 : 0.1, t);
  v.gain.exponentialRampToValueAtTime(0.001, t + lama);
  o.connect(v).connect(papan.destination);
  o.start(t);
  o.stop(t + lama);
}
const R = [
  ["Common", "#7d8a84", 60],
  ["Rare", "#2471c8", 28],
  ["Epic", "#8e3fc2", 9],
  ["Legendary", "#d98a00", 2.5],
  ["Mythic", "#d6204e", 0.5],
];
const item = [
  ["Nero", "nero-padoru-m", 4],
  ["Botan", "botan-padoru-m", 4],
  ["Tooru", "dragon-maid-tooru-l", 3],
  ["Gura", "other-gawr-gura-l", 3],
  ["Kanna", "dragon-maid-kanna-e", 2],
  ["Mio", "hololive-mio-ookami-e", 2],
  ["Coco", "hololive-kiryu-coco-r", 1],
  ["2B", "nier20b-padoru-r", 1],
  ["Raphtalia", "shield-hero-raphtalia-r", 1],
  ["Shamiko", "demon-girl-next-door-shamiko-c", 0],
  ["Gabriel", "gabriel-dropout-grabriel-c", 0],
  ["Aqua", "konosuba-aqua-c", 0],
];
const urutan = [0, 9, 6, 4, 2, 10, 7, 1, 11, 8, 5, 3];
const sumberGambar = (i) => `Picture/Gacha/${item[i][1]}.png`;
let data = { total: 0, e: 0, l: 0, m: 0, punya: {} };
try {
  data = { ...data, ...JSON.parse(localStorage.getItem("padorugacha")) };
} catch (e) {}
const rk = $("roda").getContext("2d"),
  s12 = (Math.PI * 2) / 12;
urutan.forEach((id, i) => {
  const gbr = new Image(),
    lukis = () => {
      rk.beginPath();
      rk.moveTo(240, 240);
      rk.arc(240, 240, 236, i * s12 - Math.PI / 2, (i + 1) * s12 - Math.PI / 2);
      rk.fillStyle = R[item[id][2]][1];
      rk.fill();
      rk.strokeStyle = "#fff";
      rk.lineWidth = 4;
      rk.stroke();
      if (!gbr.naturalWidth) return;
      rk.save();
      rk.translate(240, 240);
      rk.rotate((i + 0.5) * s12);
      const k = 92 / Math.max(gbr.width, gbr.height);
      rk.drawImage(
        gbr,
        (-gbr.width * k) / 2,
        -220,
        gbr.width * k,
        gbr.height * k,
      );
      rk.restore();
    };
  lukis();
  gbr.onload = lukis;
  gbr.src = sumberGambar(id);
});
$("odds").innerHTML = R.map(
  (r) => `<span style="background:${r[1]}">${r[0]} ${r[2]}%</span>`,
).join("");
function tampil() {
  $("pity").textContent =
    `Guaranteed: Epic+ in ${10 - data.e}, Legendary+ in ${50 - data.l}, Mythic in ${150 - data.m} spins. Total: ${data.total}`;
  $("koleksi").innerHTML = item
    .map((x, i) => [x, i])
    .sort((a, b) => b[0][2] - a[0][2])
    .map(
      ([[ikon, , r], i]) =>
        `<div style="border-color:${R[r][1]}"><img src="${sumberGambar(i)}" class="${data.punya[i] ? "" : "kunci"}" alt="">${data.punya[i] ? ikon : "???"}<br>${R[r][0]}${data.punya[i] ? " ×" + data.punya[i] : ""}</div>`,
    )
    .join("");
  $("jumlah").textContent = `${Object.keys(data.punya).length}/12`;
}
function rarity() {
  if (data.m >= 149) return 4;
  let x = Math.random() * 100,
    r = 4;
  while (r > 0 && x >= R[r][2]) {
    x -= R[r][2];
    r--;
  }
  if (r < 3 && data.l >= 39 && Math.random() < (data.l - 38) / 11) r = 3;
  if (r < 2 && data.e >= 9) r = 2;
  return r;
}
function rayakan(i, r, butuh) {
  const d = document.createElement("div");
  d.id = "pesta";
  d.style.setProperty("--w", R[r][1]);
  d.innerHTML = `<div><img src="${sumberGambar(i)}" alt=""><h3>${R[r][0].toUpperCase()}!</h3><p>Pulled after ${butuh} spins. Be proud!</p><button>Awesome</button></div>`;
  d.querySelector("button").onclick = () => d.remove();
  document.body.appendChild(d);
  hujanPadoru();
}
let sudut = 0,
  berputar = false;
$("putar").onclick = () => {
  if (berputar) return;
  berputar = true;
  $("putar").disabled = true;
  $("hasilRoda").textContent = "Spinning...";
  const r = rarity(),
    calon = item.map((x, i) => i).filter((i) => item[i][2] === r),
    i = calon[rnd(calon.length)];
  const butuh = r === 4 ? data.m + 1 : data.l + 1;
  data.total++;
  data.e = r >= 2 ? 0 : data.e + 1;
  data.l = r >= 3 ? 0 : data.l + 1;
  data.m = r === 4 ? 0 : data.m + 1;
  data.punya[i] = (data.punya[i] || 0) + 1;
  try {
    localStorage.setItem("padorugacha", JSON.stringify(data));
  } catch (e) {}
  sudut +=
    1800 + ((360 - (urutan.indexOf(i) + 0.5) * 30 - (sudut % 360) + 360) % 360);
  $("roda").style.transform = `rotate(${sudut}deg)`;
  setTimeout(() => {
    berputar = false;
    $("putar").disabled = false;
    tampil();
    $("hasilRoda").textContent = `${item[i][0]} (${R[r][0]})`;
    $("hasilRoda").style.color = R[r][1];
    if (!bisu && r >= 2) {
      papan = papan || new AudioContext();
      papan.resume();
      [523, 659, 784, 1047, 1319]
        .slice(0, r + 1)
        .forEach((f, k) => nada(f, f, k * 0.13, 0.35, "sine"));
    }
    if (r >= 3) rayakan(i, r, butuh);
  }, 3600);
};
tampil();
document.querySelectorAll("[data-tab]").forEach((b) =>
  b.addEventListener("click", () => {
    const n = b.parentNode;
    n.scrollTo({
      left:
        n.scrollLeft +
        b.getBoundingClientRect().left -
        n.getBoundingClientRect().left -
        (n.clientWidth - b.offsetWidth) / 2,
      behavior: "smooth",
    });
    scrollTo({ top: 0 });
  }),
);
document.querySelectorAll("[data-game]").forEach((b) =>
  b.addEventListener("click", () => {
    if (innerWidth <= 640)
      document.getElementById("status").scrollIntoView({ behavior: "smooth" });
  }),
);
(() => {
  const c = document.getElementById("salju"),
    x = c.getContext("2d");
  let w, h;
  const ukur = () => {
    w = c.width = innerWidth;
    h = c.height = innerHeight;
  };
  ukur();
  addEventListener("resize", ukur);
  const butir = Array.from({ length: innerWidth < 640 ? 110 : 220 }, () => ({
    x: Math.random(),
    y: Math.random(),
    d: Math.random() ** 2,
  }));
  let lalu = 0;
  const gerak = (t) => {
    const dt = Math.min((t - lalu) / 1000, 0.05);
    lalu = t;
    x.clearRect(0, 0, w, h);
    for (const b of butir) {
      b.y += ((25 + b.d * 90) * dt) / h;
      b.x += (Math.sin(t / 1800 + b.d * 20) * (8 + b.d * 18) * dt) / w;
      if (b.y > 1.01) {
        b.y = -0.01;
        b.x = Math.random();
      }
      x.globalAlpha = 0.4 + b.d * 0.55;
      x.fillStyle = "#fff";
      x.beginPath();
      x.arc(b.x * w, b.y * h, 1 + b.d * 3.5, 0, 7);
      x.fill();
    }
    requestAnimationFrame(gerak);
  };
  requestAnimationFrame(gerak);
})();

$("select").onclick = () => { if (aktif === "tetris" && !jeda) kontrol("simpan"); };
$("btnReset").onclick = () => ($("tanya").hidden = false);
$("batal").onclick = () => ($("tanya").hidden = true);
$("yakin").onclick = () => {
  try {
    localStorage.removeItem("padoru");
    localStorage.removeItem("padorugacha");
    localStorage.removeItem("padoruhigh");
  } catch (e) {}
  location.reload();
};

$("jeda").onclick = () => aturJeda(!jeda);
$("lapisTombol").onclick = () => (tamat ? mulai(aktif) : aturJeda(false));
$("ulangAtas").onclick = () => mulai(aktif);
$("keluar").onclick = () => {
  clearInterval(timer);
  kontrol = () => {};
  aktif = null;
  $("mainGame").hidden = true;
  $("daftar").hidden = false;
};
$("menu").onclick = () => {
  const buka = document.querySelector("header").classList.toggle("buka");
  $("menu").setAttribute("aria-expanded", buka);
};
document.querySelectorAll("[data-tab]").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelector("header").classList.remove("buka");
    $("menu").setAttribute("aria-expanded", false);
    if (b.dataset.tab !== "game" && !$("mainGame").hidden) aturJeda(true);
  }),
);

const api = $("kembang"), ka = api.getContext("2d");
let percik = [], akhirPesta = 0, jalan = false, sudahPesta = "";
function periode() {
  const s = new Date();
  return s.getMonth() === 0 && s.getDate() <= 5;
}
function ukurApi() {
  api.width = innerWidth;
  api.height = innerHeight;
}
addEventListener("resize", ukurApi);
ukurApi();
function pesta() {
  akhirPesta = performance.now() + 15000;
  api.classList.add("aktif");
  ledakan();
  ledakan();
  if (!jalan) {
    jalan = true;
    requestAnimationFrame(gambarApi);
  }
}
function ledakan() {
  const x = api.width * (0.1 + Math.random() * 0.8);
  const y = api.height * (0.15 + Math.random() * 0.5);
  const warna = `hsl(${Math.random() * 360} 100% 65%)`;
  for (let i = 0; i < 110; i++) {
    const sudut = (i / 110) * Math.PI * 2, laju = 0.6 + Math.random() * 2.2;
    percik.push({ x, y, vx: Math.cos(sudut) * laju, vy: Math.sin(sudut) * laju, umur: 1, warna });
  }
}
function gambarApi(t) {
  ka.globalCompositeOperation = "destination-out";
  ka.globalAlpha = 0.16;
  ka.fillRect(0, 0, api.width, api.height);
  ka.globalCompositeOperation = "source-over";
  if ((t < akhirPesta || periode()) && Math.random() < 0.025) ledakan();
  percik = percik.filter((q) => q.umur > 0);
  for (const q of percik) {
    q.x += q.vx;
    q.y += q.vy;
    q.vy += 0.012;
    q.umur -= 0.006;
    ka.globalAlpha = Math.max(q.umur, 0);
    ka.fillStyle = q.warna;
    ka.beginPath();
    ka.arc(q.x, q.y, 4, 0, 7);
    ka.fill();
  }
  jalan = t < akhirPesta || periode() || percik.length > 0;
  if (jalan) requestAnimationFrame(gambarApi);
  else {
    ka.clearRect(0, 0, api.width, api.height);
    api.classList.remove("aktif");
  }
}
function hitungTahunBaru() {
  if (periode() && !jalan) pesta();
  const s = new Date(), tahun = s.getFullYear() + 1;
  const d = Math.floor((new Date(tahun, 0, 1) - s) / 1000);
  const awal = s.getMonth() === 0 && s.getDate() === 1;
  $("tahunBaru").textContent = (awal ? "Happy New Year! Next one in " : "") +
    `${Math.floor(d / 86400)} days ${Math.floor(d / 3600) % 24} hours ${Math.floor(d / 60) % 60} min ${d % 60} sec (New Year ${tahun})`;
  const tengahMalam = s.getHours() === 0 && s.getMinutes() === 0;
  if (tengahMalam && (awal || (s.getMonth() === 11 && s.getDate() === 25)) && sudahPesta !== s.toDateString()) {
    sudahPesta = s.toDateString();
    pesta();
    cekUcapan();
  }
}
hitungTahunBaru();
setInterval(hitungTahunBaru, 1000);

const ucapan = [
  "May your new year be full of joy and padoru.",
  "Wishing you good health and happy days all year.",
  "May every plan you make this year find its way.",
  "Here is to new adventures and kind people.",
  "May your luck be higher than a Mythic pull.",
  "Wishing you a year with fewer bugs and more wins.",
  "May your thesis, work, and dreams move forward.",
  "New year, new chapter. Make it a good one.",
  "May your home be warm and your heart be light.",
  "Wishing you 365 reasons to smile.",
  "May small steps take you to big places.",
  "Here is to resting well and trying again.",
  "May your favorite songs always find you.",
  "Wishing you courage to start what you have been planning.",
  "May good news arrive when you least expect it.",
  "May this year be gentle with you.",
  "Wishing you friends who stay and laughs that last.",
  "May your high scores keep climbing.",
  "Cheers to growing a little every day.",
  "May your gifts be many and your worries few."
];
function tampilUcapan() {
  const acak = (a) => a[rnd(a.length)];
  $("nyEmoji").textContent = acak(["🎆", "🎇", "🎉", "🥳", "✨", "🎊", "🌟", "🍾"]);
  $("nyPesan").textContent = acak(ucapan);
  $("ucapanBaru").hidden = false;
}
function cekUcapan() {
  const s = new Date(), tahun = String(s.getFullYear());
  if (s.getMonth() !== 0 || s.getDate() > 5) return;
  try {
    if (localStorage.getItem("padoruny") === tahun) return;
    localStorage.setItem("padoruny", tahun);
  } catch (e) {}
  tampilUcapan();
}
$("nyTutup").onclick = () => ($("ucapanBaru").hidden = true);
cekUcapan();
