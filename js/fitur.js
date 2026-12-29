const isiGeser = () => $("mpGeser").style.setProperty("--isi", `${$("mpGeser").value}%`);
const menit = (d) => `${Math.floor(d / 60)}:${String(Math.floor(d % 60)).padStart(2, "0")}`;
lagu.ontimeupdate = lagu.onloadedmetadata = () => {
  const lama = lagu.duration || 0;
  $("mpGeser").value = lama ? (lagu.currentTime / lama) * 100 : 0;
  $("mpKini").textContent = menit(lagu.currentTime);
  $("mpTotal").textContent = menit(lama);
  isiGeser();
};
$("mpGeser").oninput = () => {
  isiGeser();
  if (lagu.duration) lagu.currentTime = ($("mpGeser").value / 100) * lagu.duration;
};
$("mpPutar").onclick = () => $("btnMusik").click();
const lompat = (arah) => {
  mau = true;
  pindah(arah);
  if (nonton) suaraVideo(false);
  else putarLagu();
};
$("mpMaju").onclick = () => lompat(1);
$("mpMundur").onclick = () => lompat(-1);
$("mpAcak").onclick = () => {
  modeAcak = !modeAcak;
  if (modeAcak) susun();
  $("mpAcak").classList.toggle("hidup", modeAcak);
  $("mpAcak").setAttribute("aria-pressed", modeAcak);
};
$("mpUlang").onclick = () => {
  ulang = { all: "one", one: "off", off: "all" }[ulang];
  $("mpUlang").classList.toggle("hidup", ulang !== "off");
  $("mpUlang").querySelector("b").textContent = ulang === "one" ? "1" : "";
  $("mpUlang").setAttribute("aria-label", `Repeat ${ulang}`);
};

const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
const ekor = document.createElement("img");
ekor.id = "ekor";
ekor.alt = "";
ekor.src = "Picture/icon.png";
ekor.hidden = true;
document.body.appendChild(ekor);
let ikut = true;
$("btnKursor").onclick = () => {
  ikut = !ikut;
  $("btnKursor").classList.toggle("aktif", ikut);
  $("btnKursor").setAttribute("aria-pressed", ikut);
  if (!ikut) ekor.hidden = true;
};
let tx = 0, ty = 0, x = 0, y = 0, kejar = 0, lalu = 0;
const jarak = 22;
const ikuti = (t) => {
  const k = 1 - Math.exp(-Math.min(t - lalu, 50) / 60);
  lalu = t;
  x += (tx - x) * k;
  y += (ty - y) * k;
  ekor.style.transform = `translate3d(${x}px,${y}px,0)`;
  kejar = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(ikuti) : 0;
};
const gerak = (e) => {
  if (!ikut || !mouse || e.pointerType === "touch") return;
  tx = e.clientX + jarak;
  ty = e.clientY + jarak;
  if (ekor.hidden) {
    x = tx;
    y = ty;
    ekor.style.transform = `translate3d(${x}px,${y}px,0)`;
    ekor.hidden = false;
  }
  if (!kejar) {
    lalu = performance.now();
    kejar = requestAnimationFrame(ikuti);
  }
};
addEventListener("pointermove", gerak, { passive: true });
document.documentElement.addEventListener("mouseleave", () => (ekor.hidden = true));
addEventListener("pointerdown", (e) => {
  if (!ikut || (mouse && e.pointerType !== "touch")) return;
  for (let i = 0; i < 6; i++) {
    const p = document.createElement("img");
    p.src = "Picture/icon.png";
    p.alt = "";
    p.className = "cipratan";
    p.style.left = `${e.clientX - 14}px`;
    p.style.top = `${e.clientY - 14}px`;
    p.style.setProperty("--x", `${Math.cos((i * Math.PI) / 3) * 55}px`);
    p.style.setProperty("--y", `${Math.sin((i * Math.PI) / 3) * 55}px`);
    p.onanimationend = () => p.remove();
    document.body.appendChild(p);
  }
});

const meriah = document.createElement("div");
meriah.id = "meriah";
meriah.setAttribute("aria-hidden", "true");
document.body.appendChild(meriah);
const isiMeriah = ["🎄", "🎁", "⛄", "🎅", "🔔", "🦌", "⭐", "🍪"];
let pembuat = null, hitung = 0;
function jatuhkan() {
  if (document.hidden) return;
  const jatuh = document.createElement("div");
  const gambar = ++hitung % 3 === 0;
  const benda = document.createElement(gambar ? "img" : "span");
  if (gambar) {
    benda.src = "Picture/icon.png";
    benda.alt = "";
  } else benda.textContent = isiMeriah[hitung % isiMeriah.length];
  jatuh.style.left = `${Math.random() * 94}%`;
  jatuh.style.animationDuration = `${3 + Math.random() * 2.5}s`;
  benda.style.animationDuration = `${5 + Math.random() * 5}s`;
  jatuh.onanimationend = (e) => {
    if (e.target === jatuh) jatuh.remove();
  };
  jatuh.appendChild(benda);
  meriah.appendChild(jatuh);
}
$("btnGila").addEventListener("click", () => {
  clearInterval(pembuat);
  if (document.body.classList.contains("disko")) pembuat = setInterval(jatuhkan, innerWidth < 640 ? 220 : 130);
});

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const goyang = $("maskot").animate(
    [{ transform: "rotate(-8deg)" }, { transform: "rotate(8deg) translateY(-10px)" }],
    { duration: 500, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
  );
  let laju = 1, tanjakan = 0;
  $("btnGila").addEventListener("click", () => {
    const awal = laju;
    const tujuan = document.body.classList.contains("disko") ? 2.8 : 1;
    const mulaiPada = performance.now();
    cancelAnimationFrame(tanjakan);
    const naik = (t) => {
      const k = Math.min(Math.max((t - mulaiPada) / 1200, 0), 1);
      laju = awal + (tujuan - awal) * k * k * (3 - 2 * k);
      goyang.updatePlaybackRate(laju);
      if (k < 1) tanjakan = requestAnimationFrame(naik);
    };
    tanjakan = requestAnimationFrame(naik);
  });
}
