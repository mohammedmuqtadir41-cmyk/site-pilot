"use client";

import { useMemo, useState } from "react";

function scoreAudit(data) {
  const checks = [
    { label: "Page title", ok: Boolean(data.title), tip: "Add a concise, descriptive title that matches the page intent." },
    { label: "Meta description", ok: Boolean(data.metaDescription), tip: "Add a unique summary that helps users understand the page before clicking." },
    { label: "H1 heading", ok: Boolean(data.firstH1), tip: "Add one clear main heading that describes the page's primary topic." },
    { label: "Canonical URL", ok: Boolean(data.canonicalUrl), tip: "Consider a canonical URL when duplicate or similar pages may exist." },
    { label: "Open Graph title", ok: Boolean(data.ogTitle), tip: "Add an Open Graph title to control how the page is presented when shared." },
    { label: "Open Graph description", ok: Boolean(data.ogDescription), tip: "Add an Open Graph description for a more useful social-sharing preview." }
  ];
  const score = Math.round((checks.filter(x => x.ok).length / checks.length) * 100);
  return { score, checks };
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [audit, setAudit] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState([
    { role: "assistant", text: "Hi! Run an audit and I can explain the results. This demo assistant uses rule-based replies, not a live AI model." }
  ]);
  const [showCheckout, setShowCheckout] = useState(false);

  const scored = useMemo(() => audit ? scoreAudit(audit) : null, [audit]);
  const issues = scored?.checks.filter(x => !x.ok) || [];

  async function runAudit(e) {
    e.preventDefault();
    setLoading(true); setError(""); setAudit(null);
    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Audit failed. Please try another public website.");
      setAudit(body.data);
      setChat([{ role: "assistant", text: "Audit received. Ask me about a missing title, description, heading, canonical tag, or social preview. This is a rule-based demo assistant." }]);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function askAssistant(e) {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;
    let reply = "I can explain basic metadata checks. Try asking about the title, meta description, H1, canonical URL, or Open Graph tags.";
    const low = q.toLowerCase();
    if (!audit) reply = "Run an audit first so I can refer to its actual findings.";
    else if (low.includes("score")) reply = `The metadata score is ${scored.score}/100. It reflects ${scored.checks.filter(x => x.ok).length} of ${scored.checks.length} basic checks passing. It is not a Google ranking score.`;
    else if (low.includes("title")) reply = audit.title ? `The page title is "${audit.title}". Check that it accurately describes the page and is unique.` : "No page title was found. Add a concise, descriptive <title> element in the page head.";
    else if (low.includes("description") || low.includes("meta")) reply = audit.metaDescription ? `The meta description found is: "${audit.metaDescription}". Make sure it is unique and accurately summarizes the page.` : "No meta description was found. Add a useful, unique meta description in the page head.";
    else if (low.includes("h1") || low.includes("heading")) reply = audit.firstH1 ? `The first H1 found is "${audit.firstH1}". Make sure it clearly describes the main content.` : "No H1 heading was found in the returned HTML. Add a clear main heading.";
    else if (low.includes("canonical")) reply = audit.canonicalUrl ? `Canonical URL found: ${audit.canonicalUrl}. Verify it points to the preferred version of this page.` : "No canonical URL was found. Add one if the page needs to declare its preferred URL.";
    else if (low.includes("open graph") || low.includes("social")) reply = `Open Graph title: ${audit.ogTitle || "missing"}. Open Graph description: ${audit.ogDescription || "missing"}. These tags help control social-sharing previews.`;
    setChat(prev => [...prev, { role: "user", text: q }, { role: "assistant", text: reply }]);
    setQuestion("");
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`Hi, I'd like help understanding my website SEO audit for ${audit?.finalUrl || url}.`)}`;

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-icon">✳</span><span>sitepilot</span></div>
        <div className="nav-label">WORKSPACE</div>
        <a className="nav active" href="#audit">◉ <span>SEO Audit</span></a>
        <a className="nav" href="#assistant">✧ <span>SEO Assistant</span></a>
        <a className="nav" href="#upgrade">↗ <span>Premium report</span></a>
        <div className="sidebar-bottom"><div className="avatar">SP</div><div><b>Demo workspace</b><small>Starter plan</small></div></div>
      </aside>

      <section className="main">
        <header className="topbar"><div><div className="eyebrow">WEBSITE INTELLIGENCE</div><h1>Make your website work harder.</h1><p>Find basic SEO gaps and get clear next steps in seconds.</p></div><span className="status"><i/> Prototype</span></header>

        <section className="hero" id="audit">
          <div className="hero-copy"><span className="pill">✦ QUICK SEO CHECK</span><h2>Your next improvement<br/>starts with a URL.</h2><p>Inspect the page metadata that helps search engines and social platforms understand your page.</p></div>
          <form className="audit-form" onSubmit={runAudit}>
            <label htmlFor="url">Website URL</label>
            <div className="url-row"><span>↗</span><input id="url" type="url" placeholder="https://yourwebsite.com" value={url} onChange={e => setUrl(e.target.value)} required/><button disabled={loading}>{loading ? "Checking…" : "Run audit →"}</button></div>
            <small>Public HTTP/HTTPS websites only. Results depend on the HTML returned by the server.</small>
            {error && <div className="error">{error}</div>}
          </form>
          <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
        </section>

        {!audit ? <section className="empty-grid">
          <div className="empty-card large"><div className="card-icon violet">⌕</div><h3>Clarity before complexity</h3><p>Start with the metadata basics. SitePilot highlights missing elements and explains why they matter.</p><div className="mini-tags"><span>Title</span><span>Description</span><span>H1</span><span>Canonical</span></div></div>
          <div className="empty-card"><div className="card-icon mint">✓</div><h3>Actionable checks</h3><p>Simple rules, visible results, no mystery score.</p></div>
          <div className="empty-card"><div className="card-icon amber">✧</div><h3>Guided next steps</h3><p>Ask the demo assistant about your audit findings.</p></div>
        </section> : <>
          <section className="results-head"><div><div className="eyebrow">AUDIT RESULTS</div><h2>{audit.finalUrl}</h2><p>HTTP status {audit.statusCode} · Basic metadata audit</p></div><div className="score"><div className="score-number">{scored.score}<small>/100</small></div><span>Metadata score</span></div></section>
          <section className="metrics">
            <div className="metric"><span>Page title</span><b>{audit.title || "Not found"}</b><small>{audit.title ? `${audit.title.length} characters` : "Needs attention"}</small></div>
            <div className="metric"><span>Meta description</span><b>{audit.metaDescription || "Not found"}</b><small>{audit.metaDescription ? `${audit.metaDescription.length} characters` : "Needs attention"}</small></div>
            <div className="metric"><span>First H1</span><b>{audit.firstH1 || "Not found"}</b><small>{audit.firstH1 ? "Found in HTML" : "Needs attention"}</small></div>
          </section>
          <section className="panel"><div className="panel-title"><div><div className="eyebrow">CHECKLIST</div><h3>What to improve next</h3></div><span className="count">{issues.length} issue{issues.length===1?"":"s"}</span></div>
            <div className="checks">{scored.checks.map(check => <div className="check" key={check.label}><span className={check.ok ? "checkmark good" : "checkmark bad"}>{check.ok ? "✓" : "!"}</span><div><b>{check.label}</b><p>{check.ok ? "Found in the returned HTML." : check.tip}</p></div><span className={check.ok ? "tag pass" : "tag fix"}>{check.ok ? "Found" : "Review"}</span></div>)}</div>
          </section>
        </>}

        <section className="bottom-grid">
          <section className="panel assistant" id="assistant"><div className="panel-title"><div><div className="eyebrow">SITEPILOT GUIDE</div><h3>Ask about your findings</h3></div><span className="demo-label">RULE-BASED DEMO</span></div>
            <div className="chat-messages">{chat.map((m,i)=><div className={`bubble ${m.role}`} key={i}><span>{m.role === "assistant" ? "✳" : "You"}</span><p>{m.text}</p></div>)}</div>
            <form className="chat-form" onSubmit={askAssistant}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="e.g. Why does the title matter?"/><button aria-label="Send question">↑</button></form>
            <small className="disclaimer">This assistant uses local rules, not a live AI provider.</small>
          </section>
          <section className="panel upgrade" id="upgrade"><div className="upgrade-symbol">✦</div><div className="eyebrow">SITEPILOT PLUS</div><h3>Go beyond the basics.</h3><p>Premium reports could include deeper checks, competitor comparisons, and a prioritized action plan.</p><ul><li>✓ Expanded SEO checklist</li><li>✓ Exportable report</li><li>✓ Guided recommendations</li></ul><button className="upgrade-btn" onClick={()=>setShowCheckout(true)}>Preview premium checkout ↗</button><small>Demo only · No payment is collected.</small></section>
        </section>
        <footer><span>✳ sitepilot</span><span>Basic metadata audit · Not an official Google score</span></footer>
      </section>
      {showCheckout && <div className="modal-backdrop" role="presentation" onClick={()=>setShowCheckout(false)}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowCheckout(false)}>×</button><div className="upgrade-symbol">✦</div><div className="eyebrow">CHECKOUT PREVIEW</div><h2 id="checkout-title">Premium report</h2><p>This prototype does not process real payments. A production checkout would create an order on the server and verify the payment provider's confirmation before unlocking the report.</p><div className="demo-notice">SIMULATED CHECKOUT · NO CHARGE</div><button className="upgrade-btn" onClick={()=>setShowCheckout(false)}>Got it</button></div></div>}
      <a className="whatsapp-fab" href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="Open WhatsApp follow-up">◉ <span>WhatsApp follow-up</span></a>
    </main>
  );
}
