const cam = document.querySelector("#cam");
const camMsg = document.querySelector("#camMsg");
const shotCanvas = document.querySelector("#shotCanvas");
const strip = document.querySelector("#strip");
const thumbs = document.querySelector("#thumbs");
const timer = document.querySelector("#timer");

const enterBtn = document.querySelector("#enter");
const startBtn = document.querySelector("#start");
const takeBtn = document.querySelector("#take");
const autoBtn = document.querySelector("#auto");
const clearBtn = document.querySelector("#clear");
const downloadBtn = document.querySelector("#download");
const uploadInput = document.querySelector("#upload");

const colorInput = document.querySelector("#color");
const patternInput = document.querySelector("#pattern");
const sizeInput = document.querySelector("#size");
const opacityInput = document.querySelector("#opacity");
const captionBox = document.querySelector("#caption");
const filterInput = document.querySelector("#filter");

const photos = [];
let patternPhoto = null;
let busy = false;

const shotCtx = shotCanvas.getContext("2d");
const stripCtx = strip.getContext("2d");

function filter() {
  const list = {
    none: "none",
    bw: "grayscale(1) contrast(1.12)",
    "soft-bw": "grayscale(1) contrast(0.92) brightness(1.08)",
    sepia: "sepia(0.78) contrast(1.05) saturate(0.9)",
    vintage: "sepia(0.45) saturate(0.82) contrast(1.14) brightness(1.04)",
    warm: "sepia(0.18) saturate(1.22) brightness(1.04)",
    cool: "saturate(0.92) hue-rotate(184deg) brightness(1.03)",
    contrast: "contrast(1.34) saturate(1.08)",
  };

  return list[filterInput.value] || "none";
}

function cover(ctx, img, x, y, w, h) {
  const r = Math.max(w / img.width, h / img.height);
  const newW = img.width * r;
  const newH = img.height * r;
  const newX = x + (w - newW) / 2;
  const newY = y + (h - newH) / 2;
  ctx.drawImage(img, newX, newY, newW, newH);
}

function drawBg() {
  stripCtx.fillStyle = colorInput.value;
  stripCtx.fillRect(0, 0, strip.width, strip.height);

  if (!patternPhoto) return;

  const zoom = Number(sizeInput.value) / 100;
  const alpha = Number(opacityInput.value) / 100;
  const r = Math.max(strip.width / patternPhoto.width, strip.height / patternPhoto.height) * zoom;
  const w = patternPhoto.width * r;
  const h = patternPhoto.height * r;
  const x = (strip.width - w) / 2;
  const y = (strip.height - h) / 2;

  stripCtx.save();
  stripCtx.globalAlpha = alpha;
  stripCtx.drawImage(patternPhoto, x, y, w, h);
  stripCtx.restore();
}

function drawPhoto(img, x, y, w, h) {
  stripCtx.save();
  stripCtx.filter = filter();
  cover(stripCtx, img, x, y, w, h);
  stripCtx.restore();
}

function drawEmpty(x, y, w, h, i) {
  const colors = ["#fa889c", "#f0c85a", "#52a98f", "#5267aa"];
  const colors2 = ["#ffe1cf", "#e3f0f7", "#f8ded9", "#f4efc5"];
  const bg = stripCtx.createLinearGradient(x, y, x + w, y + h);

  bg.addColorStop(0, colors[i % 4]);
  bg.addColorStop(1, colors2[i % 4]);
  stripCtx.fillStyle = bg;
  stripCtx.fillRect(x, y, w, h);

  stripCtx.fillStyle = "rgba(255,255,255,0.72)";
  stripCtx.beginPath();
  stripCtx.arc(x + w * 0.68, y + h * 0.34, w * 0.16, 0, Math.PI * 2);
  stripCtx.fill();

  stripCtx.fillStyle = "rgba(31,29,27,0.18)";
  stripCtx.fillRect(x + w * 0.1, y + h * 0.7, w * 0.8, h * 0.1);
  stripCtx.fillRect(x + w * 0.2, y + h * 0.82, w * 0.6, h * 0.06);
}

function drawStrip() {
  const pad = 76;
  const gap = 48;
  const photoW = strip.width - pad * 2;
  const photoH = Math.round(photoW * 0.75);

  drawBg();

  stripCtx.fillStyle = "rgba(255,255,255,0.2)";
  stripCtx.fillRect(32, 32, strip.width - 64, strip.height - 64);

  for (let i = 0; i < 4; i += 1) {
    const x = pad;
    const y = pad + i * (photoH + gap);

    stripCtx.save();
    stripCtx.shadowColor = "rgba(0,0,0,0.18)";
    stripCtx.shadowBlur = 20;
    stripCtx.shadowOffsetY = 10;
    stripCtx.fillStyle = "#fff";
    stripCtx.fillRect(x - 10, y - 10, photoW + 20, photoH + 20);
    stripCtx.restore();

    if (photos[i]) {
      drawPhoto(photos[i], x, y, photoW, photoH);
    } else {
      drawEmpty(x, y, photoW, photoH, i);
    }
  }

  stripCtx.fillStyle = "rgba(31,29,27,0.82)";
  stripCtx.font = "700 54px Inter, sans-serif";
  stripCtx.textAlign = "center";
  stripCtx.fillText(captionBox.value || "summer booth", strip.width / 2, strip.height - 85);

  stripCtx.font = "500 28px Inter, sans-serif";
  stripCtx.fillStyle = "rgba(31,29,27,0.5)";
  stripCtx.fillText(new Date().toLocaleDateString("en-US"), strip.width / 2, strip.height - 44);
}

function showThumbs() {
  thumbs.innerHTML = "";

  photos.forEach((photo) => {
    const img = document.createElement("img");
    img.className = "thumb";
    img.src = photo.src;
    img.alt = "Taken photo";
    thumbs.append(img);
  });
}

function addPhoto(img) {
  if (photos.length === 4) photos.shift();
  photos.push(img);
  showThumbs();
  drawStrip();
}

function loadFile(file, done) {
  const reader = new FileReader();

  reader.onload = () => {
    const img = new Image();
    img.onload = () => done(img);
    img.src = reader.result;
  };

  reader.readAsDataURL(file);
}

async function startCam() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } },
    audio: false,
  });

  cam.srcObject = stream;
  await cam.play();
  camMsg.hidden = true;
  startBtn.querySelector("span:last-child").textContent = "Live";
}

function takePhoto() {
  if (!cam.srcObject || !cam.videoWidth) return;

  shotCanvas.width = cam.videoWidth;
  shotCanvas.height = cam.videoHeight;

  shotCtx.save();
  shotCtx.translate(shotCanvas.width, 0);
  shotCtx.scale(-1, 1);
  shotCtx.drawImage(cam, 0, 0, shotCanvas.width, shotCanvas.height);
  shotCtx.restore();

  const img = new Image();
  img.onload = () => addPhoto(img);
  img.src = shotCanvas.toDataURL("image/png");
}

function wait(ms) {
  return new Promise((done) => setTimeout(done, ms));
}

async function takeFour() {
  if (busy) return;
  if (!cam.srcObject) await startCam();

  busy = true;
  photos.length = 0;
  showThumbs();

  for (let i = 0; i < 4; i += 1) {
    timer.classList.add("show");

    for (let n = 3; n > 0; n -= 1) {
      timer.textContent = n;
      await wait(820);
    }

    timer.textContent = "";
    timer.classList.remove("show");
    takePhoto();
    await wait(450);
  }

  busy = false;
}

function cameraError() {
  camMsg.hidden = false;
  camMsg.querySelector("strong").textContent = "Camera could not start";
  camMsg.querySelector("span").textContent = "Please check your browser permissions and try again.";
}

enterBtn.addEventListener("click", () => {
  document.body.classList.add("opening");
  startCam().catch(cameraError);

  setTimeout(() => {
    document.body.classList.remove("closed");
    document.body.classList.add("inside");
  }, 780);
});

startBtn.addEventListener("click", () => startCam().catch(cameraError));
takeBtn.addEventListener("click", takePhoto);

autoBtn.addEventListener("click", () => {
  takeFour().catch(() => {
    busy = false;
    cameraError();
  });
});

clearBtn.addEventListener("click", () => {
  photos.length = 0;
  showThumbs();
  drawStrip();
});

downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "photo-booth.png";
  link.href = strip.toDataURL("image/png");
  link.click();
});

uploadInput.addEventListener("change", () => {
  const files = Array.from(uploadInput.files || []).slice(0, 4);
  files.forEach((file) => loadFile(file, addPhoto));
  uploadInput.value = "";
});

patternInput.addEventListener("change", () => {
  const file = patternInput.files?.[0];

  if (!file) {
    patternPhoto = null;
    drawStrip();
    return;
  }

  loadFile(file, (img) => {
    patternPhoto = img;
    drawStrip();
  });
});

[colorInput, sizeInput, opacityInput, captionBox, filterInput].forEach((input) => {
  input.addEventListener("input", drawStrip);
});

filterInput.addEventListener("input", () => {
  cam.style.filter = filter();
});

cam.style.filter = filter();
drawStrip();
