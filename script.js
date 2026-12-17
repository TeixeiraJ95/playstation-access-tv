
const screenContent = document.getElementById("screenContent");
const playButton = document.getElementById("playButton");
const nextButton = document.getElementById("nextButton");
const scheduleButton = document.getElementById("scheduleButton");

const videoTitle = document.getElementById("videoTitle");
const videoDescription = document.getElementById("videoDescription");

// Lista de todos os carregamentos do canal PlayStation Access
const uploadsPlaylist = "UU6yzV_xgKn8r77FkcmZyMSg";

let player = null;
let apiReady = false;
let startRequested = false;
let shuffleConfigured = false;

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
  videoDescription.textContent = "A preparar emissão aleatória...";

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
      origin: window.location.origin
    },

    events: {
      onReady: function (event) {
        videoDescription.textContent =
          "A carregar os vídeos do canal...";

        event.target.loadPlaylist({
          listType: "playlist",
          list: uploadsPlaylist,
          index: 0
        });
      },

      onStateChange: function (event) {
        // Quando a lista estiver carregada,
        // activar o modo aleatório.
        if (
          event.data === YT.PlayerState.CUED &&
          !shuffleConfigured
        ) {
          shuffleConfigured = true;

          event.target.setShuffle(true);
          event.target.setLoop(true);

          // Avançar para um vídeo da ordem aleatória.
          event.target.nextVideo();
        }

        if (event.data === YT.PlayerState.PLAYING) {
          const info = event.target.getVideoData();

          videoTitle.textContent =
            info.title || "PlayStation Access";

          videoDescription.textContent =
            "Emissão aleatória do canal oficial.";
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
