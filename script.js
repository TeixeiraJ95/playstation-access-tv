
const screenContent = document.getElementById("screenContent");
const playButton = document.getElementById("playButton");
const nextButton = document.getElementById("nextButton");
const scheduleButton = document.getElementById("scheduleButton");

const videoTitle = document.getElementById("videoTitle");
const videoDescription = document.getElementById("videoDescription");

const navButtons = document.querySelectorAll(".nav-button");
const tabContents = document.querySelectorAll(".tab-content");

const channelFeed =
  "https://www.youtube.com/feeds/videos.xml?channel_id=UC6yzV_xgKn8r77FkcmZyMSg";

const feedProxy = "https://proxy.cors.dev/";

let player = null;
let apiReady = false;
let startRequested = false;
let videos = [];
let shuffledVideos = [];
let lastVideoId = null;

// NAVEGAÇÃO ENTRE SEPARADORES

function showTab(tabName) {
  tabContents.forEach((tab) => {
    tab.classList.remove("active");
  });

  navButtons.forEach((button) => {
    button.classList.remove("active");
  });

  const selectedTab = document.getElementById(tabName);

  const selectedButton = document.querySelector(
    '.nav-button[data-tab="' + tabName + '"]'
  );

  if (selectedTab) {
    selectedTab.classList.add("active");
  }

  if (selectedButton) {
    selectedButton.classList.add("active");
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

navButtons.forEach((button) => {
  button.addEventListener("click", function () {
    const tabName = this.getAttribute("data-tab");
    showTab(tabName);
  });
});

// YOUTUBE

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

async function loadChannelVideos() {
  videoDescription.textContent = "A procurar vídeos do canal...";

  try {
    const response = await fetch(feedProxy + channelFeed, {
      credentials: "omit"
    });

    if (!response.ok) {
      throw new Error("Não foi possível aceder ao feed.");
    }

    const xmlText = await response.text();

    const xml = new DOMParser().parseFromString(
      xmlText,
      "application/xml"
    );

    if (xml.querySelector("parsererror")) {
      throw new Error("O feed recebido não é válido.");
    }

    const entries = Array.from(xml.querySelectorAll("entry"));

    videos = entries.map((entry) => {
      const idElement = entry.getElementsByTagName("yt:videoId")[0];
      const titleElement = entry.querySelector("title");

      return {
        id: idElement ? idElement.textContent.trim() : "",
        title: titleElement ? titleElement.textContent.trim() : ""
      };
    }).filter(video => video.id && video.title);

    if (videos.length === 0) {
      throw new Error("Não foram encontrados vídeos.");
    }

    shuffledVideos = [];
    lastVideoId = null;

    videoDescription.textContent =
      videos.length + " vídeos encontrados. A iniciar emissão...";

    playRandomVideo();

  } catch (error) {
    videoDescription.textContent =
      "Erro ao carregar vídeos: " + error.message;
  }
}

function shuffleVideos() {
  shuffledVideos = [...videos];

  for (let i = shuffledVideos.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffledVideos[i], shuffledVideos[j]] =
      [shuffledVideos[j], shuffledVideos[i]];
  }

  if (
    shuffledVideos.length > 1 &&
    shuffledVideos[0].id === lastVideoId
  ) {
    [shuffledVideos[0], shuffledVideos[1]] =
      [shuffledVideos[1], shuffledVideos[0]];
  }
}

function playRandomVideo() {
  if (!player || videos.length === 0) return;

  if (shuffledVideos.length === 0) {
    shuffleVideos();
  }

  const video = shuffledVideos.shift();

  if (!video) return;

  lastVideoId = video.id;

  videoTitle.textContent = video.title;
  videoDescription.textContent = "Emissão PlayStation Access.";

  player.loadVideoById(video.id);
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
      onReady: function () {
        loadChannelVideos();
      },

      onStateChange: function (event) {
        if (event.data === YT.PlayerState.ENDED) {
          playRandomVideo();
        }
      },

      onError: function (event) {
        videoDescription.textContent =
          "O YouTube não conseguiu reproduzir este vídeo. A tentar outro...";

        if (videos.length > 1) {
          setTimeout(playRandomVideo, 1500);
        }
      }
    }
  });
}

function playVideo() {
  if (player) {
    player.playVideo();
    return;
  }

  startRequested = true;

  videoTitle.textContent = "PlayStation Access TV";
  videoDescription.textContent = "A preparar a televisão...";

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

function nextVideo() {
  if (videos.length > 0 && player) {
    playRandomVideo();
  } else {
    videoDescription.textContent =
      "A lista de vídeos ainda está a carregar.";
  }
}

function showSchedule() {
  document.getElementById("schedule").scrollIntoView({
    behavior: "smooth"
  });
}

// BOTÕES DA TELEVISÃO

document.getElementById("startButton").addEventListener("click", playVideo);
playButton.addEventListener("click", playVideo);
nextButton.addEventListener("click", nextVideo);
scheduleButton.addEventListener("click", showSchedule);
