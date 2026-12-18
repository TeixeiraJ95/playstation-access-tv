
const screenContent = document.getElementById("screenContent");
const playButton = document.getElementById("playButton");
const nextButton = document.getElementById("nextButton");
const scheduleButton = document.getElementById("scheduleButton");

const videoTitle = document.getElementById("videoTitle");
const videoDescription = document.getElementById("videoDescription");

const channelFeed =
  "https://www.youtube.com/feeds/videos.xml?channel_id=UC6yzV_xgKn8r77FkcmZyMSg";

const feedProxy = "https://proxy.cors.dev/";

let player = null;
let apiReady = false;
let startRequested = false;

let videos = [];
let shuffledVideos = [];
let lastVideoId = null;

let catalog = null;

let playlistQueue = [];
let playlistIndex = 0;
let playlistMode = false;

let pendingVideo = null;

// --------------------------------------------------
// NAVEGAÇÃO ENTRE SEPARADORES
// --------------------------------------------------

function showTab(tabName) {
  document.querySelectorAll(".tab-content").forEach((tab) => {
    tab.classList.remove("active");
  });

  document.querySelectorAll(".nav-button").forEach((button) => {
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

document.addEventListener("click", function (event) {
  const button = event.target.closest(".nav-button");

  if (!button) return;

  const tabName = button.getAttribute("data-tab");

  if (tabName) {
    showTab(tabName);
  }
});

// --------------------------------------------------
// YOUTUBE API
// --------------------------------------------------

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

// --------------------------------------------------
// CATÁLOGO COMPLETO
// --------------------------------------------------

async function loadCatalog() {
  const playlistsStatus = document.getElementById("playlistsStatus");
  const archiveStatus = document.getElementById("archiveStatus");

  try {
    const response = await fetch("catalog.json");

    if (!response.ok) {
      throw new Error("Não foi possível carregar catalog.json.");
    }

    catalog = await response.json();

    renderPlaylists();
    renderArchive();

  } catch (error) {
    console.error("Erro no catálogo:", error);

    if (playlistsStatus) {
      playlistsStatus.textContent =
        "Não foi possível carregar as listas de reprodução.";
    }

    if (archiveStatus) {
      archiveStatus.textContent =
        "Não foi possível carregar o arquivo de vídeos.";
    }
  }
}

// --------------------------------------------------
// CRIAR CARTÕES DE VÍDEO
// --------------------------------------------------

function createVideoCard(video) {
  const card = document.createElement("article");
  card.className = "video-card";

  const thumbnail = document.createElement("img");

  thumbnail.className = "video-thumbnail";
  thumbnail.src =
    video.thumbnail ||
    "https://i.ytimg.com/vi/" + video.id + "/hqdefault.jpg";

  thumbnail.alt = video.title;
  thumbnail.loading = "lazy";

  const info = document.createElement("div");
  info.className = "video-info";

  const title = document.createElement("h3");
  title.textContent = video.title;

  const date = document.createElement("p");
  date.className = "video-date";

  if (video.publishedAt) {
    date.textContent = new Date(
      video.publishedAt
    ).toLocaleDateString("pt-PT");
  }

  const actions = document.createElement("div");
  actions.className = "video-actions";

  const button = document.createElement("button");
  button.textContent = "▶ REPRODUZIR";

  button.addEventListener("click", function () {
    playSelectedVideo(video);
  });

  actions.appendChild(button);

  info.appendChild(title);
  info.appendChild(date);
  info.appendChild(actions);

  card.appendChild(thumbnail);
  card.appendChild(info);

  return card;
}

// --------------------------------------------------
// LISTAS DE REPRODUÇÃO
// --------------------------------------------------

function renderPlaylists() {
  const navigation = document.getElementById("playlistNavigation");
  const container = document.getElementById("playlistsContainer");
  const status = document.getElementById("playlistsStatus");

  if (!navigation || !container || !catalog) return;

  navigation.innerHTML = "";
  container.innerHTML = "";

  const playlists = catalog.playlists || [];

  if (status) {
    status.textContent =
      playlists.length + " listas de reprodução encontradas.";
  }

  if (playlists.length === 0) {
    container.textContent =
      "Não foram encontradas listas de reprodução.";
    return;
  }

  playlists.forEach((playlist, index) => {
    const button = document.createElement("button");

    button.className = "playlist-tab-button";
    button.textContent = playlist.title;

    button.addEventListener("click", function () {
      showPlaylist(index);
    });

    navigation.appendChild(button);
  });

  showPlaylist(0);
}

function showPlaylist(index) {
  if (!catalog || !catalog.playlists) return;

  const playlists = catalog.playlists;
  const playlist = playlists[index];

  if (!playlist) return;

  const navigation = document.getElementById("playlistNavigation");
  const container = document.getElementById("playlistsContainer");

  navigation.querySelectorAll("button").forEach((button, i) => {
    button.classList.toggle("active", i === index);
  });

  container.innerHTML = "";

  const heading = document.createElement("h2");
  heading.className = "playlist-heading";
  heading.textContent = playlist.title;

  const description = document.createElement("p");
  description.className = "library-description";
  description.textContent =
    playlist.description || "Lista de reprodução PlayStation Access.";

  const playlistVideos = [...(playlist.videos || [])].sort((a, b) => {
    return new Date(a.publishedAt) - new Date(b.publishedAt);
  });

  const playAllButton = document.createElement("button");
  playAllButton.className = "play-all-button";
  playAllButton.textContent = "▶ REPRODUZIR LISTA COMPLETA";

  playAllButton.addEventListener("click", function () {
    playPlaylist(playlistVideos, 0);
  });

  const count = document.createElement("p");
  count.className = "video-count";
  count.textContent =
    playlistVideos.length + " vídeos · Do mais antigo ao mais recente";

  container.appendChild(heading);
  container.appendChild(description);
  container.appendChild(playAllButton);
  container.appendChild(count);

  const grid = document.createElement("div");
  grid.className = "library-grid";

  playlistVideos.forEach((video) => {
    grid.appendChild(createVideoCard(video));
  });

  container.appendChild(grid);
}

// --------------------------------------------------
// ARQUIVO POR ANO E MÊS
// --------------------------------------------------

function renderArchive() {
  const navigation = document.getElementById("archiveNavigation");
  const container = document.getElementById("archiveContainer");
  const status = document.getElementById("archiveStatus");

  if (!navigation || !container || !catalog) return;

  navigation.innerHTML = "";
  container.innerHTML = "";

  const archive = [...(catalog.archive || [])].sort((a, b) => {
    return new Date(a.publishedAt) - new Date(b.publishedAt);
  });

  if (status) {
    status.textContent =
      archive.length + " vídeos encontrados no arquivo.";
  }

  if (archive.length === 0) {
    container.textContent = "Não foram encontrados vídeos no arquivo.";
    return;
  }

  const grouped = {};

  archive.forEach((video) => {
    const date = new Date(video.publishedAt);

    if (Number.isNaN(date.getTime())) return;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");

    if (!grouped[year]) {
      grouped[year] = {};
    }

    if (!grouped[year][month]) {
      grouped[year][month] = [];
    }

    grouped[year][month].push(video);
  });

  const years = Object.keys(grouped).sort();

  years.forEach((year, yearIndex) => {
    const yearButton = document.createElement("button");

    yearButton.className = "archive-year-button";
    yearButton.textContent = year;

    yearButton.addEventListener("click", function () {
      showArchiveYear(year);
    });

    navigation.appendChild(yearButton);
  });

  if (years.length > 0) {
    showArchiveYear(years[0]);
  }
}

function showArchiveYear(year) {
  const navigation = document.getElementById("archiveNavigation");
  const container = document.getElementById("archiveContainer");

  if (!catalog) return;

  const archive = catalog.archive || [];
  const grouped = {};

  archive.forEach((video) => {
    const date = new Date(video.publishedAt);

    if (Number.isNaN(date.getTime())) return;

    const videoYear = String(date.getFullYear());
    const month = String(date.getMonth() + 1).padStart(2, "0");

    if (videoYear !== String(year)) return;

    if (!grouped[month]) {
      grouped[month] = [];
    }

    grouped[month].push(video);
  });

  container.innerHTML = "";

  navigation.querySelectorAll("button").forEach((button) => {
    button.classList.toggle(
      "active",
      button.textContent === String(year)
    );
  });

  const monthNavigation = document.createElement("div");
  monthNavigation.className = "archive-month-navigation";

  const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril",
    "Maio", "Junho", "Julho", "Agosto",
    "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const months = Object.keys(grouped).sort();

  months.forEach((month, index) => {
    const button = document.createElement("button");

    button.className = "archive-month-button";
    button.textContent = monthNames[Number(month) - 1];

    button.addEventListener("click", function () {
      showArchiveMonth(year, month);
    });

    monthNavigation.appendChild(button);
  });

  container.appendChild(monthNavigation);

  if (months.length > 0) {
    showArchiveMonth(year, months[0]);
  }
}

function showArchiveMonth(year, month) {
  const container = document.getElementById("archiveContainer");

  if (!catalog) return;

  const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril",
    "Maio", "Junho", "Julho", "Agosto",
    "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const monthNavigation = container.querySelector(
    ".archive-month-navigation"
  );

  if (monthNavigation) {
    monthNavigation.querySelectorAll("button").forEach((button) => {
      button.classList.toggle(
        "active",
        button.textContent === monthNames[Number(month) - 1]
      );
    });
  }

  const oldContent = container.querySelector(".archive-month-content");

  if (oldContent) {
    oldContent.remove();
  }

  const monthContent = document.createElement("div");
  monthContent.className = "archive-month-content";

  const heading = document.createElement("h2");
  heading.textContent =
    monthNames[Number(month) - 1] + " " + year;

  monthContent.appendChild(heading);

  const monthVideos = (catalog.archive || [])
    .filter((video) => {
      const date = new Date(video.publishedAt);

      if (Number.isNaN(date.getTime())) return false;

      return (
        date.getFullYear() === Number(year) &&
        String(date.getMonth() + 1).padStart(2, "0") === month
      );
    })
    .sort((a, b) => {
      return new Date(a.publishedAt) - new Date(b.publishedAt);
    });

  const count = document.createElement("p");
  count.className = "video-count";
  count.textContent = monthVideos.length + " vídeos";

  monthContent.appendChild(count);

  const grid = document.createElement("div");
  grid.className = "library-grid";

  monthVideos.forEach((video) => {
    grid.appendChild(createVideoCard(video));
  });

  monthContent.appendChild(grid);
  container.appendChild(monthContent);
}

// --------------------------------------------------
// REPRODUÇÃO DE VÍDEOS
// --------------------------------------------------

function playSelectedVideo(video) {
  if (!video || !video.id) return;

  playlistMode = false;
  playlistQueue = [];
  playlistIndex = 0;

  pendingVideo = video;

  startRequested = true;

  showTab("television");

  if (player) {
    startVideo(video);
    pendingVideo = null;
    return;
  }

  videoTitle.textContent = video.title;
  videoDescription.textContent = "A preparar o vídeo seleccionado...";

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

function playPlaylist(playlistVideos, startIndex) {
  if (!playlistVideos || playlistVideos.length === 0) return;

  playlistQueue = [...playlistVideos];
  playlistIndex = startIndex || 0;
  playlistMode = true;

  const video = playlistQueue[playlistIndex];

  if (!video) return;

  pendingVideo = video;
  startRequested = true;

  showTab("television");

  if (player) {
    startVideo(video);
    pendingVideo = null;
    return;
  }

  videoTitle.textContent = video.title;
  videoDescription.textContent = "A preparar a lista de reprodução...";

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

function startVideo(video) {
  if (!player || !video) return;

  videoTitle.textContent = video.title;
  videoDescription.textContent = playlistMode
    ? "A reproduzir lista de reprodução PlayStation Access."
    : "Emissão PlayStation Access.";

  player.loadVideoById(video.id);
}

// --------------------------------------------------
// EMISSÃO ALEATÓRIA DA TELEVISÃO
// --------------------------------------------------

async function loadChannelVideos(autoStart = true) {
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
    }).filter((video) => video.id && video.title);

    if (videos.length === 0) {
      throw new Error("Não foram encontrados vídeos.");
    }

    shuffledVideos = [];
    lastVideoId = null;

    if (autoStart && !playlistMode) {
      videoDescription.textContent =
        videos.length + " vídeos encontrados. A iniciar emissão...";

      playRandomVideo();
    }

  } catch (error) {
    console.error("Erro na emissão aleatória:", error);

    if (autoStart && !playlistMode) {
      videoDescription.textContent =
        "Não foi possível carregar a emissão aleatória: " + error.message;
    }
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

  playlistMode = false;
  playlistQueue = [];

  videoTitle.textContent = video.title;
  videoDescription.textContent = "Emissão aleatória PlayStation Access.";

  player.loadVideoById(video.id);
}

// --------------------------------------------------
// PLAYER YOUTUBE
// --------------------------------------------------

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
        const selectedVideo = pendingVideo;

        if (selectedVideo) {
          startVideo(selectedVideo);
          pendingVideo = null;

          loadChannelVideos(false);
        } else {
          loadChannelVideos(true);
        }
      },

      onStateChange: function (event) {
        if (event.data === YT.PlayerState.ENDED) {
          if (playlistMode) {
            playNextInPlaylist();
          } else {
            playRandomVideo();
          }
        }
      },

      onError: function () {
        videoDescription.textContent =
          "O YouTube não conseguiu reproduzir este vídeo. A tentar outro...";

        setTimeout(function () {
          if (playlistMode) {
            playNextInPlaylist();
          } else if (videos.length > 1) {
            playRandomVideo();
          }
        }, 1500);
      }
    }
  });
}

function playNextInPlaylist() {
  if (!playlistMode) return;

  playlistIndex++;

  if (playlistIndex >= playlistQueue.length) {
    playlistMode = false;
    playlistQueue = [];

    videoDescription.textContent =
      "A lista terminou. A emissão aleatória vai continuar.";

    playRandomVideo();
    return;
  }

  const next = playlistQueue[playlistIndex];

  startVideo(next);
}

// --------------------------------------------------
// BOTÕES DA TELEVISÃO
// --------------------------------------------------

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
  if (playlistMode) {
    playNextInPlaylist();
    return;
  }

  if (videos.length > 0 && player) {
    playRandomVideo();
  } else {
    videoDescription.textContent =
      "A lista de vídeos ainda está a carregar.";
  }
}

function showSchedule() {
  const schedule = document.getElementById("schedule");

  if (schedule) {
    schedule.scrollIntoView({
      behavior: "smooth"
    });
  }
}

// --------------------------------------------------
// INICIALIZAÇÃO
// --------------------------------------------------

document.getElementById("startButton").addEventListener("click", playVideo);

if (playButton) {
  playButton.addEventListener("click", playVideo);
}

if (nextButton) {
  nextButton.addEventListener("click", nextVideo);
}

if (scheduleButton) {
  scheduleButton.addEventListener("click", showSchedule);
}

loadCatalog();
