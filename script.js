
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
let player = null;
let apiReady = false;
let startRequested = false;

function loadYouTubeAPI() {
  if (window.YT && window.YT.Player) {
    apiReady = true;
    createPlayer();
    return;
  }

  if (document.getElementById("youtube-api")) return;

  const tag = document.createElement("script");
  tag.id = "youtube-api";
  tag.src = "https://www.youtube.com/iframe_api";

  document.head.appendChild(tag);
}

window.onYouTubeIframeAPIReady = function () {
  apiReady = true;

  if (startRequested) {
    createPlayer();
  }
};

function playVideo() {
  startRequested = true;

  const video = videos[currentVideo];

  videoTitle.textContent = video.title;
  videoDescription.textContent = video.description;

  if (player && player.loadVideoById) {
    player.loadVideoById(video.id);
    return;
  }

  screenContent.innerHTML = `
    <div id="youtube-player"
      style="position:absolute;inset:0;width:100%;height:100%;">
    </div>
  `;

  if (apiReady) {
    createPlayer();
  } else {
    loadYouTubeAPI();
  }
}

function createPlayer() {
  if (!startRequested || player) return;

  const video = videos[currentVideo];

  player = new YT.Player("youtube-player", {
    width: "100%",
    height: "100%",
    videoId: video.id,

    playerVars: {
      autoplay: 1,
      controls: 1,
      rel: 0,
      origin: window.location.origin
    },

    events: {
      onReady: function (event) {
        event.target.playVideo();
      },

      onStateChange: function (event) {
        if (event.data === YT.PlayerState.ENDED) {
          nextVideo();
        }
      },

      onError: function () {
        videoDescription.textContent =
          "Este vídeo não pode ser reproduzido. Experimenta outro vídeo.";
      }
    }
  });
}

function nextVideo() {
  currentVideo = (currentVideo + 1) % videos.length;

  const video = videos[currentVideo];

  videoTitle.textContent = video.title;
  videoDescription.textContent = video.description;

  if (player && player.loadVideoById) {
    player.loadVideoById(video.id);
  } else {
    playVideo();
  }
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
