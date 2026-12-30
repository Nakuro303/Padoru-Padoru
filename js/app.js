const $ = (id) => document.getElementById(id);
const ctx = $("canvas-wrap").getContext("2d");
let draw = null;
var sticker = [];

function loadImage(src) {
  const img = new Image();
  img.onload = () => {
    draw = img;
    drawMeme();
  };
  img.src = src;
}

function writeText(text, y, fromBottom) {
  let size = 48;
  ctx.font = `900 ${size}px Impact, sans-serif`;
  while (ctx.measureText(text).width > 560 && size > 18) {
    ctx.font = `900 ${--size}px Impact, sans-serif`;
  }
  ctx.textAlign = "center";
  ctx.textBaseline = fromBottom ? "bottom" : "top";
  ctx.lineWidth = 7;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#000";
  ctx.fillStyle = "#fff";
  ctx.strokeText(text, 300, y, 570);
  ctx.fillText(text, 300, y, 570);
}

function drawMeme() {
  ctx.fillStyle = $("color").value;
  ctx.fillRect(0, 0, 600, 600);
  if (draw) {
    const s = Math.min(600 / draw.width, 600 / draw.height);
    const w = draw.width * s,
      h = draw.height * s;
    ctx.drawImage(draw, (600 - w) / 2, (600 - h) / 2, w, h);
  }
  sticker.forEach(drawSticker);
  writeText($("topText").value.toUpperCase(), 20, false);
  writeText($("bottomText").value.toUpperCase(), 580, true);
}
for (const id of ["video"]) {
  const el = $(id),
    [head, content] = el.getAttribute("src").split(",");
  if (!content) continue;
  const byte = Uint8Array.from(atob(content), (c) => c.charCodeAt(0));
  el.src = URL.createObjectURL(
    new Blob([byte], { type: head.slice(5).split(";")[0] }),
  );
}
loadImage($("mascot").src);

$("color").oninput = drawMeme;
$("topText").oninput = $("bottomText").oninput = drawMeme;
$("file").onchange = (e) => {
  if (e.target.files[0]) loadImage(URL.createObjectURL(e.target.files[0]));
};

const shuffleText = [
  ["PADORU PADORU", "THESIS STILL ON CHAPTER 1"],
  ["CHRISTMAS BREAK IS HERE", "SO ARE THE REVISIONS"],
  ["CODE WORKS ON FIRST RUN", "SOMETHING IS WRONG"],
  ["EMPTY WALLET", "HEART STILL PADORU"],
];
let i = 0;
$("btnRandom").onclick = () => {
  [$("topText").value, $("bottomText").value] = shuffleText[i++ % shuffleText.length];
  drawMeme();
};
$("btnDownload").onclick = () => {
  const a = document.createElement("a");
  a.download = "meme-padoru.png";
  a.href = $("canvas-wrap").toDataURL("image/png");
  a.click();
};
function setState(id, active, label) {
  const b = $(id);
  b.classList.toggle("active", active);
  b.title = label;
  b.setAttribute("aria-label", label);
}
let muted = false,
  wantsPlay = true,
  videoSound = false,
  trackIndex = Math.floor(Math.random() * 8);
const player = new Audio();
const playMusic = () => {
  if (wantsPlay && !videoSound) player.play().catch(() => {});
  updatePlayIcon();
};
const trackList = [["Padoru Padoru (Azure Project Remix)", "StarlingEDM"], ["Padoru Padoru (Nyanko Remix)", "StarlingEDM"], ["Padoru Padoru (Kizu Remix)", "Kizu"], ["Padoru Padoru (Starling 2021 Remix)", "StarlingEDM"], ["Padoru Padoru (Starling Remix)", "StarlingEDM"], ["PADORU PADORU - Hardstyle Remix", "IMOJIST"], ["PADORU PADORU - KenZ Remix", "Kenji ART"], ["Padoru Padoru (Sirius Remix)", "Sirius 🌟"]];
let shuffleOn = true, repeatMode = "all", queue = [], queuePos = 0;
function buildQueue() {
  const others = trackList.map((x, i) => i).filter((i) => i !== trackIndex);
  for (let i = others.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [others[i], others[k]] = [others[k], others[i]];
  }
  queue = [trackIndex, ...others];
  queuePos = 0;
}
function changeTrack(dir) {
  if (!shuffleOn) trackIndex = (trackIndex + dir + 8) % 8;
  else {
    queuePos += dir;
    if (queuePos >= queue.length) {
      buildQueue();
      queuePos = 1;
    }
    if (queuePos < 0) queuePos = queue.length - 1;
    trackIndex = queue[queuePos];
  }
  loadTrack();
}
function loadTrack() {
  player.src = `Music/padoru%20${trackIndex + 1}.mp3`;
  $("npTitle").textContent = trackList[trackIndex][0];
  $("npArtist").textContent = trackList[trackIndex][1];
  document.querySelectorAll("#trackList button").forEach((b, i) => b.classList.toggle("selected", i === trackIndex));
}
function updatePlayIcon() {
  setState("btnMusic", !player.paused, player.paused ? "Play song" : "Pause");
  $("vinyl").classList.toggle("spinning", !player.paused);
  $("mpPlay").classList.toggle("playing", !player.paused);
}
player.onended = () => {
  const atEnd = shuffleOn ? queuePos === queue.length - 1 : trackIndex === 7;
  if (repeatMode === "one") player.currentTime = 0;
  else {
    changeTrack(1);
    if (repeatMode === "off" && atEnd) wantsPlay = false;
  }
  playMusic();
};
player.onplay = player.onpause = updatePlayIcon;
player.onplaying = () => {
  failures = 0;
};
let failures = 0;
player.onerror = () => {
  if (++failures >= 8) return;
  changeTrack(1);
  playMusic();
};
$("btnMusic").onclick = () => {
  if (videoSound) {
    wantsPlay = true;
    return setVideoSound(false);
  }
wantsPlay = player.paused;
  wantsPlay ? playMusic() : player.pause();
};
function setVideoSound(isOn) {
  const v = $("video");
  videoSound = isOn;
  v.muted = !isOn;
  $("videoLabel").textContent = isOn ? "🔊 Tap to mute" : "🔇 Tap for sound";
  v.play().catch(() => {});
  if (isOn) player.pause();
  else playMusic();
}
function setMuted(flag) {
  muted = player.muted = flag;
  if (flag && videoSound) setVideoSound(false);
  setState("btnMute", flag, flag ? "Unmute" : "Mute");
}
$("btnMute").onclick = () => setMuted(!muted);
$("video").onclick = () => setVideoSound($("video").muted);
$("video").play().catch(() => {});
document.querySelectorAll("[data-tab]").forEach((b) =>
  b.addEventListener("click", () => {
    if (b.dataset.tab !== "home") {
      if (videoSound) setVideoSound(false);
    } else $("video").play().catch(() => {});
  }),
);
["pointerup", "touchend", "click", "keydown"].forEach((a) =>
  addEventListener(
    a,
    (e) => {
      if (
        player.paused &&
        !(e.target.closest && e.target.closest("#btnMusic,#video,#tab-music"))
      )
        playMusic();
    },
    true,
  ),
);
trackList.forEach(([title, artist], i) => {
  const b = document.createElement("button");
  b.innerHTML = "<b></b><small></small>";
  b.firstChild.textContent = `${i + 1}. ${title}`;
  b.lastChild.textContent = artist;
  b.onclick = () => {
    wantsPlay = true;
    trackIndex = i;
    buildQueue();
    loadTrack();
    if (videoSound) setVideoSound(false);
    else playMusic();
  };
  $("trackList").appendChild(b);
});
buildQueue();
loadTrack();
playMusic();

let n = 0;
try {
  n = Number(localStorage.getItem("padoru")) || 0;
} catch (e) {}
$("big-number").textContent = n;
let audio;
function popSound() {
  audio = audio || new AudioContext();
  const o = audio.createOscillator(),
    v = audio.createGain(),
    t = audio.currentTime;
  o.frequency.setValueAtTime(300, t);
  o.frequency.exponentialRampToValueAtTime(900, t + 0.07);
  v.gain.setValueAtTime(0.25, t);
  v.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
  o.connect(v).connect(audio.destination);
  o.start(t);
  o.stop(t + 0.1);
}
const ranks = [
  [0, "Regular Citizen"],
  [10, "Padoru Rookie"],
  [50, "Padoru Follower"],
  [100, "Gift Tycoon"],
  [250, "Padoru Elder"],
  [500, "Your Finger Needs a Break"],
  [1000, "Eternal Padoru"],
];
function updateRank() {
  const current = ranks.filter((g) => n >= g[0]).pop();
  $("rank").textContent = "Title: " + current[1];
}
function padoruRain() {
  for (let k = 0; k < 30; k++) {
    const p = document.createElement("img");
    p.src = $("mascot").src;
    p.alt = "";
    p.className = "rain-item";
    p.style.left = Math.random() * 90 + "vw";
    p.style.width = 36 + Math.random() * 44 + "px";
    p.style.animationDelay = Math.random() * 1.2 + "s";
    p.onanimationend = () => p.remove();
    document.body.appendChild(p);
  }
}
updateRank();
const fortune = [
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
let lastPick = -1;
$("gift").onclick = () => {
  let i;
  do i = Math.floor(Math.random() * fortune.length);
  while (i === lastPick);
  lastPick = i;
  $("fortune").textContent = fortune[i];
  $("gift").classList.remove("wiggle");
  void $("gift").offsetWidth;
  $("gift").classList.add("wiggle");
};
function pop(x, y) {
  $("big-number").textContent = ++n;
  updateRank();
  if (n % 50 === 0) padoruRain();
  try {
    localStorage.setItem("padoru", n);
  } catch (e) {}
  if (!muted) popSound();
  $("pop").classList.add("pressed");
  const s = document.createElement("span");
  s.className = "floating " + (n % 2 ? "red" : "green");
  s.textContent = "PADORU!";
  s.style.left = x + "px";
  s.style.top = y + "px";
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 700);
}
const release = () => $("pop").classList.remove("pressed");
$("pop").onpointerdown = (e) => pop(e.clientX, e.clientY);
$("pop").onpointerup =
  $("pop").onpointerleave =
  $("pop").onpointercancel =
    release;
$("pop").onkeydown = (e) => {
  if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
    e.preventDefault();
    const r = $("pop").getBoundingClientRect();
    pop(r.x + r.width / 2, r.y + 40);
  }
};
$("pop").onkeyup = release;

const G = $("screen"),
  g = G.getContext("2d");
const PADORU_IMG = $("mascot");
const padoru = (x, y, w) =>
  g.drawImage(PADORU_IMG, x, y, w, (w * PADORU_IMG.naturalHeight) / PADORU_IMG.naturalWidth);
const backdrop = () => {
  box(0, 0, 360, 480, "#458026");
  for (let i = 0; i < 40; i++)
    box((i * 97) % 360, (i * 53) % 480, 3, 3, "#ffffff88");
};
let tttMode = "ai",
  timer = null,
  active = null,
  control = () => {},
  score = 0;
const info = (t) => ($("status").textContent = t);
const box = (x, y, w, h, c) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};
const block = (x, y, size, c) => box(x, y, size, size, c);
const text = (t, x, y, s = 24) => {
  g.fillStyle = "#fff";
  g.font = `700 ${s}px system-ui`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(t, x, y);
};
const rnd = (n) => Math.floor(Math.random() * n);
let paused = false, gameEnded = false, records = {};
try {
  records = JSON.parse(localStorage.getItem("padoruhigh")) || {};
} catch (e) {}
const everyTick = (fn, ms) => setInterval(() => paused || fn(), ms);
function showRecord() {
  const n = records[active];
  const label = { memory: "Best (fewest moves)", tictactoe: "Wins vs AI" }[active] || "Highscore";
  $("record").textContent = `${label}: ${n ?? (active === "memory" ? "-" : 0)}`;
}
function saveRecord(n) {
  records[active] = n;
  try {
    localStorage.setItem("padoruhigh", JSON.stringify(records));
  } catch (e) {}
  showRecord();
}
function trackScore() {
  if (["tetris", "snake", "catcher"].includes(active) && score > (records[active] || 0)) saveRecord(score);
}
function showOverlay(title, content, button) {
  $("overlay").hidden = !title;
  $("overlayTitle").textContent = title || "";
  $("overlayText").textContent = content || "";
  $("overlayButton").textContent = button || "";
}
function setPaused(flag) {
  if (gameEnded || !active) return;
  paused = flag;
  $("btnPause").textContent = flag ? "▶ Resume" : "❚❚ Pause";
  showOverlay(flag ? "PAUSED" : "", "", "Resume");
}
function combo(comboText) {
  const k = $("combo");
  k.textContent = comboText;
  k.classList.remove("show");
  void k.offsetWidth;
  k.classList.add("show");
}
const endGame = (t) => {
  clearInterval(timer);
  control = () => {};
  G.onclick = null;
  gameEnded = true;
  trackScore();
  if (active === "memory" && !(records.memory <= score)) saveRecord(score);
  if (active === "tictactoe" && !isPvp() && t.startsWith("Padoru ")) saveRecord((records.tictactoe || 0) + 1);
  const lost = t.startsWith("Game over");
  showOverlay(lost ? "GAME OVER" : t, lost ? "Score " + score : "", "↻ Restart");
};
const isPvp = () => document.querySelector('[data-mode="pvp"]').classList.contains("selected");

const games = {
  tetris() {
    const B = Array.from({ length: 20 }, () => Array(10).fill(0));
    const shapes = [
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
    const colors = ["#00e0ee", "#f2e400", "#9d00e6", "#0000e8", "#f29d00", "#00e000", "#ee0000"];
    let p, hold = null, holdUsed = false, nextPiece = rnd(7), cleared = 0, level = 1;
    const makePiece = (k) => ({ k, m: shapes[k], c: colors[k], x: 3, y: 0 });
    const collides = (m, x, y) =>
      m.some((r, j) =>
        r.some(
          (v, i) =>
            v && (x + i < 0 || x + i > 9 || y + j < 0 || y + j > 19 || B[y + j][x + i]),
        ),
      );
    const checkOver = () => {
      if (collides(p.m, p.x, p.y)) endGame("Game over! Score " + score + ".");
    };
    const spawn = () => {
      p = makePiece(nextPiece);
      nextPiece = rnd(7);
      holdUsed = false;
      checkOver();
    };
    const draw = () => {
      backdrop();
      box(60, 0, 240, 480, "#101c2c");
      g.globalAlpha = 0.25;
      padoru(75, 120, 210);
      g.globalAlpha = 1;
      padoru(2, 400, 56);
      padoru(302, 400, 56);
      B.forEach((r, j) =>
        r.forEach((c, i) => c && block(60 + i * 24, j * 24, 23, c)),
      );
      let ghostY = p.y;
      while (!collides(p.m, p.x, ghostY + 1)) ghostY++;
      g.strokeStyle = "rgba(255,255,255,0.28)";
      g.lineWidth = 1;
      p.m.forEach((r, j) =>
        r.forEach((v, i) => v && g.strokeRect(60.5 + (p.x + i) * 24, (ghostY + j) * 24 + 0.5, 22, 22)),
      );
      g.fillStyle = "#fff";
      g.font = "bold 13px monospace";
      g.textAlign = "center";
      g.fillText("HOLD", 30, 24);
      if (hold !== null)
        shapes[hold].forEach((r, j) =>
          r.forEach((v, i) => v && block(30 - r.length * 6 + i * 12, 34 + j * 12, 11, colors[hold])),
        );
      p.m.forEach((r, j) =>
        r.forEach(
          (v, i) =>
            v && block(60 + (p.x + i) * 24, (p.y + j) * 24, 23, p.c),
        ),
      );
      const mini = (k, center) => shapes[k].forEach((r, j) =>
        r.forEach((v, i) => v && block(center - r.length * 6 + i * 12, 114 + j * 12, 11, colors[k])),
      );
      g.fillStyle = "#fff";
      g.font = "bold 13px monospace";
      g.textAlign = "center";
      g.fillText("SCORE", 330, 24);
      g.fillText(score, 330, 44);
      g.fillText("NEXT", 330, 100);
      mini(nextPiece, 330);
      g.fillStyle = "#fff";
      g.fillText("LEVEL", 330, 176);
      g.fillText(level, 330, 196);
      trackScore();
    };
    const drop = () => {
      if (!collides(p.m, p.x, p.y + 1)) p.y++;
      else {
        p.m.forEach((r, j) =>
          r.forEach((v, i) => {
            if (v) B[p.y + j][p.x + i] = p.c;
          }),
        );
        let lines = 0;
        for (let j = 19; j >= 0; j--)
          if (B[j].every(Boolean)) {
            B.splice(j, 1);
            B.unshift(Array(10).fill(0));
            score += 100;
            lines++;
            j++;
          }
        if (lines > 1) combo(["", "", "DOUBLE!", "TRIPLE!", "TETRIS!"][lines]);
        cleared += lines;
        const reached = 1 + Math.floor(cleared / 5);
        const levelUp = reached > level;
        level = reached;
        spawn();
        draw();
        if (levelUp && !gameEnded) {
          combo("LEVEL " + level);
          clearInterval(timer);
          timer = everyTick(drop, Math.max(100, 500 - (level - 1) * 45));
        }
        return;
      }
      draw();
    };
    control = (a) => {
      if (a === "left" && !collides(p.m, p.x - 1, p.y)) p.x--;
      if (a === "right" && !collides(p.m, p.x + 1, p.y)) p.x++;
      if (a === "down") {
        if (!collides(p.m, p.x, p.y + 1)) score++;
        return drop();
      }
      if (a === "drop") {
        while (!collides(p.m, p.x, p.y + 1)) {
          p.y++;
          score += 2;
        }
        return drop();
      }
      if (a === "up") {
        const m = p.m[0].map((_, i) => p.m.map((r) => r[i]).reverse());
        const kicks = [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [-3, 0], [3, 0], [0, -1], [-1, -1], [1, -1], [0, -2]];
        const fit = kicks.find(([dx, dy]) => !collides(m, p.x + dx, p.y + dy));
        if (fit) {
          p.m = m;
          p.x += fit[0];
          p.y += fit[1];
        }
      }
      if (a === "hold" && !holdUsed) {
        const previous = hold;
        hold = p.k;
        p = makePiece(previous === null ? nextPiece : previous);
        if (previous === null) nextPiece = rnd(7);
        holdUsed = true;
        checkOver();
      }
      draw();
    };
    spawn();
    draw();
    timer = everyTick(drop, 500);
  },

  snake() {
    let s = [{ x: 5, y: 10 }],
      a = { x: 1, y: 0 },
      moveCursor = a,
      food = { x: 10, y: 10 };
    const dir = {
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 },
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
    };
    control = (k) => {
      const n = dir[k];
      if (n.x !== -moveCursor.x || n.y !== -moveCursor.y) a = n;
    };
    const draw = () => {
      backdrop();
      s.slice(1).forEach((q) => text("🎁", q.x * 24 + 12, q.y * 24 + 12, 20));
      text("🎄", food.x * 24 + 12, food.y * 24 + 12, 22);
      padoru(s[0].x * 24 - 6, s[0].y * 24 - 8, 36);
      info("Gifts carried: " + score);
    };
    draw();
    timer = everyTick(() => {
      moveCursor = a;
      const k = { x: (s[0].x + a.x + 15) % 15, y: (s[0].y + a.y + 20) % 20 };
      if (s.some((q) => q.x === k.x && q.y === k.y))
        return endGame("Game over! Score " + score + ".");
      s.unshift(k);
      if (k.x === food.x && k.y === food.y) {
        score++;
        do food = { x: rnd(15), y: rnd(20) };
        while (s.some((q) => q.x === food.x && q.y === food.y));
      } else s.pop();
      draw();
    }, 160);
  },

  catcher() {
    const hazards = ["🎄", "⛄", "🔔", "🦌", "🎅", "⭐"];
    let x = 180,
      lives = 3,
      level = 1,
      falling;
    const next = () => {
      const gift = Math.random() < 0.6;
      falling = { x: 30 + rnd(300), y: 0, gift, icon: gift ? "🎁" : hazards[rnd(hazards.length)] };
    };
    next();
    control = (k) => {
      if (k === "left") x = Math.max(40, x - 40);
      if (k === "right") x = Math.min(320, x + 40);
    };
    G.onpointermove = (e) => {
      const r = G.getBoundingClientRect();
      x = ((e.clientX - r.left) * 360) / r.width;
    };
    timer = everyTick(() => {
      falling.y += 4 + (level - 1) * 1.2;
      if (falling.y > 440) {
        const caught = Math.abs(falling.x - x) < 50;
        if (caught && falling.gift) score++;
        else if (caught || falling.gift) lives--;
        const reached = 1 + Math.floor(score / 5);
        if (reached > level) combo("LEVEL " + reached);
        level = reached;
        next();
      }
      backdrop();
      text(falling.icon, falling.x, falling.y, 34);
      padoru(x - 45, 378, 90);
      info("Score: " + score + " | Lives: " + lives + " | Level: " + level);
      if (lives === 0) endGame("Game over! Score " + score + ".");
    }, 30);
  },

  memory() {
    const icon = ["🎄", "🎅", "🎁", "⛄", "🔔", "⭐", "🍪", "🦌"];
    const k = [...icon, ...icon]
      .map((v) => [Math.random(), v])
      .sort((a, b) => a[0] - b[0])
      .map((v) => ({ v: v[1], open: false }));
    let selected = [],
      locked = false;
    const draw = () => {
      box(0, 0, 360, 480, "#101c2c");
      k.forEach((c, i) => {
        const x = (i % 4) * 90 + 5,
          y = Math.floor(i / 4) * 120 + 5;
        box(x, y, 80, 110, c.open ? "#57a332" : "#e51c24");
        if (!c.open) padoru(x + 8, y + 20, 64);
        else text(c.v, x + 40, y + 55, 36);
      });
      info("Moves: " + score);
    };
    G.onclick = (e) => {
      const r = G.getBoundingClientRect();
      const i =
        Math.floor(((e.clientX - r.left) / r.width) * 4) +
        4 * Math.floor(((e.clientY - r.top) / r.height) * 4);
      if (locked || !k[i] || k[i].open) return;
      k[i].open = true;
      selected.push(k[i]);
      draw();
      if (selected.length < 2) return;
      score++;
      draw();
      if (selected[0].v === selected[1].v) {
        selected = [];
        if (k.every((c) => c.open)) endGame("You won in " + score + " moves!");
      } else {
        locked = true;
        timer = setTimeout(() => {
          selected.forEach((c) => (c.open = false));
          selected = [];
          locked = false;
          draw();
        }, 800);
      }
    };
    draw();
  },

  tictactoe() {
    const P = Array(9).fill(""),
      pvp = tttMode === "pvp";
    let turn = "X",
      waiting = false;
    const lineSet = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    const winner = (s) => lineSet.some((l) => l.every((i) => P[i] === s));
    const gameName = (s) => (s === "X" ? "Padoru" : "Christmas Tree");
    const draw = () => {
      backdrop();
      text("Padoru vs Christmas Tree", 180, 30, 22);
      P.forEach((v, i) => {
        const x = (i % 3) * 120,
          y = 60 + Math.floor(i / 3) * 120;
        box(x + 4, y + 4, 112, 112, "#17395a");
        if (v === "X") padoru(x + 14, y + 8, 92);
        else if (v) text("🎄", x + 60, y + 60, 64);
      });
    };
    const running = (i, s) => {
      P[i] = s;
      draw();
      if (winner(s)) endGame(gameName(s) + " wins!");
      else if (P.every(Boolean)) endGame("Draw!");
      else {
        turn = s === "X" ? "O" : "X";
        info("Turn: " + gameName(turn));
        return true;
      }
      return false;
    };
    const computerMove = () => {
      const empty = P.map((v, i) => (v ? null : i)).filter((v) => v !== null);
      const tryMove = (s) =>
        empty.find((i) => {
          P[i] = s;
          const m = winner(s);
          P[i] = "";
          return m;
        });
      const shuffleText = empty[rnd(empty.length)];
      const i =
        Math.random() < 0.4
          ? shuffleText
          : (tryMove("O") ?? tryMove("X") ?? (P[4] ? shuffleText : 4));
      waiting = false;
      running(i, "O");
    };
    G.onclick = (e) => {
      const r = G.getBoundingClientRect();
      const x = Math.floor(((e.clientX - r.left) / r.width) * 3),
        y = Math.floor((((e.clientY - r.top) * 480) / r.height - 60) / 120);
      const i = y * 3 + x;
      if (waiting || x < 0 || x > 2 || y < 0 || y > 2 || P[i]) return;
      if (running(i, turn) && !pvp) {
        waiting = true;
        timer = setTimeout(computerMove, 400);
      }
    };
    draw();
    info(pvp ? "PvP. Turn: Padoru" : "vs AI. You are Padoru.");
  },
};

function startGame(gameName) {
  clearInterval(timer);
  clearTimeout(timer);
  G.onclick = G.onpointermove = null;
  control = () => {};
  score = 0;
  active = gameName;
  paused = gameEnded = false;
  showOverlay("");
  $("btnPause").textContent = "❚❚ Pause";
  $("gameList").hidden = true;
  $("gameView").hidden = false;
  $("combo").classList.remove("show");
  showRecord();
  info("");
  $("mode").hidden = gameName !== "tictactoe";
  $("dpad").hidden = !["tetris", "snake", "catcher"].includes(gameName);
  document
    .querySelectorAll("[data-game]")
    .forEach((b) => b.classList.toggle("selected", b.dataset.game === gameName));
  $('console').className = 'console' + ({tetris:' gameboy', snake:' nokia', catcher:' catcher'}[gameName] || '');
  $('btnStart').textContent = gameName === 'tetris' ? 'START' : 'Restart';
  $("guide").textContent = {
    tetris: "← → move · ↑ / A rotate · ↓ soft drop · Space / B hard drop · Shift / SELECT hold",
    snake: "Arrow keys or 2 4 6 8 to steer · edges wrap around",
    catcher: "← → or drag to move · catch 🎁 only, dodge the other items",
    memory: "Tap two cards to find a matching pair",
    tictactoe: "Tap a square to place your mark",
  }[gameName];
  games[gameName]();
}
document
  .querySelectorAll("[data-game]")
  .forEach((b) => (b.onclick = () => startGame(b.dataset.game)));
document.querySelectorAll("[data-dir]").forEach(
  (b) =>
    (b.onclick = () => {
      if (!paused && (b.dataset.dir !== "drop" || active === "tetris"))
        control(b.dataset.dir);
    }),
);
document.querySelectorAll("[data-mode]").forEach(
  (b) =>
    (b.onclick = () => {
      tttMode = b.dataset.mode;
      document
        .querySelectorAll("[data-mode]")
        .forEach((c) => c.classList.toggle("selected", c === b));
      startGame("tictactoe");
    }),
);
$("btnStart").onclick = () => active && startGame(active);
addEventListener("keydown", (e) => {
  if (paused || $("tab-game").hidden || $("gameView").hidden) return;
  const digit = {2:'up', 4:'left', 6:'right', 8:'down'}[e.key];
  if (digit && active === 'snake' && e.target.tagName !== 'INPUT') control(digit);
  const k = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down",
    " ": "drop",
    Shift: "hold",
  }[e.key];
  if (k && active && e.target.tagName !== "INPUT") {
    e.preventDefault();
    if ((k !== "drop" && k !== "hold") || active === "tetris") control(k);
  }
});
const awal = () => {
  backdrop();
  padoru(90, 90, 180);
  text("Pick a Padoru game!", 180, 370);
};
PADORU_IMG.complete ? awal() : (PADORU_IMG.onload = awal);

document.querySelectorAll("[data-tab]").forEach(
  (b) =>
    (b.onclick = () => {
      document
        .querySelectorAll("[data-tab]")
        .forEach((c) => c.classList.toggle("selected", c === b));
      document
        .querySelectorAll(".panel")
        .forEach((p) => (p.hidden = p.id !== "tab-" + b.dataset.tab));
      if (b.dataset.tab !== "game" && active) {
        clearInterval(timer);
        clearTimeout(timer);
        active = null;
        control = () => {};
        G.onclick = G.onpointermove = null;
        info("");
        $("mode").hidden = $("dpad").hidden = true;
        document
          .querySelectorAll("[data-game]")
          .forEach((c) => c.classList.remove("selected"));
        backdrop();
        padoru(90, 90, 180);
        text("Pick a Padoru game!", 180, 370);
      }
    }),
);
var sticker = sticker || [];
function drawSticker(s) {
  const m = $("mascot");
  if (s.kind === "mini")
    ctx.drawImage(
      m,
      s.x - 70,
      s.y - 77,
      140,
      (140 * m.naturalHeight) / m.naturalWidth,
    );
  else if (s.kind === "gift") {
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
    const content = (c) => {
      ctx.fillStyle = c;
      ctx.fill();
      ctx.stroke();
    };
    ctx.beginPath();
    ctx.moveTo(-70, 35);
    ctx.quadraticCurveTo(-20, -90, 75, -15);
    ctx.lineTo(45, 35);
    ctx.closePath();
    content("#e51c24");
    ctx.beginPath();
    ctx.roundRect(-82, 25, 145, 28, 14);
    content("#fff");
    ctx.beginPath();
    ctx.arc(76, -10, 18, 0, 7);
    content("#fff");
    ctx.restore();
  }
}
const point = (e) => {
  const r = $("canvas-wrap").getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) * 600) / r.width,
    y: ((e.clientY - r.top) * 600) / r.height,
  };
};
let drag = null;
document.querySelectorAll("[data-sticker]").forEach(
  (b) =>
    (b.onclick = () => {
      const n = sticker.length % 5;
      sticker.push({
        kind: b.dataset.sticker,
        x: 300 + n * 25,
        y: 300 + n * 25,
      });
      drawMeme();
    }),
);
$("removeSticker").onclick = () => {
  sticker.pop();
  drawMeme();
};
$("canvas-wrap").style.touchAction = "none";
$("canvas-wrap").onpointerdown = (e) => {
  const p = point(e);
  drag =
    [...sticker].reverse().find((s) => Math.hypot(s.x - p.x, s.y - p.y) < 90) ||
    null;
  if (drag) $("canvas-wrap").setPointerCapture(e.pointerId);
};
$("canvas-wrap").onpointermove = (e) => {
  if (drag) {
    Object.assign(drag, point(e));
    drawMeme();
  }
};
$("canvas-wrap").onpointerup = $("canvas-wrap").onpointercancel = () => (drag = null);
function countdown() {
  const s = new Date(),
    isChristmas = s.getMonth() === 11 && s.getDate() === 25;
  let t = new Date(s.getFullYear(), 11, 25);
  if (s >= t) t = new Date(s.getFullYear() + 1, 11, 25);
  const d = Math.floor((t - s) / 1000);
  $("countdown").textContent =
    (isChristmas ? "Merry Christmas! Next one in " : "") +
    `${Math.floor(d / 86400)} days ${Math.floor(d / 3600) % 24} hours ${Math.floor(d / 60) % 60} min ${d % 60} sec (Christmas ${t.getFullYear()})`;
}
countdown();
setInterval(countdown, 1000);
let crazy = null,
  colorAt = 0;
$("btnCrazy").onclick = () => {
  const b = $("btnCrazy");
  if (crazy) {
    crazy = null;
    document.body.classList.remove("disco");
  } else {
    crazy = true;
    document.body.classList.add("disco");
    if ($("btnMusic").title === "Play song") $("btnMusic").click();
  }
  b.classList.toggle("selected", !!crazy);
  $("mascot").classList.toggle("fast", !!crazy);
};
const cardCanvas = $("card").getContext("2d");
function lines(t, y, size, colors) {
  cardCanvas.font = `800 ${size}px system-ui`;
  cardCanvas.fillStyle = colors;
  cardCanvas.textAlign = "center";
  let b = "";
  for (const words of t.split(" ")) {
    if (b && cardCanvas.measureText(b + " " + words).width > 500) {
      cardCanvas.fillText(b, 300, y);
      b = words;
      y += size * 1.3;
    } else b = b ? b + " " + words : words;
  }
  cardCanvas.fillText(b, 300, y, 500);
}
function drawCard() {
  const m = $("mascot");
  cardCanvas.fillStyle = "#458026";
  cardCanvas.fillRect(0, 0, 600, 750);
  cardCanvas.fillStyle = "#fff";
  cardCanvas.fillRect(22, 22, 556, 706);
  cardCanvas.strokeStyle = "#e51c24";
  cardCanvas.lineWidth = 6;
  cardCanvas.strokeRect(38, 38, 524, 674);
  lines("Merry Christmas", 112, 54, "#e51c24");
  if ($("cardTo").value) lines("To: " + $("cardTo").value, 165, 30, "#57a332");
  const t = 340,
    l = (t * m.naturalWidth) / m.naturalHeight;
  if (m.naturalWidth) cardCanvas.drawImage(m, 300 - l / 2, 190, l, t);
  lines($("cardMessage").value, 575, 28, "#1c2320");
  if ($("cardFrom").value) lines("From: " + $("cardFrom").value, 690, 26, "#57a332");
}
["cardTo", "cardMessage", "cardFrom"].forEach((i) => ($(i).oninput = drawCard));
$("mascot").complete
  ? drawCard()
  : $("mascot").addEventListener("load", drawCard);
$("downloadCard").onclick = () => {
  const a = document.createElement("a");
  a.download = "padoru-card.png";
  a.href = $("card").toDataURL("image/png");
  a.click();
};
let audioCtx;
function tone(f1, f2, startGame, previous, kind) {
  const o = audioCtx.createOscillator(),
    v = audioCtx.createGain(),
    t = audioCtx.currentTime + startGame;
  o.type = kind;
  o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + previous);
  v.gain.setValueAtTime(kind === "sine" ? 0.25 : 0.1, t);
  v.gain.exponentialRampToValueAtTime(0.001, t + previous);
  o.connect(v).connect(audioCtx.destination);
  o.start(t);
  o.stop(t + previous);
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
const order = [0, 9, 6, 4, 2, 10, 7, 1, 11, 8, 5, 3];
const imageSource = (i) => `Picture/Gacha/${item[i][1]}.png`;
let data = { total: 0, e: 0, l: 0, m: 0, owned: {} };
try {
  data = { ...data, ...JSON.parse(localStorage.getItem("padorugacha")) };
} catch (e) {}
const rk = $("wheel").getContext("2d"),
  s12 = (Math.PI * 2) / 12;
order.forEach((id, i) => {
  const gbr = new Image(),
    paint = () => {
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
  paint();
  gbr.onload = paint;
  gbr.src = imageSource(id);
});
$("odds").innerHTML = R.map(
  (r) => `<span style="background:${r[1]}">${r[0]} ${r[2]}%</span>`,
).join("");
function renderGacha() {
  $("pity").textContent =
    `Guaranteed: Epic+ in ${10 - data.e}, Legendary+ in ${50 - data.l}, Mythic in ${150 - data.m} spins. Total: ${data.total}`;
  $("collection").innerHTML = item
    .map((x, i) => [x, i])
    .sort((a, b) => b[0][2] - a[0][2])
    .map(
      ([[icon, , r], i]) =>
        `<div style="border-color:${R[r][1]}"><img src="${imageSource(i)}" class="${data.owned[i] ? "" : "locked"}" alt="">${data.owned[i] ? icon : "???"}<br>${R[r][0]}${data.owned[i] ? " ×" + data.owned[i] : ""}</div>`,
    )
    .join("");
  $("ownedCount").textContent = `${Object.keys(data.owned).length}/12`;
}
function rollRarity() {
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
function celebrate(i, r, pulls) {
  const d = document.createElement("div");
  d.id = "celebration";
  d.style.setProperty("--w", R[r][1]);
  d.innerHTML = `<div><img src="${imageSource(i)}" alt=""><h3>${R[r][0].toUpperCase()}!</h3><p>Pulled after ${pulls} spins. Be proud!</p><button>Awesome</button></div>`;
  d.querySelector("button").onclick = () => d.remove();
  document.body.appendChild(d);
  padoruRain();
}
let angle = 0,
  spinning = false;
$("btnSpin").onclick = () => {
  if (spinning) return;
  spinning = true;
  $("btnSpin").disabled = true;
  $("wheelResult").textContent = "Spinning...";
  const r = rollRarity(),
    candidates = item.map((x, i) => i).filter((i) => item[i][2] === r),
    i = candidates[rnd(candidates.length)];
  const pulls = r === 4 ? data.m + 1 : data.l + 1;
  data.total++;
  data.e = r >= 2 ? 0 : data.e + 1;
  data.l = r >= 3 ? 0 : data.l + 1;
  data.m = r === 4 ? 0 : data.m + 1;
  data.owned[i] = (data.owned[i] || 0) + 1;
  try {
    localStorage.setItem("padorugacha", JSON.stringify(data));
  } catch (e) {}
  angle +=
    1800 + ((360 - (order.indexOf(i) + 0.5) * 30 - (angle % 360) + 360) % 360);
  $("wheel").style.transform = `rotate(${angle}deg)`;
  setTimeout(() => {
    spinning = false;
    $("btnSpin").disabled = false;
    renderGacha();
    $("wheelResult").textContent = `${item[i][0]} (${R[r][0]})`;
    $("wheelResult").style.color = R[r][1];
    if (!muted && r >= 2) {
      audioCtx = audioCtx || new AudioContext();
      audioCtx.resume();
      [523, 659, 784, 1047, 1319]
        .slice(0, r + 1)
        .forEach((f, k) => tone(f, f, k * 0.13, 0.35, "sine"));
    }
    if (r >= 3) celebrate(i, r, pulls);
  }, 3600);
};
renderGacha();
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
  const c = document.getElementById("snow"),
    x = c.getContext("2d");
  let w, h;
  const resize = () => {
    w = c.width = innerWidth;
    h = c.height = innerHeight;
  };
  resize();
  addEventListener("resize", resize);
  const flakes = Array.from({ length: (innerWidth < 640 ? 45 : 80) / (navigator.hardwareConcurrency <= 4 ? 2 : 1) }, () => ({
    x: Math.random(),
    y: Math.random(),
    d: Math.random() ** 2,
  }));
  let lastTime = 0;
  const moveCursor = (t) => {
    if (t - lastTime < 32) return requestAnimationFrame(moveCursor);
    const dt = Math.min((t - lastTime) / 1000, 0.05);
    lastTime = t;
    x.clearRect(0, 0, w, h);
    for (const b of flakes) {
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
    requestAnimationFrame(moveCursor);
  };
  requestAnimationFrame(moveCursor);
})();

$("select").onclick = () => { if (active === "tetris" && !paused) control("hold"); };
$("btnReset").onclick = () => ($("confirmReset").hidden = false);
$("btnCancel").onclick = () => ($("confirmReset").hidden = true);
$("btnConfirm").onclick = () => {
  try {
    localStorage.removeItem("padoru");
    localStorage.removeItem("padorugacha");
    localStorage.removeItem("padoruhigh");
  } catch (e) {}
  location.reload();
};

$("btnPause").onclick = () => setPaused(!paused);
$("overlayButton").onclick = () => (gameEnded ? startGame(active) : setPaused(false));
$("btnRestart").onclick = () => startGame(active);
$("btnBack").onclick = () => {
  clearInterval(timer);
  control = () => {};
  active = null;
  $("gameView").hidden = true;
  $("gameList").hidden = false;
};
$("menu").onclick = () => {
  const open = document.querySelector("header").classList.toggle("open");
  $("menu").setAttribute("aria-expanded", open);
};
document.querySelectorAll("[data-tab]").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelector("header").classList.remove("open");
    $("menu").setAttribute("aria-expanded", false);
    if (b.dataset.tab !== "game" && !$("gameView").hidden) $("btnBack").click();
  }),
);

const fireworks = $("fireworks"), fireworksCtx = fireworks.getContext("2d");
let sparks = [], partyEnd = 0, running = false, partyDone = "";
function isNewYearPeriod() {
  const s = new Date();
  return s.getMonth() === 0 && s.getDate() <= 5;
}
function resizeFireworks() {
  fireworks.width = innerWidth;
  fireworks.height = innerHeight;
}
addEventListener("resize", resizeFireworks);
resizeFireworks();
function startFireworks() {
  partyEnd = performance.now() + 15000;
  fireworks.classList.add("active");
  explode();
  explode();
  if (!running) {
    running = true;
    requestAnimationFrame(drawFireworks);
  }
}
function explode() {
  const x = fireworks.width * (0.1 + Math.random() * 0.8);
  const y = fireworks.height * (0.15 + Math.random() * 0.5);
  const colors = `hsl(${Math.random() * 360} 100% 65%)`;
  for (let i = 0; i < 110; i++) {
    const angle = (i / 110) * Math.PI * 2, speed = 0.6 + Math.random() * 2.2;
    sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, colors });
  }
}
function drawFireworks(t) {
  fireworksCtx.globalCompositeOperation = "destination-out";
  fireworksCtx.globalAlpha = 0.16;
  fireworksCtx.fillRect(0, 0, fireworks.width, fireworks.height);
  fireworksCtx.globalCompositeOperation = "source-over";
  if ((t < partyEnd || isNewYearPeriod()) && Math.random() < 0.025) explode();
  sparks = sparks.filter((q) => q.life > 0);
  for (const q of sparks) {
    q.x += q.vx;
    q.y += q.vy;
    q.vy += 0.012;
    q.life -= 0.006;
    fireworksCtx.globalAlpha = Math.max(q.life, 0);
    fireworksCtx.fillStyle = q.colors;
    fireworksCtx.beginPath();
    fireworksCtx.arc(q.x, q.y, 4, 0, 7);
    fireworksCtx.fill();
  }
  running = t < partyEnd || isNewYearPeriod() || sparks.length > 0;
  if (running) requestAnimationFrame(drawFireworks);
  else {
    fireworksCtx.clearRect(0, 0, fireworks.width, fireworks.height);
    fireworks.classList.remove("active");
  }
}
function updateNewYear() {
  if (isNewYearPeriod() && !running) startFireworks();
  const s = new Date(), year = s.getFullYear() + 1;
  const d = Math.floor((new Date(year, 0, 1) - s) / 1000);
  const awal = s.getMonth() === 0 && s.getDate() === 1;
  $("newYear").textContent = (awal ? "Happy New Year! Next one in " : "") +
    `${Math.floor(d / 86400)} days ${Math.floor(d / 3600) % 24} hours ${Math.floor(d / 60) % 60} min ${d % 60} sec (New Year ${year})`;
  const isMidnight = s.getHours() === 0 && s.getMinutes() === 0;
  if (isMidnight && (awal || (s.getMonth() === 11 && s.getDate() === 25)) && partyDone !== s.toDateString()) {
    partyDone = s.toDateString();
    startFireworks();
    checkGreeting();
  }
}
updateNewYear();
setInterval(updateNewYear, 1000);

const greetings = [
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
function showGreeting() {
  const shuffleText = (a) => a[rnd(a.length)];
  $("nyEmoji").textContent = shuffleText(["🎆", "🎇", "🎉", "🥳", "✨", "🎊", "🌟", "🍾"]);
  $("nyMessage").textContent = shuffleText(greetings);
  $("newYearPopup").hidden = false;
}
function checkGreeting() {
  const s = new Date(), year = String(s.getFullYear());
  if (s.getMonth() !== 0 || s.getDate() > 5) return;
  try {
    if (localStorage.getItem("padoruny") === year) return;
    localStorage.setItem("padoruny", year);
  } catch (e) {}
  showGreeting();
}
$("nyClose").onclick = () => ($("newYearPopup").hidden = true);
checkGreeting();
