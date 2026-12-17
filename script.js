
const screenContent = document.getElementById("screenContent");
const playButton = document.getElementById("playButton");
const nextButton = document.getElementById("nextButton");
const scheduleButton = document.getElementById("scheduleButton");

const videoTitle = document.getElementById("videoTitle");
const videoDescription = document.getElementById("videoDescription");

const videos = [
  {
    title: "Vídeo PlayStation Access",
    description: "PlayStation Access",
    id: "3o_rCP8rIV8"
  }
];

let currentVideo = 0;

function playVideo() {
  const video = videos[currentVideo];

  videoTitle.textContent = video.title;
  videoDescription.textContent = video.description;

  const iframe = document.createElement("iframe");

  iframe.src =
    "https://www.youtube.com/embed/" +
    video.id +
    "?rel=0&origin=https://teixeiraj95.github.io";

  iframe.title = video.title;
  iframe.allow =
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = "strict-origin-when-cross-origin";

  iframe.style.width = "100%";
  iframe.style.height = "100%";
  iframe.style.position = "absolute";
  iframe.style.inset = "0";
  iframe.style.border = "0";

  screenContent.innerHTML = "";
  screenContent.appendChild(iframe);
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

document.getElementById("startButton").addEventListener("click", playVideo);
playButton.addEventListener("click", playVideo);
nextButton.addEventListener("click", nextVideo);
scheduleButton.addEventListener("click", showSchedule);
