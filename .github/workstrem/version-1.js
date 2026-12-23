const GITHUB_OWNER = "radova-core";
const GITHUB_REPO = "casteral";
const RELEASE_TAG = "ikaria";
// Pakai origin GitHub Pages langsung jika Worker terpasang di domain/route yang sama,
// atau ganti ke origin bypass bila memang harus memanggil repo.radova.org.
const PAGES_ORIGIN = "https://radova-core.github.io/casteral";

export default {
  async fetch(request) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const url = new URL(request.url);
    const originBase = PAGES_ORIGIN.replace(/\/+$/, "");

    // Tampilkan index.html jika mengakses root atau /index.html
    if (url.pathname === "/" || url.pathname === "/index.html") {
      const indexResp = await fetch(`${originBase}/index.html`, {
        method: request.method,
        headers: {
          "User-Agent": request.headers.get("User-Agent") || "pacman-radova-worker",
          "Accept": request.headers.get("Accept") || "text/html,*/*",
        },
        cf: { cacheTtl: 60, cacheEverything: true },
      });

      const headers = new Headers(indexResp.headers);
      headers.set("X-Radova-Upstream", "github-pages");
      return new Response(request.method === "HEAD" ? null : indexResp.body, {
        status: indexResp.status,
        statusText: indexResp.statusText,
        headers,
      });
    }

    const match = url.pathname.match(/^\/ikaria\/([^/]+)$/);

    if (!match) {
      return new Response("Not Found", { status: 404 });
    }

    const fileName = match[1];
    if (
      fileName.includes("..") ||
      fileName.includes("/") ||
      fileName.includes("\\")
    ) {
      return new Response("Bad Request", { status: 400 });
    }

    // Paket (.pkg.tar.*) dan .sig-nya -> GitHub Releases tag ikaria
    if (/\.pkg\.tar\.[^.]+(\.sig)?$/i.test(fileName)) {
      const releaseUrl = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/download/${RELEASE_TAG}/${encodeURIComponent(fileName)}`;
      return Response.redirect(releaseUrl, 302);
    }

    // Metadata DB/files & signature DB -> origin Pages (hindari loop ke Worker sendiri)
    const pagesUrl = `${originBase}/ikaria/${encodeURIComponent(fileName)}`;
    const isDbMeta = /\.(db|files)(\.tar\.[^.]+)?(\.sig)?$/i.test(fileName);

    const upstreamResp = await fetch(pagesUrl, {
      method: request.method,
      headers: {
        "User-Agent": request.headers.get("User-Agent") || "pacman-radova-worker",
        "Accept": request.headers.get("Accept") || "*/*",
      },
      cf: isDbMeta
        ? { cacheTtl: 15, cacheEverything: true }
        : { cacheTtl: 300, cacheEverything: true },
    });

    const headers = new Headers(upstreamResp.headers);
    headers.set("X-Radova-Upstream", "github-pages");
    if (isDbMeta) {
      headers.set("Cache-Control", "public, max-age=15, must-revalidate");
    }

    return new Response(request.method === "HEAD" ? null : upstreamResp.body, {
      status: upstreamResp.status,
      statusText: upstreamResp.statusText,
      headers,
    });
  },
};