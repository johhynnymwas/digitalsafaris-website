import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { Writable } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import { createServer } from "vite";

const root = process.cwd();
const outputDirectory = resolve(root, "dist");
const template = await readFile(join(outputDirectory, "index.html"), "utf8");
const vite = await createServer({
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true },
});

function escapeAttribute(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function upsertMeta(html, attribute, name, content) {
  const escapedName = escapeRegExp(name);
  const pattern = new RegExp(
    `<meta\\b(?=[^>]*\\b${attribute}\\s*=\\s*(?:"${escapedName}"|'${escapedName}'))[^>]*>`,
    "i"
  );
  const tag = `<meta ${attribute}="${escapeAttribute(name)}" content="${escapeAttribute(content)}" />`;
  return pattern.test(html)
    ? html.replace(pattern, tag)
    : html.replace("</head>", `    ${tag}\n  </head>`);
}

function applySEO(html, seo) {
  const title = `<title>${escapeAttribute(seo.title)}</title>`;
  html = html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, title);
  html = upsertMeta(html, "name", "description", seo.description);
  html = upsertMeta(html, "name", "robots", seo.robots);
  html = upsertMeta(html, "property", "og:title", seo.title);
  html = upsertMeta(html, "property", "og:description", seo.description);
  html = upsertMeta(html, "property", "og:type", "website");
  html = upsertMeta(
    html,
    "property",
    "og:url",
    seo.socialUrl
  );
  html = upsertMeta(html, "property", "og:site_name", seo.siteName);
  html = upsertMeta(html, "property", "og:locale", "en_KE");
  html = upsertMeta(html, "property", "og:image", seo.socialImage);
  html = upsertMeta(
    html,
    "property",
    "og:image:alt",
    `${seo.siteName} travel experiences in Kenya`
  );
  html = upsertMeta(html, "name", "twitter:card", "summary_large_image");
  html = upsertMeta(html, "name", "twitter:title", seo.title);
  html = upsertMeta(html, "name", "twitter:description", seo.description);
  html = upsertMeta(html, "name", "twitter:image", seo.socialImage);

  const canonicalPattern = /<link\b(?=[^>]*\brel\s*=\s*(?:"canonical"|'canonical'))[^>]*>/i;
  if (seo.canonicalUrl) {
    const canonical = `<link rel="canonical" href="${escapeAttribute(seo.canonicalUrl)}" />`;
    html = canonicalPattern.test(html)
      ? html.replace(canonicalPattern, canonical)
      : html.replace("</head>", `    ${canonical}\n  </head>`);
  } else {
    html = html.replace(canonicalPattern, "");
  }

  const jsonLd = seo.structuredData
    ? JSON.stringify(seo.structuredData)
        .replace(/</g, "\\u003c")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029")
    : "";
  const structuredDataTag = jsonLd
    ? `<script type="application/ld+json" data-seo="structured-data">${jsonLd}</script>`
    : "";
  const structuredDataPattern =
    /<script\b(?=[^>]*\bdata-seo\s*=\s*(?:"structured-data"|'structured-data'))[^>]*>[\s\S]*?<\/script>/i;
  html = structuredDataPattern.test(html)
    ? html.replace(structuredDataPattern, structuredDataTag)
    : structuredDataTag
      ? html.replace("</head>", `    ${structuredDataTag}\n  </head>`)
      : html;

  return html;
}

function renderToHTML(element) {
  return new Promise((resolveHTML, reject) => {
    let markup = "";
    let renderError;
    let stream;
    const destination = new Writable({
      write(chunk, _encoding, callback) {
        markup += chunk.toString();
        callback();
      },
      final(callback) {
        callback();
        resolveHTML(markup);
      },
    });

    stream = renderToPipeableStream(element, {
      onAllReady() {
        if (renderError) {
          reject(renderError);
          return;
        }
        stream.pipe(destination);
      },
      onShellError(error) {
        reject(error);
      },
      onError(error) {
        renderError = error;
      },
    });
  });
}

async function writePrerenderedPage(pathname, destinationPaths, render, getSEOData) {
  const renderedPage = await renderToHTML(render(pathname));
  const rootMarkup = `<div id="root">${renderedPage}</div>`;
  if (!/<div id="root"><\/div>/.test(template)) {
    throw new Error("Could not find the website root element in dist/index.html");
  }

  const html = applySEO(
    template.replace(/<div id="root"><\/div>/, rootMarkup),
    getSEOData(pathname)
  )
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+(?=\n|$)/g, "");
  for (const destinationPath of destinationPaths) {
    const outputPath = join(outputDirectory, destinationPath);
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, html, "utf8");
  }
}

function writeSitemap(routes, getSEOData) {
  const entries = routes
    .map((route) => getSEOData(route))
    .filter((seo) => seo.robots === "index, follow" && seo.canonicalUrl)
    .map((seo) => `  <url><loc>${seo.canonicalUrl}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

try {
  const [{ createServerApp }, { getSEOData, PRERENDERED_ROUTES, SITE_URL }] =
    await Promise.all([
      vite.ssrLoadModule("/src/entry-server.tsx"),
      vite.ssrLoadModule("/src/components/seo/metadata.ts"),
    ]);

  for (const pathname of PRERENDERED_ROUTES) {
    const routeSegments = pathname.split("/").filter(Boolean);
    const destinationPaths =
      pathname === "/"
        ? ["index.html"]
        : [
            join(...routeSegments, "index.html"),
            `${join(...routeSegments)}.html`,
          ];
    await writePrerenderedPage(
      pathname,
      destinationPaths,
      createServerApp,
      getSEOData
    );
    console.log(`Prerendered ${pathname}`);
  }

  await writePrerenderedPage(
    "/__not_found__",
    ["404.html"],
    createServerApp,
    getSEOData
  );
  console.log("Generated 404.html");

  const sitemap = writeSitemap(PRERENDERED_ROUTES, getSEOData);
  await writeFile(join(outputDirectory, "sitemap.xml"), sitemap, "utf8");
  console.log("Generated sitemap.xml from indexable prerendered routes");

  const robots = [
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "",
    "User-agent: *",
    "Allow: /",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");
  await writeFile(join(outputDirectory, "robots.txt"), robots, "utf8");
  console.log("Generated robots.txt for the configured canonical origin");
} finally {
  await vite.close();
}
