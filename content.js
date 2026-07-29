const DEFAULTS = {
  enabled: true,
  density: "airy",
  hideTrends: true,
  hideSuggestions: true,
  hideMetrics: true,
  softenMedia: false
};

function applySettings(settings) {
  const current = { ...DEFAULTS, ...settings };
  const root = document.documentElement;

  root.dataset.quietX = current.enabled ? "on" : "off";
  root.dataset.quietXDensity = current.density;
  root.dataset.quietXTrends = current.hideTrends ? "hide" : "show";
  root.dataset.quietXSuggestions = current.hideSuggestions ? "hide" : "show";
  root.dataset.quietXMetrics = current.hideMetrics ? "hide" : "show";
  root.dataset.quietXMedia = current.softenMedia ? "soft" : "full";
}

chrome.storage.sync.get(DEFAULTS, applySettings);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "sync") return;
  chrome.storage.sync.get(DEFAULTS, applySettings);
});

function classifySidebarModules() {
  document.querySelectorAll('[data-testid="sidebarColumn"] section, [data-testid="sidebarColumn"] [data-testid="placementTracking"]').forEach((module) => {
    if (module.dataset.quietXScanned === "true") return;
    const label = module.innerText.replace(/\s+/g, " ").trim().slice(0, 240).toLowerCase();
    if (!label) return;
    module.dataset.quietXScanned = "true";
    if (/what.s happening|trending|today.s news|live on x|subscribe to premium|who to follow|is hosting|live trading|promoted by/.test(label)) {
      module.dataset.quietXModule = "noise";
    }
    if (/who to follow|people you may know/.test(label)) {
      module.dataset.quietXSuggestion = "true";
    }
  });
}

let scanScheduled = false;
const observer = new MutationObserver(() => {
  if (scanScheduled) return;
  scanScheduled = true;
  setTimeout(() => {
    scanScheduled = false;
    classifySidebarModules();
  }, 120);
});
observer.observe(document.documentElement, { childList: true, subtree: true });
classifySidebarModules();
