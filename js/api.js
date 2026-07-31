const BASE = "";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  health: () => request("/api/health"),
  content: () => request("/api/content"),
  stats: () => request("/api/stats"),
  visit: () => request("/api/visit", { method: "POST" }),
  wishes: () => request("/api/wishes"),
  postWish: (author, message) =>
    request("/api/wishes", { method: "POST", body: JSON.stringify({ author, message }) }),
  compliment: () => request("/api/compliments/random"),
  spin: () => request("/api/spin", { method: "POST" }),
  dateIdea: () => request("/api/date-idea", { method: "POST" }),
  promises: () => request("/api/promises"),
  togglePromise: (id, done) =>
    request(`/api/promises/${id}`, { method: "PATCH", body: JSON.stringify({ done }) }),
  scores: () => request("/api/scores"),
  postScore: (game, score, player) =>
    request("/api/scores", { method: "POST", body: JSON.stringify({ game, score, player }) }),
  react: (emoji) =>
    request("/api/reactions", { method: "POST", body: JSON.stringify({ emoji }) }),
  reactions: () => request("/api/reactions"),
};
