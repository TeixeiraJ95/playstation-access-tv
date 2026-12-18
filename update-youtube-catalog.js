
const fs = require("fs");

const API_KEY = process.env.YOUTUBE_API_KEY;
const CHANNEL_ID = "UC6yzV_xgKn8r77FkcmZyMSg";
const BASE_URL = "https://www.googleapis.com/youtube/v3";

if (!API_KEY) {
  throw new Error("A chave YOUTUBE_API_KEY não foi encontrada.");
}

async function apiRequest(endpoint, params = {}) {
  const url = new URL(`${BASE_URL}/${endpoint}`);

  url.search = new URLSearchParams({
    ...params,
    key: API_KEY
  }).toString();

  const response = await fetch(url);

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Erro da API (${response.status}): ${error}`);
  }

  return response.json();
}

async function getAllPages(endpoint, params) {
  const results = [];
  let pageToken = "";

  do {
    const page = await apiRequest(endpoint, {
      ...params,
      ...(pageToken ? { pageToken } : {})
    });

    results.push(...(page.items || []));
    pageToken = page.nextPageToken || "";
  } while (pageToken);

  return results;
}

async function getVideoDetails(videoIds) {
  const details = [];

  for (let i = 0; i < videoIds.length; i += 50) {
    const batch = videoIds.slice(i, i + 50);

    const result = await apiRequest("videos", {
      part: "snippet,contentDetails",
      id: batch.join(",")
    });

    details.push(...(result.items || []));
  }

  return details;
}

async function main() {
  console.log("A carregar playlists do canal...");

  const channelData = await apiRequest("channels", {
    part: "contentDetails",
    id: CHANNEL_ID
  });

  if (!channelData.items || !channelData.items.length) {
    throw new Error("O canal não foi encontrado.");
  }

  const uploadsPlaylistId =
    channelData.items[0].contentDetails.relatedPlaylists.uploads;

  const playlists = await getAllPages("playlists", {
    part: "snippet,contentDetails",
    channelId: CHANNEL_ID,
    maxResults: 50
  });

  console.log(`${playlists.length} playlists encontradas.`);

  const catalogPlaylists = [];

  for (const playlist of playlists) {
    console.log(`A carregar: ${playlist.snippet.title}`);

    const items = await getAllPages("playlistItems", {
      part: "snippet,contentDetails",
      playlistId: playlist.id,
      maxResults: 50
    });

    const videoIds = [
      ...new Set(
        items
          .map(item => item.contentDetails?.videoId)
          .filter(Boolean)
      )
    ];

    const videoDetails = await getVideoDetails(videoIds);

    const videos = videoDetails.map(video => ({
      id: video.id,
      title: video.snippet.title,
      description: video.snippet.description,
      publishedAt: video.snippet.publishedAt,
      thumbnail:
        video.snippet.thumbnails?.high?.url ||
        video.snippet.thumbnails?.medium?.url ||
        video.snippet.thumbnails?.default?.url ||
        ""
    })).sort((a, b) => {
      return new Date(a.publishedAt) - new Date(b.publishedAt);
    });

    catalogPlaylists.push({
      id: playlist.id,
      title: playlist.snippet.title,
      description: playlist.snippet.description,
      thumbnail:
        playlist.snippet.thumbnails?.high?.url ||
        playlist.snippet.thumbnails?.medium?.url ||
        "",
      videos
    });
  }

  console.log("A carregar o arquivo de vídeos do canal...");

  const uploadItems = await getAllPages("playlistItems", {
    part: "snippet,contentDetails",
    playlistId: uploadsPlaylistId,
    maxResults: 50
  });

  const uploadIds = [
    ...new Set(
      uploadItems
        .map(item => item.contentDetails?.videoId)
        .filter(Boolean)
    )
  ];

  const uploadDetails = await getVideoDetails(uploadIds);

  const archive = uploadDetails.map(video => ({
    id: video.id,
    title: video.snippet.title,
    description: video.snippet.description,
    publishedAt: video.snippet.publishedAt,
    thumbnail:
      video.snippet.thumbnails?.high?.url ||
      video.snippet.thumbnails?.medium?.url ||
      video.snippet.thumbnails?.default?.url ||
      ""
  })).sort((a, b) => {
    return new Date(a.publishedAt) - new Date(b.publishedAt);
  });

  const catalog = {
    channelId: CHANNEL_ID,
    updatedAt: new Date().toISOString(),
    playlists: catalogPlaylists,
    archive
  };

  fs.writeFileSync(
    "catalog.json",
    JSON.stringify(catalog, null, 2),
    "utf8"
  );

  console.log("Catálogo guardado em catalog.json.");
  console.log(`${archive.length} vídeos no arquivo.`);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
