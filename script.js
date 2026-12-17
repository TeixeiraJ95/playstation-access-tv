
const screenContent = document.getElementById("screenContent");
const playButton = document.getElementById("playButton");
const nextButton = document.getElementById("nextButton");
const scheduleButton = document.getElementById("scheduleButton");

const videoTitle = document.getElementById("videoTitle");
const videoDescription = document.getElementById("videoDescription");

const videos = [
  {
    title: "The Games That Made Us Who We Are",
    description: "PlayStation Access",
    id: "oLRCbiko14w"
  }
];

let currentVideo = 0;
let televisionOn = false;

function playVideo() {
  televisionOn = true;

  const video = videos[currentVideo];

  videoTitle.textContent = video.title;
  videoDescription.textContent = video.description;

  screenContent.innerHTML = `
    <iframe
      src="https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0"
      title="${video.title}"
      style="width:100%;height:100%;position:absolute;inset:0;border:0;"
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

function startTV() {
  playVideo();
}

document.getElementById("startButton").addEventListener("click", startTV);
playButton.addEventListener("click", playVideo);
nextButton.addEventListener("click", nextVideo);
scheduleButton.addEventListener("click", showSchedule);
