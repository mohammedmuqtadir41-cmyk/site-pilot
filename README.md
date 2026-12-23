# SitePilot: website metadata audit demo

A Next.js prototype that fetches public website HTML, extracts basic SEO metadata, presents a transparent rule-based score, provides a rule-based help panel, and links to WhatsApp.

## Features
- URL form and real server-side HTML metadata extraction using Axios and Cheerio.
- Metadata checks for title, meta description, H1, canonical URL, and Open Graph tags.
- A transparent score based on six checks. This is not an official Google score.
- Rule-based assistant demo, clearly labeled as not a live AI model.
- WhatsApp prefilled-message handoff.
- Premium checkout preview, clearly labeled as simulated. No real payment is collected.
- URL validation, DNS/IP checks, manually validated redirects, response limits, and timeouts.

## Local setup
Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel
1. Create a new GitHub repository that you control.
2. Upload/push this project's files to that repository.
3. In Vercel, choose **Add New → Project** and import your repository.
4. Keep the framework preset as Next.js and the root directory as `./`.
5. Deploy. No environment variables are required for the demo.
6. Open the deployment URL and test with a public HTTPS website.

## Important limitations
- This is a demonstration, not a production SEO crawler.
- The score checks only six metadata fields; it does not predict Google rankings.
- HTML is fetched as returned by the server; JavaScript-rendered content may not appear.
- The assistant uses local deterministic rules, not a live AI model.
- WhatsApp is a prefilled-message link, not an automated WhatsApp chatbot.
- Checkout is simulated and does not accept payment.
- No audit history is persisted yet.
- Serverless provider time limits and DNS/network restrictions may affect some sites. Test the deployed endpoint before presenting it.

## Interview talking points
- React client form calls a Next.js Route Handler.
- The server validates the URL, resolves and checks destination addresses, fetches HTML with redirect checks, parses metadata with Cheerio, and returns JSON.
- Explain the SSRF threat model: user-controlled URL fetching must not reach localhost/private infrastructure. Production systems should add network-level egress controls, stronger redirect/DNS-rebinding protections, rate limits, caching, and monitoring.
- A real AI provider key belongs in server-only environment variables, never in client-side code.
- A real payment integration must verify provider-signed callbacks/webhooks on the server before granting paid access.
