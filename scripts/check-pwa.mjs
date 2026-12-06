#!/usr/bin/env node
/**
 * Bench PWA smoke check.
 *
 * Bench is installable-only: it has a manifest and icons, but no service
 * worker and no offline cache. This script checks that surface over HTTP.
 * No browser, no dependencies.
 *
 * Usage:
 *   node scripts/check-pwa.mjs [base-url]
 *
 * Exit codes: 0 = all hard checks passed, 1 = at least one failed, 2 = bad URL.
 */

const DEFAULT_BASE = "https://bench-sepia.vercel.app";
const TIMEOUT_MS = 10_000;
const APPLE_TOUCH_ICON = { width: 180, height: 180 };

const base = parseBase(process.argv[2]);
const rows = [];

console.log(`Bench PWA smoke check - ${base.href.replace(/\/$/, "")}\n`);

const manifest = await loadManifest();

if (manifest) {
  checkManifestFields(manifest);
  await checkManifestIcons(manifest);
} else {
  info("manifest fields", "skipped: manifest unavailable");
  info("manifest icons", "skipped: manifest unavailable");
}

await checkPng("/icons/apple-touch-icon.png", "apple-touch-icon", [], APPLE_TOUCH_ICON);
await checkCampus();
await checkServiceWorker();

printTable(rows);

const passed = rows.filter((row) => row.result === "PASS").length;
const failed = rows.filter((row) => row.result === "FAIL").length;
const skipped = rows.filter((row) => row.result === "INFO").length;

console.log(`${passed} passed, ${failed} failed, ${skipped} info`);
console.log(failed ? "PWA smoke check FAILED" : "PWA smoke check PASSED");
process.exitCode = failed ? 1 : 0;

/* ------------------------------------------------------------------ */
/* Manifest                                                            */
/* ------------------------------------------------------------------ */

async function loadManifest() {
  let response;

  try {
    ({ response } = await request("/manifest.webmanifest", "application/manifest+json, application/json"));
  } catch (error) {
    record("/manifest.webmanifest", false, formatError(error));
    return null;
  }

  const type = mediaType(response);
  if (response.status !== 200) {
    await discard(response);
    record("/manifest.webmanifest", false, `HTTP ${response.status}${type ? ` - ${type}` : ""}`);
    return null;
  }

  let text;
  try {
    text = await response.text();
  } catch (error) {
    record("/manifest.webmanifest", false, `could not read body: ${formatError(error)}`);
    return null;
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    record("/manifest.webmanifest", false, `200 - ${type || "no content-type"} - invalid JSON (${error.message})`);
    return null;
  }

  if (!isObject(parsed)) {
    record("/manifest.webmanifest", false, `200 - ${type || "no content-type"} - JSON is not an object`);
    return null;
  }

  record("/manifest.webmanifest", true, `200 - ${type || "no content-type"} - valid JSON`);
  return parsed;
}

function checkManifestFields(manifest) {
  const name = firstNonEmpty(manifest.name, manifest.short_name);
  record("name / short_name", Boolean(name), name ? JSON.stringify(name) : "missing");

  const startUrl = manifest.start_url;
  let startOk = false;
  let startDetail = "missing (expected /campus)";
  if (typeof startUrl === "string" && startUrl.trim()) {
    const resolved = resolveUrl(startUrl);
    if (!resolved) {
      startDetail = `${startUrl} (invalid URL)`;
    } else {
      const sameOrigin = resolved.origin === base.origin;
      const correctPath = normalizePath(resolved.pathname) === "/campus";
      startOk = sameOrigin && correctPath;
      startDetail = `${startUrl}${sameOrigin ? "" : ` (origin ${resolved.origin}, expected ${base.origin})`}${
        correctPath ? "" : " (expected /campus)"
      }`;
    }
  }
  record("start_url", startOk, startDetail);

  const scope = manifest.scope;
  let scopeOk = false;
  let scopeDetail = "missing (expected /)";
  if (typeof scope === "string" && scope.trim()) {
    const resolved = resolveUrl(scope);
    if (!resolved) {
      scopeDetail = `${scope} (invalid URL)`;
    } else {
      const sameOrigin = resolved.origin === base.origin;
      scopeOk = sameOrigin && resolved.pathname === "/";
      scopeDetail = `${scope}${sameOrigin ? "" : ` (origin ${resolved.origin}, expected ${base.origin})`}${
        resolved.pathname === "/" ? "" : " (expected /)"
      }`;
    }
  }
  record("scope", scopeOk, scopeDetail);

  record(
    "display",
    manifest.display === "standalone",
    typeof manifest.display === "string" ? manifest.display : "missing (expected standalone)",
  );

  for (const key of ["background_color", "theme_color"]) {
    const value = manifest[key];
    const ok = typeof value === "string" && value.trim().length > 0;
    record(key, ok, ok ? value : "missing");
  }

  const icons = Array.isArray(manifest.icons) ? manifest.icons : [];
  record("icons 192x192", hasSize(icons, 192, 192), describeIcon(icons.find((icon) => hasSize([icon], 192, 192))));
  record("icons 512x512", hasSize(icons, 512, 512), describeIcon(icons.find((icon) => hasSize([icon], 512, 512))));
  record(
    "icons 512 maskable",
    Boolean(findMaskable512(icons)),
    describeIcon(findMaskable512(icons)),
  );

  const prefer = manifest.prefer_related_applications;
  const preferOk = prefer === undefined || prefer === false;
  record(
    "prefer_related_applications",
    preferOk,
    prefer === undefined ? "absent" : `${JSON.stringify(prefer)} (expected absent or false)`,
  );
}

async function checkManifestIcons(manifest) {
  const icons = Array.isArray(manifest.icons) ? manifest.icons : [];

  if (!icons.length) {
    info("manifest icons", "skipped: no icons declared");
    return;
  }

  let fetched = 0;
  for (const [index, icon] of icons.entries()) {
    if (!isObject(icon) || typeof icon.src !== "string" || !icon.src.trim()) {
      record(`icon #${index + 1}`, false, "missing src");
      continue;
    }

    fetched += 1;
    await checkPng(icon.src, `icon ${icon.src}`, parseSizes(icon.sizes), null);
  }

  if (!fetched) info("manifest icons", "skipped: no usable icon src");
}

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

async function checkPng(src, label, declaredSizes, expectedSize) {
  let response;

  try {
    ({ response } = await request(src, "image/png, image/*;q=0.8"));
  } catch (error) {
    record(label, false, formatError(error));
    return;
  }

  const type = mediaType(response);

  if (response.status !== 200) {
    await discard(response);
    record(label, false, `HTTP ${response.status}${type ? ` - ${type}` : ""}`);
    return;
  }

  if (type !== "image/png") {
    await discard(response);
    record(label, false, `200 - content-type ${type || "(missing)"}, expected image/png`);
    return;
  }

  let bytes;
  try {
    bytes = new Uint8Array(await response.arrayBuffer());
  } catch (error) {
    record(label, false, `could not read body: ${formatError(error)}`);
    return;
  }

  const png = readPngSize(bytes);
  if (png.error) {
    record(label, false, `200 - image/png - ${png.error}`);
    return;
  }

  if (expectedSize) {
    if (png.width !== expectedSize.width || png.height !== expectedSize.height) {
      record(
        label,
        false,
        `200 - image/png - ${png.width}x${png.height}, expected ${expectedSize.width}x${expectedSize.height}`,
      );
      return;
    }
  } else if (declaredSizes.length) {
    const matches = declaredSizes.some((size) => size.width === png.width && size.height === png.height);
    if (!matches) {
      record(
        label,
        false,
        `200 - image/png - ${png.width}x${png.height}, declared ${formatSizes(declaredSizes)}`,
      );
      return;
    }
  }

  record(label, true, `200 - image/png - ${png.width}x${png.height}`);
}

function readPngSize(bytes) {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

  if (bytes.length < 24) return { error: `body too short for PNG (${bytes.length} bytes)` };

  for (let i = 0; i < signature.length; i += 1) {
    if (bytes[i] !== signature[i]) return { error: "not a PNG (bad signature)" };
  }

  const chunk = String.fromCharCode(...bytes.subarray(12, 16));
  if (chunk !== "IHDR") return { error: `first chunk is ${JSON.stringify(chunk)}, expected IHDR` };

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

function parseSizes(value) {
  if (typeof value !== "string") return [];

  return value
    .trim()
    .split(/\s+/)
    .flatMap((token) => {
      const match = /^(\d+)x(\d+)$/i.exec(token);
      return match ? [{ width: Number(match[1]), height: Number(match[2]) }] : [];
    });
}

function formatSizes(sizes) {
  return sizes.map((size) => `${size.width}x${size.height}`).join(", ");
}

function hasSize(icons, width, height) {
  return icons.some((icon) =>
    isObject(icon) && parseSizes(icon.sizes).some((size) => size.width === width && size.height === height),
  );
}

function findMaskable512(icons) {
  return icons.find(
    (icon) =>
      isObject(icon) &&
      hasSize([icon], 512, 512) &&
      purposes(icon).includes("maskable"),
  );
}

function purposes(icon) {
  if (!isObject(icon)) return [];
  if (typeof icon.purpose !== "string" || !icon.purpose.trim()) return ["any"];
  return icon.purpose
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

function describeIcon(icon) {
  if (!isObject(icon)) return "none declared";
  const src = typeof icon.src === "string" && icon.src.trim() ? icon.src : "missing src";
  const sizes = typeof icon.sizes === "string" && icon.sizes.trim() ? icon.sizes : "no sizes";
  return `${src} (${sizes})`;
}

/* ------------------------------------------------------------------ */
/* Page + service worker                                               */
/* ------------------------------------------------------------------ */

async function checkCampus() {
  try {
    const { response } = await request("/campus", "text/html");
    const type = mediaType(response);
    await discard(response);
    record("/campus", response.status === 200, `HTTP ${response.status}${type ? ` - ${type}` : ""}`);
  } catch (error) {
    record("/campus", false, formatError(error));
  }
}

async function checkServiceWorker() {
  try {
    const { response } = await request("/sw.js");
    const type = mediaType(response);
    await discard(response);

    if (response.status === 404) {
      info("sw.js", `HTTP 404 - expected (installable-only, no service worker)`);
    } else if (response.status === 200) {
      info("sw.js", `HTTP 200${type ? ` - ${type}` : ""} - present, informational (expected 404)`);
    } else {
      info("sw.js", `HTTP ${response.status}${type ? ` - ${type}` : ""} - informational (expected 404)`);
    }
  } catch (error) {
    info("sw.js", `unreachable: ${formatError(error)}`);
  }
}

/* ------------------------------------------------------------------ */
/* HTTP + reporting                                                    */
/* ------------------------------------------------------------------ */

async function request(pathname, accept = "*/*") {
  return {
    response: await fetch(new URL(pathname, base), {
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { accept },
    }),
  };
}

async function discard(response) {
  try {
    await response.body?.cancel();
  } catch {
    // Nothing to do; the response is no longer needed.
  }
}

function mediaType(response) {
  const value = response?.headers?.get("content-type");
  return value ? value.split(";")[0].trim().toLowerCase() : "";
}

function record(name, ok, detail) {
  rows.push({ name, result: ok ? "PASS" : "FAIL", detail: String(detail) });
}

function info(name, detail) {
  rows.push({ name, result: "INFO", detail: String(detail) });
}

function printTable(tableRows) {
  const headers = ["CHECK", "RESULT", "DETAIL"];
  const data = tableRows.map((row) => [row.name, row.result, clip(row.detail.replace(/\s+/g, " "), 96)]);
  const widths = headers.map((header, column) =>
    Math.max(header.length, ...data.map((row) => row[column].length)),
  );
  const border = `+${widths.map((width) => "-".repeat(width + 2)).join("+")}+`;
  const format = (cells) => `| ${cells.map((cell, column) => cell.padEnd(widths[column])).join(" | ")} |`;

  console.log(border);
  console.log(format(headers));
  console.log(border);
  for (const row of data) console.log(format(row));
  console.log(border);
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function parseBase(input) {
  const raw = (input ?? DEFAULT_BASE).trim();
  let url;

  try {
    url = new URL(raw);
  } catch {
    console.error(`Invalid base URL: ${JSON.stringify(raw)}`);
    console.error(`Usage: node scripts/check-pwa.mjs [base-url]`);
    process.exit(2);
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    console.error(`Base URL must use http or https: ${url.href}`);
    process.exit(2);
  }

  url.hash = "";
  url.search = "";
  return url;
}

function resolveUrl(value) {
  try {
    return new URL(value, base);
  } catch {
    return null;
  }
}

function normalizePath(pathname) {
  return pathname.replace(/\/+$/, "") || "/";
}

function firstNonEmpty(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function formatError(error) {
  if (error?.name === "TimeoutError") return `timed out after ${TIMEOUT_MS}ms`;
  const code = error?.cause?.code ? ` (${error.cause.code})` : "";
  return `${error?.message ?? String(error)}${code}`;
}

function clip(value, limit) {
  return value.length > limit ? `${value.slice(0, limit - 3)}...` : value;
}
