// ============================================================
// Bandeau promo défilant, en haut de page.
// Nécessite js/cart.js chargé avant (il lit CART_PROMO_CODES).
//
// Le bandeau s'affiche tout seul dès qu'un code actif porte un texte `banner` ;
// il disparaît quand le code est retiré. Rien d'autre à toucher : pas de HTML
// à éditer, pas de date à surveiller.
//
//   const CART_PROMO_CODES = {
//       AKHI10: { discount: 0.10, label: '-10% sur les articles',
//                 banner: '10% offerts avec le code AKHI10' }
//   };
// ============================================================
(function () {
    if (typeof CART_PROMO_CODES === 'undefined') return;

    const actif = Object.values(CART_PROMO_CODES).find(p => p && p.banner);
    if (!actif) return;

    const bar = document.createElement('div');
    bar.className = 'promo-bar';
    bar.setAttribute('role', 'status');

    const track = document.createElement('div');
    track.className = 'promo-bar-track';

    // Le défilement en boucle translate la piste de -50% : il faut donc deux
    // moitiés identiques. 4 copies par moitié couvrent les écrans larges sans
    // laisser de trou pendant l'animation.
    for (let i = 0; i < 8; i++) {
        const span = document.createElement('span');
        span.textContent = actif.banner;
        // Seule la 1re copie est lue à voix haute : les 7 autres sont décoratives.
        if (i > 0) span.setAttribute('aria-hidden', 'true');
        track.appendChild(span);
    }

    bar.appendChild(track);
    document.body.insertBefore(bar, document.body.firstChild);
    document.body.classList.add('has-promo');
})();
