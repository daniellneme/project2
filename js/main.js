// Recipe Box: all page interactivity.
// One file is shared by the three pages, so each section first checks
// that its elements exist on the current page.

// ---------- Dark mode (all pages) ----------

const themeBtn = document.querySelector("#themeBtn");

// Switch data-bs-theme on <html> and update the button text and aria-pressed.
themeBtn.addEventListener("click", () => {
  const root = document.documentElement;
  const goDark = root.getAttribute("data-bs-theme") !== "dark";
  root.setAttribute("data-bs-theme", goDark ? "dark" : "light");
  themeBtn.textContent = goDark ? "Light mode" : "Dark mode";
  themeBtn.setAttribute("aria-pressed", goDark);
});

