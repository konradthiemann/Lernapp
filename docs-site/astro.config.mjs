// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import mermaid from 'astro-mermaid';

// GitHub Pages: https://konradthiemann.github.io/Lernapp/
// `base` MUSS exakt dem (case-sensitive!) Repo-Namen entsprechen, sonst brechen
// die Asset-Pfade (CSS/JS) auf GitHub Pages.
export default defineConfig({
  site: 'https://konradthiemann.github.io',
  base: '/Lernapp/',
  integrations: [
    // astro-mermaid MUSS vor Starlight stehen, damit es die ```mermaid-Blöcke
    // beansprucht. Rendering passiert client-seitig → kein Headless-Browser in CI.
    mermaid({ theme: 'default', autoTheme: true }),
    starlight({
      title: 'Tippkartei Docs',
      description:
        'Karteikarten-Lernapp mit Monkeytype-artigem Tippen: aktiver Abruf, Spaced Repetition (FSRS) und ehrliche Lernwissenschaft.',
      defaultLocale: 'root',
      locales: {
        root: { label: 'Deutsch', lang: 'de' },
      },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/konradthiemann/Lernapp',
        },
      ],
      // Manuell kuratierte Sidebar – mit den realen Slugs synchron halten.
      // Slug-Regel: Dateiname lowercased ohne `.md`; README.md → index (Landing).
      sidebar: [
        { label: 'Start', link: '/' },
        {
          label: 'Nutzung',
          items: [
            { label: 'Bedienung', link: '/nutzung/' },
            { label: 'Datenmodell & JSON-Import', link: '/datenmodell/' },
          ],
        },
        {
          label: 'Hintergrund',
          items: [
            { label: 'Architektur', link: '/architektur/' },
            { label: 'Scheduler (FSRS & SM-2)', link: '/scheduler/' },
            { label: 'Lernwissenschaft', link: '/lernwissenschaft/' },
            { label: 'IServ-Fakten', link: '/iserv-fakten/' },
            { label: 'Roadmap', link: '/roadmap/' },
          ],
        },
      ],
    }),
  ],
});
