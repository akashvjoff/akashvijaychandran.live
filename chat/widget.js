/*
 * Akash's AI assistant: floating chat widget.
 * Add this one line before </body> on any page:
 *   <script src="https://YOUR-BOT-DOMAIN/widget.js" defer></script>
 * The button stays fixed in the bottom-right corner while the page scrolls.
 */
(function () {
  if (window.__akashChatWidget) return;
  window.__akashChatWidget = true;

  var script = document.currentScript;
  var BASE = script ? new URL(script.src).origin : location.origin;
  // The chat page sits next to this script: /widget.js -> /?embed=1, /chat/widget.js -> /chat/?embed=1
  var CHAT_URL = new URL("./?embed=1", script ? script.src : location.href).href;

  var host = document.createElement("div");
  host.id = "akash-ai-assistant";
  // Shadow DOM keeps the site's CSS and the widget's CSS from affecting each other.
  var root = host.attachShadow({ mode: "open" });

  root.innerHTML = [
    '<style>',
    ':host { all: initial; }',
    '* { box-sizing: border-box; }',
    '.wrap { position: fixed; right: 20px; bottom: 20px; z-index: 2147483000;',
    '  font-family: "Space Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif; }',
    '.launcher { width: 64px; height: 64px; border-radius: 50%; background: #D4FF00; color: #0A0A0A;',
    '  border: 3px solid #0A0A0A; box-shadow: 4px 4px 0 #0A0A0A; cursor: pointer; display: grid;',
    '  place-items: center; font: 900 20px/1 "Archivo Black", Impact, sans-serif; letter-spacing: -0.02em;',
    '  transition: transform .12s ease, box-shadow .12s ease; position: relative; padding: 0; }',
    '.launcher:hover { transform: translate(-2px, -2px); box-shadow: 6px 6px 0 #0A0A0A; }',
    '.launcher:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0 #0A0A0A; }',
    '.launcher:focus-visible { outline: 3px solid #2D5BFF; outline-offset: 3px; }',
    '.dot { position: absolute; top: -2px; right: -2px; width: 18px; height: 18px; border-radius: 50%;',
    '  background: #FF2D95; border: 3px solid #0A0A0A; }',
    '.tag { position: absolute; right: 78px; bottom: 14px; white-space: nowrap; background: #FF2D95;',
    '  color: #fff; font-weight: 700; font-size: 14px; padding: 8px 12px; border: 3px solid #0A0A0A;',
    '  box-shadow: 3px 3px 0 #0A0A0A; transform: rotate(-2deg); cursor: pointer; }',
    '.panel { position: absolute; right: 0; bottom: 84px; width: 380px; height: min(620px, calc(100vh - 120px));',
    '  background: #FFFEF5; border: 3px solid #0A0A0A; box-shadow: 8px 8px 0 #0A0A0A; display: none;',
    '  flex-direction: column; overflow: hidden; }',
    '.open .panel { display: flex; }',
    '.open .tag, .open .dot { display: none; }',
    '.head { display: flex; align-items: center; gap: 10px; padding: 10px 10px 10px 14px; background: #D4FF00;',
    '  border-bottom: 3px solid #0A0A0A; }',
    '.title { flex: 1; font: 900 15px/1.2 "Archivo Black", Impact, sans-serif; color: #0A0A0A; text-transform: uppercase; }',
    '.title small { display: block; font: 600 11px/1.3 "Space Grotesk", system-ui, sans-serif; text-transform: none; }',
    '.ai { background: #0A0A0A; color: #D4FF00; font: 700 11px/1 "Space Grotesk", system-ui, sans-serif;',
    '  padding: 4px 6px; }',
    '.icon { width: 34px; height: 34px; background: #FFFEF5; border: 2px solid #0A0A0A; box-shadow: 2px 2px 0 #0A0A0A;',
    '  display: grid; place-items: center; cursor: pointer; color: #0A0A0A; padding: 0; }',
    '.icon:hover { background: #fff; }',
    'iframe { flex: 1; width: 100%; border: 0; background: #FFFEF5; }',
    '@media (max-width: 480px) {',
    '  .wrap { right: 14px; bottom: 14px; }',
    '  .panel { position: fixed; inset: 0; width: auto; height: auto; border: 0; box-shadow: none; }',
    '  .open .launcher { display: none; }',
    '  .tag { display: none; }',
    '}',
    '@media (prefers-reduced-motion: reduce) { .launcher { transition: none; } }',
    '</style>',
    '<div class="wrap" part="wrap">',
    '  <div class="panel" role="dialog" aria-label="Chat with Akash\'s AI assistant">',
    '    <div class="head">',
    '      <div class="title">Akash\'s AI Assistant<small>Not Akash himself. Ask about his work or FiguredIt.</small></div>',
    '      <span class="ai">AI</span>',
    '      <button class="icon" data-act="new" title="New chat" aria-label="New chat">',
    '        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    '      </button>',
    '      <button class="icon" data-act="close" title="Close" aria-label="Close chat">',
    '        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    '      </button>',
    '    </div>',
    '  </div>',
    '  <div class="tag" data-act="open">Ask my AI assistant</div>',
    '  <button class="launcher" data-act="toggle" aria-label="Chat with Akash\'s AI assistant" aria-expanded="false">',
    '    AV<span class="dot" aria-hidden="true"></span>',
    '  </button>',
    '</div>'
  ].join("");

  var wrap = root.querySelector(".wrap");
  var panel = root.querySelector(".panel");
  var launcher = root.querySelector(".launcher");
  var frame = null;

  function setOpen(open) {
    if (open && !frame) {
      // Load the chat only when first opened, so the site itself stays fast.
      frame = document.createElement("iframe");
      frame.src = CHAT_URL;
      frame.title = "Akash's AI assistant";
      frame.allow = "clipboard-write";
      panel.appendChild(frame);
    }
    wrap.classList.toggle("open", open);
    launcher.setAttribute("aria-expanded", String(open));
    try { sessionStorage.setItem("akashChatOpen", open ? "1" : "0"); } catch (e) {}
    if (open && frame) setTimeout(function () { frame.focus(); }, 50);
    if (!open) launcher.focus();
  }

  root.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]");
    if (!el) return;
    var act = el.getAttribute("data-act");
    if (act === "toggle") setOpen(!wrap.classList.contains("open"));
    else if (act === "open") setOpen(true);
    else if (act === "close") setOpen(false);
    else if (act === "new" && frame) frame.contentWindow.postMessage({ type: "akash-chat:new" }, BASE);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && wrap.classList.contains("open")) setOpen(false);
  });

  function mount() {
    document.body.appendChild(host);
    try { if (sessionStorage.getItem("akashChatOpen") === "1") setOpen(true); } catch (e) {}
  }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();
