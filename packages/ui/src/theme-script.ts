export const themeInitScript = `
  (function () {
    try {
      var stored = localStorage.getItem("hatch-theme");
      var theme = stored === "light" || stored === "dark" ? stored : "dark";
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = theme;
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(theme);
    } catch (error) {
      document.documentElement.dataset.theme = "dark";
      document.documentElement.style.colorScheme = "dark";
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add("dark");
    }
  })();
`;
