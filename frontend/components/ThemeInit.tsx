// Runs before hydration to prevent theme flash
export default function ThemeInit() {
  const script = `
    (function() {
      try {
        var t = localStorage.getItem('mm_theme');
        if (!t) {
          t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        document.documentElement.setAttribute('data-theme', t);
      } catch(e) {}
    })();
  `;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}