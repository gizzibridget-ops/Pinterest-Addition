const themeInput = document.getElementById("themeInput");
const generateBtn = document.getElementById("generateBtn");
const saveThemeBtn = document.getElementById("saveThemeBtn");
const pinGrid = document.getElementById("pinGrid");
const boardTitle = document.getElementById("boardTitle");
const savedThemesList = document.getElementById("savedThemesList");
const loadingSpinner = document.getElementById("loadingSpinner");

let currentTheme = "";
let currentPage = 1;

// Unsplash API
const UNSPLASH_ACCESS_KEY = "gbd-xw_9KYYh-_SM29ksTF8vAnnuraXECYp_ZpQq4ys"; // Replace with your Unsplash Access Key

async function fetchImages(theme, page=1) {
  const response = await fetch(`https://api.unsplash.com/search/photos?query=${theme}&page=${page}&per_page=12&client_id=${UNSPLASH_ACCESS_KEY}`);
  const data = await response.json();
  return data.results;
}

function renderImages(images) {
  images.forEach(img => {
    const pin = document.createElement("div");
    pin.className = "pin";

    pin.innerHTML = `
      <img src="${img.urls.small}" alt="${img.alt_description}" />
      <div class="overlay">📷 ${img.user.name}</div>
    `;

    pinGrid.appendChild(pin);
  });
}

async function generateBoard(theme) {
  if (!theme) return;
  currentTheme = theme;
  currentPage = 1;

  // Fade out old pins
  const existingPins = document.querySelectorAll(".pin");
  existingPins.forEach(pin => pin.classList.add("fade-out"));
  await new Promise(resolve => setTimeout(resolve, 400));

  pinGrid.innerHTML = "";
  boardTitle.textContent = `AI Board: ${theme}`;
  loadingSpinner.style.display = "block";

  const images = await fetchImages(theme, currentPage);
  loadingSpinner.style.display = "none";
  renderImages(images);

  updateSavedThemesUI(theme);
  document.querySelector(".main").scrollTo({ top: 0, behavior: "smooth" });
}

// Save board
saveThemeBtn.addEventListener("click", () => {
  if (!currentTheme) {
    alert("Please generate a board first!");
    return;
  }

  let savedThemes = JSON.parse(localStorage.getItem("savedThemes")) || [];
  if (!savedThemes.includes(currentTheme)) {
    savedThemes.push(currentTheme);
    localStorage.setItem("savedThemes", JSON.stringify(savedThemes));
  }

  updateSavedThemesUI(currentTheme);
});

// Generate button
generateBtn.addEventListener("click", () => {
  const theme = themeInput.value.trim();
  generateBoard(theme);
});

// Saved boards sidebar
function updateSavedThemesUI(selectedTheme = null) {
  savedThemesList.innerHTML = "";
  let savedThemes = JSON.parse(localStorage.getItem("savedThemes")) || [];
  savedThemes.forEach(theme => {
    const li = document.createElement("li");
    li.textContent = theme;
    if (theme === selectedTheme) li.classList.add("selected");

    li.addEventListener("click", () => {
      themeInput.value = theme;
      generateBoard(theme);
      updateSavedThemesUI(theme);
    });

    savedThemesList.appendChild(li);
  });
}

// Infinite scroll
window.addEventListener("scroll", async () => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500) {
    currentPage++;
    loadingSpinner.style.display = "block";
    const images = await fetchImages(currentTheme, currentPage);
    loadingSpinner.style.display = "none";
    renderImages(images);
  }
});

// Initialize saved boards on load
updateSavedThemesUI();

