// ============================================================
// Bandeau promo défilant, en haut de page.
// Nécessite js/promo-codes.js chargé avant.
//
// Le bandeau s'affiche tout seul dès qu'un code en cours de validité porte un
// texte `banner` ; il disparaît quand le code est retiré ou quand sa date
// `expires` est passée. Rien d'autre à toucher : pas de HTML à éditer, pas de
// date à surveiller.
// ============================================================
(function () {
    if (typeof promoBandeauActif !== 'function') return;

    const texte = promoBandeauActif();
    if (!texte) return;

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
        span.textContent = texte;
        // Seule la 1re copie est lue à voix haute : les 7 autres sont décoratives.
        if (i > 0) span.setAttribute('aria-hidden', 'true');
        track.appendChild(span);
    }

    bar.appendChild(track);
    document.body.insertBefore(bar, document.body.firstChild);
    document.body.classList.add('has-promo');
})();
