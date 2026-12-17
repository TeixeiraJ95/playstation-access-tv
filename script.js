
const screenContent = document.getElementById("screenContent");
const playButton = document.getElementById("playButton");
const nextButton = document.getElementById("nextButton");
const scheduleButton = document.getElementById("scheduleButton");

const videoTitle = document.getElementById("videoTitle");
const videoDescription = document.getElementById("videoDescription");

// Lista de carregamentos do canal oficial PlayStation Access
const uploadsPlaylist = "UU6yzV_xgKn8r77FkcmZyMSg";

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

  videoTitle.textContent = "PlayStation Access TV";
  videoDescription.textContent = "A emitir vídeos em modo aleatório.";

  if (player) {
    player.playVideo();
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

  player = new YT.Player("youtube-player", {
    width: "100%",
    height: "100%",

    playerVars: {
      autoplay: 1,
      controls: 1,
      rel: 0,
      listType: "playlist",
      list: uploadsPlaylist,
      origin: window.location.origin
    },

    events: {
      onReady: function (event) {
        event.target.setShuffle(true);
        event.target.setLoop(true);
        event.target.playVideo();
      },

      onStateChange: function (event) {
        if (event.data === YT.PlayerState.PLAYING) {
          const info = event.target.getVideoData();

          videoTitle.textContent =
            info.title || "PlayStation Access";

          videoDescription.textContent =
            "Emissão aleatória do canal oficial PlayStation Access.";
        }
      },

      onError: function (event) {
        videoDescription.textContent =
          "Erro do YouTube: " + event.data;
      }
    }
  });
}

function nextVideo() {
  if (player) {
    player.nextVideo();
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
