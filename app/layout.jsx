import '@fontsource/cairo/400.css';
import '@fontsource/cairo/600.css';
import '@fontsource/cairo/700.css';
import '@fontsource/cairo/800.css';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import '@fontsource/tajawal/400.css';
import '@fontsource/tajawal/500.css';
import '@fontsource/tajawal/700.css';
import '@fontsource/outfit/400.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import './globals.css';
import Navigation from './components/Navigation';
import PreferencesInit from './components/PreferencesInit';

export const metadata = {
  title: 'MikroTik Analyst',
  description: 'Next.js & Android analytics application for MikroTik RouterOS User Manager',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-font="cairo"
      data-density="compact"
      data-nav-style="compact"
    >
      <body>
        <PreferencesInit />
        <Navigation />
        <main className="app-main">
          {children}
        </main>
        <footer className="app-footer desktop-only-block">
          MikroTik Analyst &copy; {new Date().getFullYear()} &bull; Connected via <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>node-routeros</code>
        </footer>
      </body>
    </html>
  );
}
