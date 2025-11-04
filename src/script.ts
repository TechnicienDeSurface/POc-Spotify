const clientId = "669e44dd4cd34a818bf627351bf11838";
const params = new URLSearchParams(window.location.search);
const code = params.get("code");
let accessToken = localStorage.getItem("access_token");

if (!accessToken) {
  if (!code) {
    redirectToAuthCodeFlow(clientId);
  } else {
    accessToken = await getAccessToken(clientId, code);
    if (accessToken) {
      localStorage.setItem("access_token", accessToken);
      const profile = await fetchProfile(accessToken);
      const followedArtists = await fetchFollowedArtists(accessToken);
      populateArtist(followedArtists);
      populateUI(profile);
      const searchTracks = await fetchSearchTracks(accessToken);
      populateTracks(searchTracks);
      checkToken();
    }
  }
} else {
  const profile = await fetchProfile(accessToken);
  populateUI(profile);
  const followedArtists = await fetchFollowedArtists(accessToken);
  populateArtist(followedArtists);
  const searchTracks = await fetchSearchTracks(accessToken);
  populateTracks(searchTracks);
  checkToken();
}

async function checkToken() {
  const dateExpire = localStorage.getItem("date_expire");

  if (Date.now() >= Number(dateExpire)) {
    document.location.href = "https://mentalworks.fr";
  }

  localStorage.clear;
}

async function fetchProfile(code: string): Promise<UserProfile> {
  const result = await fetch("https://api.spotify.com/v1/me", {
    method: "GET",
    headers: { Authorization: `Bearer ${code}` },
  });

  return await result.json();
}

export async function redirectToAuthCodeFlow(clientId: string) {
  const verifier = generateCodeVerifier(128);
  const challenge = await generateCodeChallenge(verifier);

  localStorage.setItem("verifier", verifier);

  const params = new URLSearchParams();
  params.append("client_id", clientId);
  params.append("response_type", "code");
  params.append("redirect_uri", "http://127.0.0.1:5173/callback");
  params.append("scope", "user-read-private user-read-email user-follow-read");
  params.append("code_challenge_method", "S256");
  params.append("code_challenge", challenge);

  document.location = `https://accounts.spotify.com/authorize?${params.toString()}`;
}

export async function getAccessToken(clientId: string, code: string) {
  const verifier = localStorage.getItem("verifier");

  const params = new URLSearchParams();
  params.append("client_id", clientId);
  params.append("grant_type", "authorization_code");
  params.append("code", code);
  params.append("redirect_uri", "http://127.0.0.1:5173/callback");
  params.append("code_verifier", verifier!);

  const result = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params,
  });

  const data = await result.json();

  if (data.access_token) {
    const expiresIn = data.expires_in;
    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("expires_in", expiresIn);
    localStorage.setItem("refresh_token", data.refresh_token);

    const expireDate = Date.now() + expiresIn * 1000;
    localStorage.setItem("date_expire", expireDate.toString());
    return data.access_token;
  }
}

function generateCodeVerifier(length: number) {
  let text = "";
  let possible =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  for (let i = 0; i < length; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}

async function generateCodeChallenge(codeVerifier: string) {
  const data = new TextEncoder().encode(codeVerifier);
  const digest = await window.crypto.subtle.digest("SHA-256", data);
  return btoa(String.fromCharCode.apply(null, [...new Uint8Array(digest)]))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function populateUI(profile: UserProfile) {
  document.getElementById("displayName")!.innerText = profile.display_name;
  document.getElementById("avatar")!.setAttribute("src", profile.images[0].url);
  document.getElementById("id")!.innerText = profile.id;
  document.getElementById("email")!.innerText = profile.email;
  document.getElementById("uri")!.innerText = profile.uri;
  document
    .getElementById("uri")!
    .setAttribute("href", profile.external_urls.spotify);
  document.getElementById("url")!.innerText = profile.href;
  document.getElementById("url")!.setAttribute("href", profile.href);
  document.getElementById("imgUrl")!.innerText = profile.images[0].url;
}

async function fetchFollowedArtists(code: string): Promise<Artists> {
  const result = await fetch(
    "https://api.spotify.com/v1/me/following?type=artist",
    {
      method: "GET",
      headers: { Authorization: `Bearer ${code}` },
    }
  );

  return await result.json();
}

function populateArtist(Artists: Artists) {
  const artistsList = document.getElementById("artistsList")!;
  artistsList.innerHTML = "";

  Artists.artists.items.forEach((artist) => {
    const name = artist.name;
    const url = artist.external_urls.spotify;
    const image = artist.images[0]?.url || "placeholder.jpg"; // Première image (meilleure qualité)

    const li = document.createElement("li");
    li.innerHTML = `
      <img src="${image}" alt="${name}" style="width: 100px; height: 100px; object-fit: cover; border-radius: 50%;">
      <a href="${url}" target="_blank">${name}</a>
    `;

    artistsList.appendChild(li);
  });
}

async function fetchSearchTracks(code: string): Promise<TracksSearchResponse> {
  const InputVar = params.get("search");
  console.log(InputVar);

  const result = await fetch(
    `https://api.spotify.com/v1/search?q=${InputVar}&type=track&limit=20`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${code}` },
    }
  );

  return await result.json();
}

// Fonction pour afficher les tracks
function populateTracks(tracksResponse: TracksSearchResponse) {
  const tracksList = document.getElementById("searchResults")!;
  tracksList.innerHTML = "";

  if (
    !tracksResponse.tracks ||
    !tracksResponse.tracks.items ||
    tracksResponse.tracks.items.length === 0
  ) {
    tracksList.innerHTML = "<li>Aucun résultat trouvé</li>";
    return;
  }

  tracksResponse.tracks.items.forEach((track) => {
    const name = track.name;
    const url = track.external_urls.spotify;
    const image = track.album.images[0]?.url || "placeholder.jpg";
    const artistNames = track.artists.map((artist) => artist.name).join(", ");
    const albumName = track.album.name;
    const uri = track.uri;

    const li = document.createElement("li");
    li.innerHTML = `
      <img src="${image}" alt="${name}" style="width: 64px; height: 64px; object-fit: cover; border-radius: 8px;">
      <div style="flex: 1;">
        <a href="${url}" target="_blank" style="font-weight: 600; font-size: 1rem; display: block; margin-bottom: 4px;">${name}</a>
        <span>${artistNames}</span>
        <span> • ${albumName}</span>
      </div>
    `;

    li.addEventListener("click", () => {
      if (window.loadSpotifyPlayer) {
        window.loadSpotifyPlayer(uri);
      } else {
      }
    });

    tracksList.appendChild(li);
  });
}

window.onSpotifyIframeApiReady = (IFrameAPI) => {
  const playerElement = document.getElementById("embed-iframe");

  function loadSpotifyPlayer(uri: string) {
    const options = { uri };
    const callback = (EmbedController: any) => {
    };

    IFrameAPI.createController(playerElement, options, callback);
  }

  window.loadSpotifyPlayer = loadSpotifyPlayer;
};

// Parce que TypeScript a décidé de bouder
declare global {
  interface Window {
    loadSpotifyPlayer?: (uri: string) => void;
    onSpotifyIframeApiReady?: (IFrameAPI: any) => void;
  }
}

interface TracksSearchResponse {
  tracks: {
    items: Track[];
    total: number;
    limit: number;
    offset: number;
  };
}

// Interface pour un track individuel
interface Track {
  album: {
    album_type: string;
    total_tracks: number;
    available_markets: string[];
    external_urls: {
      spotify: string;
    };
    href: string;
    id: string;
    images: Array<{
      url: string;
      height: number;
      width: number;
    }>;
    name: string;
    release_date: string;
    release_date_precision: string;
    restrictions?: {
      reason: string;
    };
    type: "album";
    uri: string;
    artists: Array<{
      external_urls: {
        spotify: string;
      };
      href: string;
      id: string;
      name: string;
      type: "artist";
      uri: string;
    }>;
  };
  artists: Array<{
    external_urls: {
      spotify: string;
    };
    href: string;
    id: string;
    name: string;
    type: "artist";
    uri: string;
  }>;
  available_markets: string[];
  disc_number: number;
  duration_ms: number;
  explicit: boolean;
  external_ids: {
    isrc?: string;
    ean?: string;
    upc?: string;
  };
  external_urls: {
    spotify: string;
  };
  href: string;
  id: string;
  is_playable?: boolean;
  linked_from?: object;
  restrictions?: {
    reason: string;
  };
  name: string;
  popularity: number;
  preview_url: string | null;
  track_number: number;
  type: "track";
  uri: string;
  is_local: boolean;
}

interface Artists {
  artists: {
    items: Artist[];
  };
  total: number;
  limit: number;
  href: string;
  next: string | null;
  previous: string | null;
}

interface Artist {
  external_urls: { spotify: string };
  followers: { href: string; total: number };
  genres: string[];
  href: string;
  id: string;
  images: Image[];
  name: string;
  popularity: number;
  type: string;
  uri: string;
}

interface UserProfile {
  country: string;
  display_name: string;
  email: string;
  explicit_content: {
    filter_enabled: boolean;
    filter_locked: boolean;
  };
  external_urls: { spotify: string };
  followers: { href: string; total: number };
  href: string;
  id: string;
  images: Image[];
  product: string;
  type: string;
  uri: string;
}

interface Image {
  url: string;
  height: number;
  width: number;
}
