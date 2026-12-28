// src/chrome/theme-boot.js — thème et contraste mémorisés posés AVANT le premier rendu (Nodus 4.29.0, MWG-13).
// Fichier de Nodus (rôle `managed`). Script classique, bloquant, chargé dans <head> AVANT les
// feuilles de style :
//   <script src="./src/chrome/theme-boot.js" data-app="Nom de l'application"></script>
// Sans lui, `data-theme` n'était posé que par src/main.js (module, donc différé) : une page en
// thème sombre choisi s'affichait d'abord claire, puis basculait (flash). Pas de script en ligne :
// la CSP `script-src 'self'` le bloquerait.
// Même clé que preferences.js (`storageKey(APP.name, 'theme')`) : `data-app` porte `APP.name`.
// Contraste (Nodus 6.0.0) : `data-contrast`, clé `…:contrast`, sur le même principe.
// Accorde aussi les <meta name="color-scheme"> et <meta name="theme-color"> au thème forcé
// (MWG-14) ; preferences.js › applyTheme fait de même à chaque changement.
(() => {
  const nom = document.currentScript?.getAttribute('data-app') ?? '';
  const slug =
    nom
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'app';
  let theme = null;
  let contraste = null;
  try {
    theme = window.localStorage.getItem(`${slug}:theme`);
    contraste = window.localStorage.getItem(`${slug}:contrast`);
  } catch {
    return; // stockage bloqué : préférences du système
  }
  if (contraste === 'standard' || contraste === 'more')
    document.documentElement.setAttribute('data-contrast', contraste);
  if (theme !== 'light' && theme !== 'dark') return;
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme);
  for (const m of document.querySelectorAll('meta[name="theme-color"][media]')) {
    const origine = m.getAttribute('media');
    m.setAttribute('data-media', origine);
    const pour = /dark/.test(origine) ? 'dark' : 'light';
    m.setAttribute('media', pour === theme ? 'all' : 'not all');
  }
})();
