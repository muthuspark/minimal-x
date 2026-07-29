const DEFAULTS = { enabled: true, density: "airy", hideTrends: true, hideSuggestions: true, hideMetrics: true, softenMedia: false };
const toggles = ["enabled", "hideTrends", "hideSuggestions", "hideMetrics", "softenMedia"];

function render(settings) {
  toggles.forEach((key) => { document.getElementById(key).checked = settings[key]; });
  document.querySelectorAll("[data-density]").forEach((button) => {
    button.classList.toggle("active", button.dataset.density === settings.density);
  });
}

chrome.storage.sync.get(DEFAULTS, (settings) => {
  render({ ...DEFAULTS, ...settings });
  toggles.forEach((key) => document.getElementById(key).addEventListener("change", (event) => {
    chrome.storage.sync.set({ [key]: event.target.checked });
  }));
  document.querySelectorAll("[data-density]").forEach((button) => button.addEventListener("click", () => {
    chrome.storage.sync.set({ density: button.dataset.density });
  }));
});
