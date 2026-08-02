const themeScript = `try {
  var stored = localStorage.getItem("bas-theme");
  var theme = stored === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#111318" : "#FDFDFD");
} catch (error) {
  document.documentElement.dataset.theme = "light";
}`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeScript }} />;
}
