"use client";

function applyTheme(theme: "light" | "dark") {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("bas-theme", theme);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#111318" : "#FDFDFD");
}

export function ThemeToggle() {
  const toggle = () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  };

  return (
    <button
      className="icon theme-toggle"
      type="button"
      onClick={toggle}
      aria-label="Toggle colour theme"
    >
      <span className="theme-light-label" aria-hidden="true">
        Dark
      </span>
      <span className="theme-dark-label" aria-hidden="true">
        Light
      </span>
    </button>
  );
}
