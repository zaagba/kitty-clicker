
console.log("hello!");

const spawnBtn = document.getElementById("spawn-btn");
const catContainer = document.getElementById("cat-container");

const linkin = document.getElementById("linkin-audio");
const middleeast = document.getElementById("middleeast-audio");
const sounds = [middleeast];

spawnBtn.addEventListener("click", async () => {
  playRandomSound();

  let name = window.prompt("Will you name them?");
  if (name === null) {
    name = "";
  }
  for (let i = 0; i < 10; i++) {
  try {
    const res = await fetch("/api/cats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });

    if (!res.ok) {
      console.error("Failed to spawn cat:", await res.text());
      return;
    }

    const cat = await res.json();
    spawnCatImage(cat);
  } catch (err) {
    console.error("Error talking to server:", err);
  }}
  cats.forEach(spawnCatImage);
});

function playRandomSound() {
  const chosen = sounds[Math.floor(Math.random() * sounds.length)];
  sounds.forEach((s) => {
    try {
      s.pause();
      s.currentTime = 0;
    } catch (_) {}
  });
  chosen
    .play()
    .catch((e) => console.warn("Audio play failed (browser autoplay rules?):", e));
}

function spawnCatImage(cat) {
  const img = document.createElement("img");
  img.src = cat.imageUrl;
  img.alt = cat.name;
  img.className = "kitty";
  img.title = cat.name;

  randomPosition(img);

  // randomize animation speeds a bit
  const bounceDur = 0.4 + Math.random() * 0.8; // 0.4-1.2s
  const spinDur = 0.4 + Math.random() * 0.9;
  img.style.animationDuration = `${bounceDur}s, ${spinDur}s`;

  catContainer.appendChild(img);

  // periodically teleport + re-jitter transform/filters
  const teleportInterval = 120 + Math.random() * 200; // ms
  const intervalId = setInterval(() => {
    if (!document.body.contains(img)) {
      clearInterval(intervalId);
      return;
    }
    randomPosition(img);
    randomJank(img);
  }, teleportInterval);

  // occasional mega-glitch class toggle
  setInterval(() => {
    if (!document.body.contains(img)) return;
    if (Math.random() < 0.3) {
      img.classList.add("glitch");
      setTimeout(() => img.classList.remove("glitch"), 350);
    }
  }, 700 + Math.random() * 1300);
}

function randomPosition(el) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const size = 130;

  const maxX = Math.max(0, vw - size);
  const maxY = Math.max(0, vh - size);

  const x = Math.random() * maxX;
  const y = Math.random() * maxY;

  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
}

function randomJank(el) {
  const scale = 0.6 + Math.random() * 2.0;
  const rotate = Math.random() * 720 - 360;
  const skewX = Math.random() * 40 - 20;
  const skewY = Math.random() * 40 - 20;

  el.style.transform = `scale(${scale}) rotate(${rotate}deg) skew(${skewX}deg, ${skewY}deg)`;

  const hue = Math.floor(Math.random() * 360);
  const contrast = 1 + Math.random() * 4;
  const sat = 1 + Math.random() * 6;
  const blur = Math.random() < 0.3 ? Math.random() * 3 : 0;

 //  el.style.filter = `hue-rotate(${hue}deg) contrast(${contrast}) saturate(${sat}) blur(${blur}px)`;
}
