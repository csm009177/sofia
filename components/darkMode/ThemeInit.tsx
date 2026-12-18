export default function ThemeInit() {
  const initScript = `
    (function() {
      try {
        var savedTheme = localStorage.getItem('theme');
        var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }

        var savedLocale = localStorage.getItem('locale');
        if (savedLocale === 'ru' || savedLocale === 'ko') {
          document.documentElement.lang = savedLocale;
        }
      } catch (e) {}
    })();
  `;

  return <script dangerouslySetInnerHTML={{ __html: initScript }} />;
}
