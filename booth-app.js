const video = document.querySelector("#cam");
const cameraMessage = document.querySelector("#camMsg");
const photoCanvas = document.querySelector("#shotCanvas");
const photoList = document.querySelector("#thumbs");
const timer = document.querySelector("#timer");

const cameraButton = document.querySelector("#start");
const photoButton = document.querySelector("#take");
const fourPhotosButton = document.querySelector("#auto");
const clearButton = document.querySelector("#clear");
const upload = document.querySelector("#upload");

const photos = [];
const canvas = photoCanvas.getContext("2d");
let takingPhotos = false;

function showPhotos() {
  photoList.innerHTML = "";

  photos.forEach((photo) => {
    const image = document.createElement("img");
    image.className = "thumb";
    image.src = photo.src;
    image.alt = "Taken photo";
    photoList.append(image);
  });
}

function addPhoto(image) {
  if (photos.length === 4) photos.shift();
  photos.push(image);
  showPhotos();
}

function loadPhoto(file) {
  const reader = new FileReader();

  reader.onload = () => {
    const image = new Image();
    image.onload = () => addPhoto(image);
    image.src = reader.result;
  };

  reader.readAsDataURL(file);
}

async function startCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } },
    audio: false,
  });

  video.srcObject = stream;
  await video.play();
  cameraMessage.hidden = true;
  cameraButton.querySelector("span:last-child").textContent = "Live";
}

function takePhoto() {
  if (!video.srcObject || !video.videoWidth) return;

  photoCanvas.width = video.videoWidth;
  photoCanvas.height = video.videoHeight;

  canvas.save();
  canvas.translate(photoCanvas.width, 0);
  canvas.scale(-1, 1);
  canvas.drawImage(video, 0, 0, photoCanvas.width, photoCanvas.height);
  canvas.restore();

  const image = new Image();
  image.onload = () => addPhoto(image);
  image.src = photoCanvas.toDataURL("image/png");
}

function wait(milliseconds) {
  return new Promise((done) => setTimeout(done, milliseconds));
}

async function takeFourPhotos() {
  if (takingPhotos) return;
  if (!video.srcObject) await startCamera();

  takingPhotos = true;
  photos.length = 0;
  showPhotos();

  for (let photoNumber = 0; photoNumber < 4; photoNumber += 1) {
    timer.classList.add("show");

    for (let second = 3; second > 0; second -= 1) {
      timer.textContent = second;
      await wait(820);
    }

    timer.textContent = "";
    timer.classList.remove("show");
    takePhoto();
    await wait(450);
  }

  takingPhotos = false;
}

function showCameraError() {
  cameraMessage.hidden = false;
  cameraMessage.querySelector("strong").textContent = "Camera could not start";
  cameraMessage.querySelector("span").textContent = "Please check your browser permissions and try again.";
}

cameraButton.addEventListener("click", () => startCamera().catch(showCameraError));
photoButton.addEventListener("click", takePhoto);

fourPhotosButton.addEventListener("click", () => {
  takeFourPhotos().catch(() => {
    takingPhotos = false;
    showCameraError();
  });
});

clearButton.addEventListener("click", () => {
  photos.length = 0;
  showPhotos();
});

upload.addEventListener("change", () => {
  Array.from(upload.files || []).slice(0, 4).forEach(loadPhoto);
  upload.value = "";
});
