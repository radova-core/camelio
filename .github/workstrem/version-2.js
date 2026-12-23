const GITHUB_OWNER = "radova-core";
const GITHUB_REPO = "casteral";
const RELEASE_TAG = "ikaria";
const PAGES_ORIGIN = "https://radova-core.github.io/casteral";

const PKG_RE = /\.pkg\.tar\.[^.]+(\.sig)?$/i;
const DB_META_RE = /\.(db|files)(\.tar\.[^.]+)?(\.sig)?$/i;

function isSafeFileName(name) {
  if (!name || name === "." || name === "..") return false;
  if (/[\/\\]/.test(name) || name.includes("..")) return false;
  if (/%2f|%5c|%2e%2e/i.test(name)) return false;
  return true;
}

async function fetchUpstream(targetUrl, request, cfCache) {
  const resp = await fetch(targetUrl, {
    method: request.method,
    headers: {
      "User-Agent": request.headers.get("User-Agent") || "pacman-radova-worker",
      "Accept": request.headers.get("Accept") || "*/*",
    },
    ...(cfCache ? { cf: cfCache } : {}),
  });

  const headers = new Headers(resp.headers);
  headers.set("X-Radova-Upstream", "github-pages");
  return { resp, headers };
}

export default {
  async fetch(request) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const url = new URL(request.url);
    const originBase = PAGES_ORIGIN.replace(/\/+$/, "");

    if (url.pathname === "/" || url.pathname === "/index.html") {
      const { resp, headers } = await fetchUpstream(
        `${originBase}/index.html`,
        request,
        { cacheTtl: 60, cacheEverything: true }
      );
      if (!resp.ok) {
        headers.set("Cache-Control", "no-store");
      }
      return new Response(request.method === "HEAD" ? null : resp.body, {
        status: resp.status,
        statusText: resp.statusText,
        headers,
      });
    }

    const match = url.pathname.match(/^\/ikaria\/([^/]+)$/);
    if (!match) {
      return new Response("Not Found", { status: 404 });
    }

    const fileName = match[1];
    if (!isSafeFileName(fileName)) {
      return new Response("Bad Request", { status: 400 });
    }

    // Bypass proxy untuk paket besar agar tidak kena limit ukuran Worker
    if (PKG_RE.test(fileName)) {
      const releaseUrl = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/download/${RELEASE_TAG}/${encodeURIComponent(fileName)}`;
      return new Response(null, {
        status: 302,
        headers: {
          Location: releaseUrl,
          "Cache-Control": "public, max-age=60",
          "X-Radova-Upstream": "github-releases",
        },
      });
    }

    const isDbMeta = DB_META_RE.test(fileName);
    let pagesUrl = `${originBase}/ikaria/${encodeURIComponent(fileName)}`;
    let { resp, headers } = await fetchUpstream(
      pagesUrl,
      request,
      isDbMeta ? { cacheTtl: 15, cacheEverything: true } : { cacheTtl: 300, cacheEverything: true }
    );

    // Fallback jika symlink ikaria.db / ikaria.files tidak dilayani Pages
    if (resp.status === 404 && /^ikaria\.(db|files)$/.test(fileName)) {
      pagesUrl = `${originBase}/ikaria/${fileName}.tar.zst`;
      ({ resp, headers } = await fetchUpstream(pagesUrl, request, {
        cacheTtl: 15,
        cacheEverything: true,
      }));
    }

    if (isDbMeta && resp.ok) {
      headers.set("Cache-Control", "public, max-age=15, must-revalidate");
    } else if (!resp.ok) {
      headers.set("Cache-Control", "no-store");
    }

    return new Response(request.method === "HEAD" ? null : resp.body, {
      status: resp.status,
      statusText: resp.statusText,
      headers,
    });
  },
};