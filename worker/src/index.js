const UPSTREAMS = [
  "https://raw.githubusercontent.com/4KAForever11/deepseek-whale-fntheme/main",
  "https://4kaforever11.github.io/deepseek-whale-fntheme",
];

const THEME_META = {
  name: "DeepSeek 鲸鱼娘 4K 动态主题库",
  desc: "以 DeepSeek 蓝鲸女仆（参考 dsh-pet 设定）打造的 4K 动态 Fndesk 飞牛主题合集，涵盖深海星穹、赛博终端、治愈日常三套风格",
  from: "4KAForever11",
};

const THEME_DEFS = [
  { ID: 1, 标题: "DeepSeek 鲸鱼娘 - 深海星穹", slug: "deepsea-starlight" },
  { ID: 2, 标题: "DeepSeek 鲸鱼娘 - 赛博终端", slug: "cyber-terminal" },
  { ID: 3, 标题: "DeepSeek 鲸鱼娘 - 治愈日常", slug: "cozy-afternoon" },
];

const MIME_MAP = {
  ".mp4": "video/mp4",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".json": "application/json; charset=utf-8",
  ".html": "text/html; charset=utf-8",
};

function getMimeType(pathname) {
  const lower = pathname.toLowerCase();
  for (const [ext, mime] of Object.entries(MIME_MAP)) {
    if (lower.endsWith(ext)) return mime;
  }
  return "application/octet-stream";
}

function buildThemes(origin) {
  return THEME_DEFS.map((t) => ({
    ID: t.ID,
    标题: t.标题,
    t0: `${origin}/themes/${t.slug}/thumbnail.webp`,
    t1: `${origin}/themes/${t.slug}/loginLogo.png`,
    t2: `${origin}/themes/${t.slug}/loginBg.mp4`,
    t3: `${origin}/themes/${t.slug}/deviceLogo.png`,
    t4: `${origin}/themes/${t.slug}/wallpaper.mp4`,
    t5: `${origin}/themes/${t.slug}/favicon.png`,
  }));
}

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Range, Content-Type",
    "Access-Control-Expose-Headers": "Content-Length, Content-Range, Accept-Ranges",
    ...extra,
  };
}

async function fetchFromUpstream(relPath, request) {
  const rangeHeader = request.headers.get("Range");
  let lastError = null;

  for (const base of UPSTREAMS) {
    const targetUrl = `${base}/${relPath}`;
    try {
      const headers = { "User-Agent": "FnTheme-Cloudflare-Worker/1.0" };
      if (rangeHeader) headers["Range"] = rangeHeader;

      const resp = await fetch(targetUrl, {
        method: request.method === "HEAD" ? "HEAD" : "GET",
        headers,
        redirect: "follow",
        cf: {
          cacheEverything: true,
          cacheTtl: 86400,
        },
      });
      if (resp.ok || resp.status === 206) {
        return { resp, upstream: base };
      }
      lastError = `${targetUrl} -> HTTP ${resp.status}`;
    } catch (err) {
      lastError = `${targetUrl} -> ${err?.message || String(err)}`;
    }
  }
  return { resp: null, error: lastError };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405, headers: corsHeaders() });
    }

    // Health check
    if (pathname === "/health") {
      const body = JSON.stringify({
        ok: true,
        worker: "red-snow-207f",
        themes: THEME_DEFS.length,
        themeJson: `${url.origin}/theme.json`,
      });
      return new Response(request.method === "HEAD" ? null : body, {
        status: 200,
        headers: corsHeaders({
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        }),
      });
    }

    // Dynamic theme.json (package format) and deskdata/theme.json (bare array format)
    if (pathname === "/theme.json" || pathname === "/deskdata/theme.json") {
      const themes = buildThemes(url.origin);
      const payload = pathname === "/theme.json" ? { _meta: THEME_META, themes } : themes;
      const body = JSON.stringify(payload, null, 2) + "\n";
      console.log(JSON.stringify({ event: "serve_theme_json", path: pathname, origin: url.origin }));
      return new Response(request.method === "HEAD" ? null : body, {
        status: 200,
        headers: corsHeaders({
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=300, s-maxage=600",
        }),
      });
    }

    // Determine allowed static file path
    let relPath = null;
    if (pathname === "/" || pathname === "/index.html" || pathname === "/preview.html") {
      relPath = "preview.html";
    } else if (/^\/themes\/[a-z0-9-]+\/[A-Za-z0-9._-]+$/.test(pathname)) {
      relPath = pathname.slice(1);
    } else {
      return new Response("Not Found", { status: 404, headers: corsHeaders() });
    }

    const isRange = request.headers.has("Range");
    const cache = caches.default;
    const cacheKey = new Request(`${url.origin}/${relPath}`, { method: "GET" });

    // Serve from edge cache for standard GET/HEAD requests
    if (!isRange) {
      const cached = await cache.match(cacheKey);
      if (cached) {
        console.log(JSON.stringify({ event: "cache_hit", path: relPath, method: request.method }));
        if (request.method === "HEAD") {
          return new Response(null, { status: cached.status, headers: cached.headers });
        }
        return cached;
      }
    }

    const { resp, upstream, error } = await fetchFromUpstream(relPath, request);
    if (!resp) {
      console.error(JSON.stringify({ event: "upstream_failed", path: relPath, error }));
      return new Response(JSON.stringify({ error: "Upstream fetch failed", detail: error }), {
        status: 502,
        headers: corsHeaders({ "Content-Type": "application/json; charset=utf-8" }),
      });
    }

    const outHeaders = new Headers(corsHeaders({
      "Content-Type": getMimeType(relPath),
      "Accept-Ranges": "bytes",
      "Cache-Control": relPath.endsWith(".html")
        ? "public, max-age=600, s-maxage=3600"
        : "public, max-age=86400, s-maxage=604800",
      "X-Theme-Source": "deepseek-whale-fntheme",
    }));

    const contentLength = resp.headers.get("Content-Length");
    if (contentLength) outHeaders.set("Content-Length", contentLength);
    const contentRange = resp.headers.get("Content-Range");
    if (contentRange) outHeaders.set("Content-Range", contentRange);
    const etag = resp.headers.get("ETag");
    if (etag) outHeaders.set("ETag", etag);

    const finalResponse = new Response(request.method === "HEAD" ? null : resp.body, {
      status: resp.status,
      headers: outHeaders,
    });

    if (request.method === "GET" && resp.status === 200 && !isRange) {
      ctx.waitUntil(cache.put(cacheKey, finalResponse.clone()));
    }

    console.log(JSON.stringify({
      event: "cache_miss",
      path: relPath,
      upstream,
      status: resp.status,
      bytes: contentLength || null,
    }));

    return finalResponse;
  },
};
