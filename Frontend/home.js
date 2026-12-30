"use strict";

const body = document.body;
const themeToggle = document.querySelector(".theme-toggle");
const sideLinks = document.querySelectorAll(".side-link");
const navButtons = document.querySelectorAll("[data-nav]:not(.side-link)");
const toast = document.querySelector("#selection-toast");
const toastTitle = document.querySelector("#toast-title");
const sidebar = document.querySelector("#sidebar");
const sidebarOverlay = document.querySelector("#sidebar-overlay");
const mobileMenu = document.querySelector(".mobile-menu");
const searchInput = document.querySelector("#crop-search");
const searchResults = document.query.querySelector("#search-results");
const cropImage = document.querySelector("#crop-image");
const chooseImage = document.querySelector("#choose-image");
const uploadZone = document.querySelector("#upload-zone");
const uploadPreview = document.querySelector("#upload-preview");
const previewImage = document.querySelector("#preview-image");
const previewImg = document.querySelector("#preview-img");
const analyzeButton = document.querySelector("#analyze-button");
const scanStatus = document.querySelector("#scan-status");
const dateChip = document.querySelector("#date-chip");
const themeColor = document.querySelector('meta[name="theme-color"]');
let toastTimer;

function applyTheme(isDark) {
  body.classList.toggle("dark", isDark);
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", isDark ? "Switch to day theme" : "Switch to night theme");
  themeColor.setAttribute("content", isDark ? "#09130e" : "#f4f8f3");
}

const savedTheme = localStorage.getItem("cropcare-theme");
applyTheme(savedTheme === "dark");

function showToast(title) {
  toastTitle.textContent = `${title} selected`;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function selectNavigation(name) {
  sideLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.nav === name);
  });
  showToast(name);
  closeSidebar();
}

function closeSidebar() {
  sidebar.classList.remove("open");
  sidebarOverlay.classList.remove("show");
  mobileMenu.setAttribute("aria-expanded", "false");
}

navButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    selectNavigation(button.dataset.nav);
  });
});

sideLinks.forEach((link) => {
  link.addEventListener("click", () => selectNavigation(link.dataset.nav));
});

mobileMenu.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  sidebarOverlay.classList.toggle("show", isOpen);
  mobileMenu.setAttribute("aria-expanded", String(isOpen));
});
sidebarOverlay.addEventListener("click", closeSidebar);

themeToggle.addEventListener("click", () => {
  const isDark = body.classList.toggle("dark");
  applyTheme(isDark);
  localStorage.setItem("cropcare-theme", isDark ? "dark" : "light");
  showToast(isDark ? "Night theme" : "Day theme");
});

searchInput.addEventListener("focus", () => {
  if (searchInput.value.trim()) searchResults.classList.add("show");
});
searchInput.addEventListener("input", () => {
  const value = searchInput.value.trim();
  searchResults.innerHTML = "";
  if (!value) {
    searchResults.classList.remove("show");
    return;
  }
  const suggestions = ["Tomato", "Wheat", "Rice", "Leaf disease", "Market price"]
    .filter((item) => item.toLowerCase().includes(value.toLowerCase()));
  searchResults.innerHTML = suggestions.length
    ? suggestions.map((item) => `<span>${item}</span>`).join("")
    : "<span>No matching demo result</span>";
  searchResults.classList.add("show");
});
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    searchResults.classList.remove("show");
    searchInput.blur();
  }
});
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});
searchResults.addEventListener("click", (event) => {
  if (event.target.matches("span")) {
    searchInput.value = event.target.textContent;
    searchResults.classList.remove("show");
    showToast(event.target.textContent);
  }
});

function handleImage(file) {
  if (!file || !file.type.startsWith("image/")) {
    scanStatus.textContent = "Please choose a valid image file.";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    previewImg.src = reader.result;
    uploadPreview.hidden = true;
    previewImage.hidden = false;
    analyzeButton.disabled = false;
    scanStatus.textContent = `${file.name} ready to analyze`;
  };
  reader.readAsDataURL(file);
}

chooseImage.addEventListener("click", () => cropImage.click());
uploadZone.addEventListener("click", (event) => {
  if (event.target.closest("button")) return;
  cropImage.click();
});
cropImage.addEventListener("change", () => handleImage(cropImage.files[0]));
["dragenter", "dragover"].forEach((name) => uploadZone.addEventListener(name, (event) => {
  event.preventDefault();
  uploadZone.classList.add("dragging");
}));
["dragleave", "drop"].forEach((name) => uploadZone.addEventListener(name, (event) => {
  event.preventDefault();
  uploadZone.classList.remove("dragging");
}));
uploadZone.addEventListener("drop", (event) => handleImage(event.dataTransfer.files[0]));

analyzeButton.addEventListener("click", () => {
  analyzeButton.disabled = true;
  scanStatus.textContent = "Analyzing crop image...";
  previewImage.classList.add("analyzing");
  window.setTimeout(() => {
    scanStatus.textContent = "Demo analysis complete — backend connection pending.";
    analyzeButton.disabled = false;
    showToast("Crop scan");
  }, 1300);
});

document.querySelector(".logout-button").addEventListener("click", () => {
  showToast("Log out");
});
document.querySelector(".notification-button").addEventListener("click", () => {
  showToast("Notifications");
});

const today = new Date();
dateChip.textContent = today.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" });
