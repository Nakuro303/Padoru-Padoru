const fillSlider = () => $("mpSeek").style.setProperty("--fill", `${$("mpSeek").value}%`);
const formatTime = (d) => `${Math.floor(d / 60)}:${String(Math.floor(d % 60)).padStart(2, "0")}`;
player.ontimeupdate = player.onloadedmetadata = () => {
  const previous = player.duration || 0;
  $("mpSeek").value = previous ? (player.currentTime / previous) * 100 : 0;
  $("mpCurrent").textContent = formatTime(player.currentTime);
  $("mpTotal").textContent = formatTime(previous);
  fillSlider();
};
$("mpSeek").oninput = () => {
  fillSlider();
  if (player.duration) player.currentTime = ($("mpSeek").value / 100) * player.duration;
};
$("mpPlay").onclick = () => $("btnMusic").click();
const skipTrack = (dir) => {
  wantsPlay = true;
  changeTrack(dir);
  if (videoSound) setVideoSound(false);
  else playMusic();
};
$("mpNext").onclick = () => skipTrack(1);
$("mpPrev").onclick = () => skipTrack(-1);
$("mpShuffle").onclick = () => {
  shuffleOn = !shuffleOn;
  if (shuffleOn) buildQueue();
  $("mpShuffle").classList.toggle("enabled", shuffleOn);
  $("mpShuffle").setAttribute("aria-pressed", shuffleOn);
};
$("mpRepeat").onclick = () => {
  repeatMode = { all: "one", one: "off", off: "all" }[repeatMode];
  $("mpRepeat").classList.toggle("enabled", repeatMode !== "off");
  $("mpRepeat").querySelector("b").textContent = repeatMode === "one" ? "1" : "";
  $("mpRepeat").setAttribute("aria-label", `Repeat ${repeatMode}`);
};

const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
const trail = document.createElement("img");
trail.id = "trail";
trail.alt = "";
trail.src = "Picture/icon.png";
trail.hidden = true;
document.body.appendChild(trail);
let following = true;
$("btnCursor").onclick = () => {
  following = !following;
  $("btnCursor").classList.toggle("active", following);
  $("btnCursor").setAttribute("aria-pressed", following);
  if (!following) trail.hidden = true;
};
let targetX = 0, targetY = 0, x = 0, y = 0, chaseId = 0, lastTime = 0;
const offset = 22;
const follow = (t) => {
  const k = 1 - Math.exp(-Math.min(t - lastTime, 50) / 60);
  lastTime = t;
  x += (targetX - x) * k;
  y += (targetY - y) * k;
  trail.style.transform = `translate3d(${x}px,${y}px,0)`;
  chaseId = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.5 ? requestAnimationFrame(follow) : 0;
};
const moveCursor = (e) => {
  if (!following || !mouse || e.pointerType === "touch") return;
  targetX = e.clientX + offset;
  targetY = e.clientY + offset;
  if (trail.hidden) {
    x = targetX;
    y = targetY;
    trail.style.transform = `translate3d(${x}px,${y}px,0)`;
    trail.hidden = false;
  }
  if (!chaseId) {
    lastTime = performance.now();
    chaseId = requestAnimationFrame(follow);
  }
};
addEventListener("pointermove", moveCursor, { passive: true });
document.documentElement.addEventListener("mouseleave", () => (trail.hidden = true));
addEventListener("pointerdown", (e) => {
  if (!following || (mouse && e.pointerType !== "touch")) return;
  for (let i = 0; i < 6; i++) {
    const p = document.createElement("img");
    p.src = "Picture/icon.png";
    p.alt = "";
    p.className = "splash";
    p.style.left = `${e.clientX - 14}px`;
    p.style.top = `${e.clientY - 14}px`;
    p.style.setProperty("--x", `${Math.cos((i * Math.PI) / 3) * 55}px`);
    p.style.setProperty("--y", `${Math.sin((i * Math.PI) / 3) * 55}px`);
    p.onanimationend = () => p.remove();
    document.body.appendChild(p);
  }
});

const festive = document.createElement("div");
festive.id = "festive";
festive.setAttribute("aria-hidden", "true");
document.body.appendChild(festive);
const festiveItems = ["🎄", "🎁", "⛄", "🎅", "🔔", "🦌", "⭐", "🍪"];
let spawner = null, counter = 0;
function dropItem() {
  if (document.hidden) return;
  const faller = document.createElement("div");
  const draw = ++counter % 3 === 0;
  const item = document.createElement(draw ? "img" : "span");
  if (draw) {
    item.src = "Picture/icon.png";
    item.alt = "";
  } else item.textContent = festiveItems[counter % festiveItems.length];
  faller.style.left = `${Math.random() * 94}%`;
  faller.style.animationDuration = `${3 + Math.random() * 2.5}s`;
  item.style.animationDuration = `${5 + Math.random() * 5}s`;
  faller.onanimationend = (e) => {
    if (e.target === faller) faller.remove();
  };
  faller.appendChild(item);
  festive.appendChild(faller);
}
$("btnCrazy").addEventListener("click", () => {
  clearInterval(spawner);
  if (document.body.classList.contains("disco")) spawner = setInterval(dropItem, innerWidth < 640 ? 220 : 130);
});

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const dance = $("mascot").animate(
    [{ transform: "rotate(-8deg)" }, { transform: "rotate(8deg) translateY(-10px)" }],
    { duration: 500, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
  );
  let speed = 1, rampId = 0;
  $("btnCrazy").addEventListener("click", () => {
    const awal = speed;
    const targetRate = document.body.classList.contains("disco") ? 2.8 : 1;
    const startedAt = performance.now();
    cancelAnimationFrame(rampId);
    const rampStep = (t) => {
      const k = Math.min(Math.max((t - startedAt) / 1200, 0), 1);
      speed = awal + (targetRate - awal) * k * k * (3 - 2 * k);
      dance.updatePlaybackRate(speed);
      if (k < 1) rampId = requestAnimationFrame(rampStep);
    };
    rampId = requestAnimationFrame(rampStep);
  });
}

new IntersectionObserver(([entry]) => {
  const v = $("video");
  if (entry.isIntersecting) v.play().catch(() => {});
  else if (!videoSound) v.pause();
}).observe($("video"));
