(function () {
  "use strict";
  if (window.__muriloGa4EventsLoaded) return;
  window.__muriloGa4EventsLoaded = true;

  var socialDomains = {
    "instagram.com": "instagram",
    "threads.com": "threads",
    "youtube.com": "youtube",
    "youtu.be": "youtube",
    "tiktok.com": "tiktok",
    "x.com": "x",
    "twitter.com": "x"
  };

  function platformFor(host) {
    host = host.replace(/^www\./, "").toLowerCase();
    var keys = Object.keys(socialDomains);
    for (var i = 0; i < keys.length; i++) {
      if (host === keys[i] || host.endsWith("." + keys[i])) return socialDomains[keys[i]];
    }
    return "";
  }

  function cleanText(value) {
    return (value || "").replace(/\s+/g, " ").trim().slice(0, 120);
  }

  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
    if (!link || typeof window.gtag !== "function") return;

    var rawHref = link.getAttribute("href") || "";
    var label = cleanText(link.innerText || link.getAttribute("aria-label") || link.title);
    var location = link.closest("header") ? "header" :
      (link.closest("footer") ? "footer" : (link.closest("main") ? "main" : "other"));

    if (/^(mailto:|tel:)/i.test(rawHref) ||
        /^(https?:\/\/)?(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(rawHref)) {
      window.gtag("event", "contact_click", {
        contact_method: /^mailto:/i.test(rawHref) ? "email" :
          (/^tel:/i.test(rawHref) ? "phone" : "whatsapp"),
        link_text: label,
        link_location: location,
        page_path: window.location.pathname
      });
      return;
    }

    var url;
    try { url = new URL(rawHref, window.location.href); } catch (_) { return; }
    if (url.protocol !== "http:" && url.protocol !== "https:") return;
    if (url.hostname === window.location.hostname) return;

    var platform = platformFor(url.hostname);
    if (platform) {
      window.gtag("event", "social_profile_click", {
        social_platform: platform,
        link_url: url.href,
        link_text: label,
        link_location: location,
        page_path: window.location.pathname
      });
      return;
    }

    if (url.hostname.replace(/^www\./, "").toLowerCase() === "hotmart.com" ||
        url.hostname.toLowerCase().endsWith(".hotmart.com")) {
      window.gtag("event", "product_interest_click", {
        destination: "hotmart",
        link_url: url.href,
        link_text: label,
        link_location: location,
        page_path: window.location.pathname
      });
      return;
    }

    window.gtag("event", "outbound_link_click", {
      link_domain: url.hostname,
      link_url: url.href,
      link_text: label,
      link_location: location,
      page_path: window.location.pathname
    });
  }, true);
})();