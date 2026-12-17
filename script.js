
const screenContent = document.getElementById("screenContent");
const startButton = document.getElementById("startButton");
const playButton = document.getElementById("playButton");
const nextButton = document.getElementById("nextButton");
const scheduleButton = document.getElementById("scheduleButton");

const videoTitle = document.getElementById("videoTitle");
const videoDescription = document.getElementById("videoDescription");

const videos = [
  {
    title: "PlayStation Access",
    description: "Bem-vindo à tua televisão PlayStation.",
    id: "jfKfPfyJRdk"
  }
];

let currentVideo = 0;
let televisionOn = false;

function showWelcome() {
  screenContent.innerHTML = `
    <div class="welcome">
      <div class="ps-logo">PS</div>
      <h1>PLAYSTATION ACCESS</h1>
      <p>YOUR HOME FOR PLAYSTATION</p>
      <button id="startButton">LIGAR A TELEVISÃO</button>
    </div>
  `;

  document.getElementById("startButton").addEventListener("click", startTV);
}

function startTV() {
  televisionOn = true;
  playVideo();
}

function playVideo() {
  if (!televisionOn) {
    startTV();
    return;
  }

  const video = videos[currentVideo];

  videoTitle.textContent = video.title;
  videoDescription.textContent = video.description;

  screenContent.innerHTML = `
    <iframe
      src="https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0"
      title="${video.title}"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen>
    </iframe>
  `;
}

function nextVideo() {
  currentVideo = (currentVideo + 1) % videos.length;
  playVideo();
}

function showSchedule() {
  document.getElementById("schedule").scrollIntoView({
    behavior: "smooth"
  });
}

startButton.addEventListener("click", startTV);
playButton.addEventListener("click", playVideo);
nextButton.addEventListener("click", nextVideo);
scheduleButton.addEventListener("click", showSchedule);

showWelcome();
