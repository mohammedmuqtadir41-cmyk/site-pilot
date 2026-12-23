import axios from "axios";
import * as cheerio from "cheerio";
import dns from "node:dns/promises";
import ipaddr from "ipaddr.js";

export const runtime = "nodejs";
export const maxDuration = 15;

function isPublicAddress(value) {
  try {
    const parsed = ipaddr.parse(value);
    return parsed.range() === "unicast";
  } catch {
    return false;
  }
}

async function validateAndResolve(hostname) {
  const normalized = hostname.toLowerCase().replace(/\\.$/, "");
  if (!normalized || normalized === "localhost" || normalized.endsWith(".localhost") ||
      normalized.endsWith(".local") || ipaddr.isValid(normalized)) {
    throw new Error("Use a public website hostname, not localhost or an IP address.");
  }
  const records = await dns.lookup(normalized, { all: true, verbatim: true });
  if (!records.length || records.some(record => !isPublicAddress(record.address))) {
    throw new Error("This hostname resolves to a private or restricted network address.");
  }
  return records[0].address;
}

async function fetchSafeHtml(input) {
  let current = input;
  for (let redirectCount = 0; redirectCount <= 3; redirectCount++) {
    let parsed;
    try { parsed = new URL(current); } catch { throw new Error("Enter a valid website URL."); }
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Only HTTP and HTTPS URLs are supported.");
    if (parsed.username || parsed.password) throw new Error("URLs containing credentials are not allowed.");
    if (parsed.port && !["80", "443"].includes(parsed.port)) throw new Error("Only standard HTTP/HTTPS ports are allowed.");

    const resolvedIp = await validateAndResolve(parsed.hostname);
    const response = await axios.get(current, {
      timeout: 9000,
      maxContentLength: 1024 * 1024,
      maxBodyLength: 1024 * 1024,
      maxRedirects: 0,
      responseType: "text",
      proxy: false,
      validateStatus: () => true,
      headers: { "User-Agent": "SitePilotDemo/1.0", Accept: "text/html" },
      lookup: (hostname, options, callback) => {
        if (hostname.toLowerCase().replace(/\\.$/, "") !== parsed.hostname.toLowerCase().replace(/\\.$/, "")) {
          callback(new Error("Unexpected hostname during DNS lookup."));
          return;
        }
        const family = ipaddr.parse(resolvedIp).kind() === "ipv6" ? 6 : 4;
        if (options?.all) callback(null, [{ address: resolvedIp, family }]);
        else callback(null, resolvedIp, family);
      }
    });

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.location;
      if (!location) throw new Error("The website returned an invalid redirect.");
      if (redirectCount === 3) throw new Error("Too many redirects.");
      current = new URL(location, current).toString();
      continue;
    }
    if (response.status < 200 || response.status >= 300) throw new Error(`Website returned HTTP ${response.status}.`);
    const contentType = String(response.headers["content-type"] || "").toLowerCase();
    if (!contentType.includes("text/html")) throw new Error("This URL did not return an HTML page.");
    return { html: response.data, statusCode: response.status, finalUrl: current };
  }
  throw new Error("Unable to fetch this website.");
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body || typeof body.url !== "string" || body.url.length > 2048) {
      return Response.json({ error: "Please provide a website URL under 2,048 characters." }, { status: 400 });
    }
    const input = body.url.trim();
    let parsed;
    try { parsed = new URL(input); } catch {
      return Response.json({ error: "Enter a complete URL, such as https://example.com." }, { status: 400 });
    }
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return Response.json({ error: "Only HTTP and HTTPS URLs are allowed." }, { status: 400 });
    }

    const result = await fetchSafeHtml(parsed.toString());
    const $ = cheerio.load(result.html);
    const getMeta = selector => $(selector).first().attr("content")?.trim() || null;
    const data = {
      finalUrl: result.finalUrl,
      statusCode: result.statusCode,
      title: $("title").first().text().trim() || null,
      metaDescription: getMeta('meta[name="description"]'),
      canonicalUrl: $('link[rel="canonical"]').first().attr("href") || null,
      firstH1: $("h1").first().text().trim() || null,
      ogTitle: getMeta('meta[property="og:title"]'),
      ogDescription: getMeta('meta[property="og:description"]')
    };
    return Response.json({ success: true, data }, { status: 200 });
  } catch (error) {
    const message = error?.message || "Unable to complete the audit.";
    const clientMessage = /private|restricted|localhost|IP address|standard ports|HTTP \d|redirect|HTML page|credentials|Only HTTP|hostname/i.test(message)
      ? message
      : "Unable to audit this website. It may be unavailable, block automated requests, or take too long to respond.";
    return Response.json({ error: clientMessage }, { status: 400 });
  }
}
