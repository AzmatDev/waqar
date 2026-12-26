// ============================================================
// PANIER WAQĀR — nécessite js/products-data.js chargé avant ce fichier.
// Utilisé sur TOUTES les pages : badge nav + panneau coulissant.
// Stockage : localStorage (propre à l'appareil/navigateur du client,
// pas de compte, pas de base de données côté serveur).
// ============================================================

const CART_STORAGE_KEY = 'waqar_cart';

// ---------- Codes promo ----------
// Les codes eux-mêmes sont dans js/promo-codes.js (chargé avant ce fichier),
// parce que le serveur en a besoin aussi pour recalculer le montant débité.
// Remise sur le PRIX DES ARTICLES uniquement — jamais sur le supplément de
// livraison (prixLivraison), qui reste dû en entier même avec un code appliqué.

// Affiche du Service demi-mesure (ouverte par le ⓘ du panier et le bandeau de l'accueil)
const DEMI_MESURE_AFFICHE = 'images/demi-mesure/service-demi-mesure.jpg';

let cartAppliedPromo = null; // code actif appliqué — persiste tant que le panier n'est pas vidé

function cartFormatEuro(n) {
    return n.toFixed(2).replace('.', ',') + ' €';
}

// Les ids des familles présentes dans le panier — ce qu'il faut pour trancher
// une offre combinée (ex: JUBSA10, jubba + sarouel).
function cartFamilyIds() {
    return cartGet().map(item => item.familyId);
}

// Code à transmettre avec la commande : seulement s'il est encore valide ET
// réellement honoré par le panier, pour que l'email ne mentionne jamais une
// remise qui n'a pas été déduite du total.
function cartPromoCodePourCommande() {
    return (promoCodeValide(cartAppliedPromo) && promoConditionRemplie(cartAppliedPromo, cartFamilyIds()))
        ? cartAppliedPromo
        : '';
}

// Prix unitaire final d'un article : base (remisée si code promo actif),
// + supplément livraison plein tarif si mode Livraison choisi et promo "2+
// sarouels" non honorée. C'est la seule fonction qui calcule un prix facturé,
// utilisée par cartRenderBody (estimation) et les 2 flux de soumission.
function cartCalcUnitPrice(family, modeReception, livraisonOfferte) {
    const base = cartFormatPrice(family.prix);
    const promoRate = promoTauxArticle(cartAppliedPromo, family.id, cartFamilyIds());
    const baseApresPromo = base * (1 - promoRate);
    if (modeReception === 'Livraison' && family.prixLivraison && !livraisonOfferte) {
        const delta = cartFormatPrice(family.prixLivraison) - base;
        return baseApresPromo + delta;
    }
    return baseApresPromo;
}

function cartApplyPromo() {
    const input = document.getElementById('cart-promo-input');
    const errorEl = document.getElementById('cart-promo-error');
    if (!input) return;
    const code = (input.value || '').trim().toUpperCase();
    if (!code) return;

    const promo = promoCodeValide(code);

    if (promo && !promoConditionRemplie(code, cartFamilyIds())) {
        // Le code existe mais le panier ne remplit pas sa condition (offre
        // combinée) : on le dit, au lieu de laisser croire à une faute de frappe.
        if (errorEl) {
            errorEl.textContent = promo.offre.condition;
            errorEl.style.display = '';
        }
        return;
    }

    if (promo) {
        cartAppliedPromo = code;
        if (typeof trackEvent === 'function') trackEvent('Code promo appliqué', { code });
        cartRenderBody();
    } else if (errorEl) {
        // Code inconnu, ou connu mais dont la date de validité est passée.
        errorEl.textContent = (CART_PROMO_CODES[code] || CART_PROMO_CODES_EXPIRES.includes(code))
            ? "Ce code n'est plus disponible."
            : 'Code invalide.';
        errorEl.style.display = '';
    }
}

function cartRemovePromo() {
    cartAppliedPromo = null;
    cartRenderBody();
}

// ---------- Stockage ----------
function cartGet() {
    try {
        const raw = localStorage.getItem(CART_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function cartSave(items) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    cartUpdateBadge();
}

function cartLineKey(item) {
    return [item.familyId, item.colorId, item.taille, item.longueur || ''].join('|');
}

// L'Ajustement Sunnah n'est plus choisi par article sur la fiche produit :
// c'est une case globale à l'étape "Livraison" du panier (voir cartShowLivraison),
// appliquée à tous les articles concernés au moment de la commande.
function cartAddItem(familyId, colorId, taille, longueur) {
    const items = cartGet();
    const key = cartLineKey({ familyId, colorId, taille, longueur });
    const existing = items.find(i => cartLineKey(i) === key);
    if (existing) {
        existing.quantity += 1;
    } else {
        items.push({ familyId, colorId, taille, longueur: longueur || '', quantity: 1 });
    }
    cartSave(items);

    if (typeof trackEvent === 'function') {
        trackEvent('Ajout panier', { produit: familyId, couleur: colorId, taille, longueur: longueur || '' });
    }

    // Sur mobile, le panneau prend tout l'écran — on n'ouvre pas automatiquement
    // pour ne pas couper la navigation. On anime juste le badge, l'utilisateur
    // ouvre le panier quand il le souhaite. Sur desktop (simple panneau latéral,
    // moins intrusif), on ouvre directement comme avant.
    if (window.innerWidth <= 480) {
        cartPulseBadge();
    } else {
        cartOpen();
    }
}

function cartPulseBadge() {
    cartInjectPanel();
    const badge = document.getElementById('cart-badge');
    if (!badge) return;
    badge.classList.remove('cart-badge-pulse');
    void badge.offsetWidth; // force le reflow pour pouvoir rejouer l'animation
    badge.classList.add('cart-badge-pulse');
}

function cartRemoveItem(index) {
    const items = cartGet();
    items.splice(index, 1);
    cartSave(items);
    cartRenderBody();
}

function cartChangeQuantity(index, delta) {
    const items = cartGet();
    if (!items[index]) return;
    items[index].quantity = Math.max(1, items[index].quantity + delta);
    cartSave(items);
    cartRenderBody();
}

function cartCount() {
    return cartGet().reduce((sum, i) => sum + i.quantity, 0);
}

function cartUpdateBadge() {
    const badge = document.getElementById('cart-badge');
    if (!badge) return;
    const count = cartCount();
    badge.textContent = count;
    badge.style.display = count > 0 ? '' : 'none';
}

// ---------- Résolution des données produit ----------
function cartResolveItem(item) {
    const family = productFamilies.find(f => f.id === item.familyId);
    if (!family) return null;
    const color = family.colors.find(c => c.id === item.colorId) || family.colors[0];
    return { family, color };
}

function cartFormatPrice(str) {
    return parseFloat(String(str).replace(',', '.').replace(/[^\d.]/g, '')) || 0;
}

// ---------- Injection du panneau (une seule fois par page) ----------
function cartInjectPanel() {
    if (document.getElementById('cart-drawer')) return;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
        <div class="cart-overlay" id="cart-overlay" onclick="cartClose()"></div>
        <div class="cart-drawer" id="cart-drawer">
            <div class="cart-drawer-header">
                <span class="cart-drawer-title">Votre panier</span>
                <button class="cart-drawer-close" onclick="cartClose()" aria-label="Fermer">✕</button>
            </div>
            <div class="cart-drawer-body" id="cart-drawer-body"></div>
        </div>
    `;
    document.body.appendChild(wrapper);
}

function cartOpen() {
    cartInjectPanel();
    document.getElementById('cart-overlay').classList.add('open');
    document.getElementById('cart-drawer').classList.add('open');
    document.body.style.overflow = 'hidden';
    cartRenderBody();
    if (typeof trackEvent === 'function') {
        trackEvent('Panier ouvert', { articles: cartCount() });
    }
}

function cartClose() {
    const overlay = document.getElementById('cart-overlay');
    const drawer = document.getElementById('cart-drawer');
    if (overlay) overlay.classList.remove('open');
    if (drawer) drawer.classList.remove('open');
    document.body.style.overflow = '';
}

// ---------- Étape 1 : liste des articles ----------
function cartRenderBody() {
    const body = document.getElementById('cart-drawer-body');
    if (!body) return;
    const items = cartGet();

    if (items.length === 0) {
        body.innerHTML = `<div class="cart-empty">Votre panier est vide.<br>Découvrez nos <a href="/#collection">collections</a>.</div>`;
        return;
    }

    let total = 0;
    let hasLivraisonOption = false;
    let sarouelCount = 0;

    const rows = items.map((item, index) => {
        const resolved = cartResolveItem(item);
        if (!resolved) return '';
        const { family, color } = resolved;
        const unitPrice = cartCalcUnitPrice(family, '', false); // mode de réception pas encore choisi à cette étape
        total += unitPrice * item.quantity;
        if (family.prixLivraison) hasLivraisonOption = true;
        if (family.offre) sarouelCount += item.quantity;
        const hasImg = color.images && color.images[0];
        const catLabel = family.cat === 'enfant' ? ' Enfant' : '';

        return `
        <div class="cart-item">
            <div class="cart-item-img" style="${hasImg ? '' : `background:${color.hex}`}">
                ${hasImg ? `<img src="${color.images[0]}" alt="${family.name}">` : ''}
            </div>
            <div class="cart-item-info">
                <p class="cart-item-name">${family.name}${catLabel}</p>
                <p class="cart-item-meta">${color.label} · Taille ${item.taille}${item.longueur ? ' · ' + item.longueur : ''}</p>
                <p class="cart-item-price">${cartFormatEuro(unitPrice)}</p>
                <div class="cart-item-qty">
                    <button type="button" onclick="cartChangeQuantity(${index}, -1)" aria-label="Diminuer">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" onclick="cartChangeQuantity(${index}, 1)" aria-label="Augmenter">+</button>
                </div>
            </div>
            <button type="button" class="cart-item-remove" onclick="cartRemoveItem(${index})" aria-label="Retirer">✕</button>
        </div>`;
    }).join('');

    const offerNote = sarouelCount >= 2
        ? `<p class="cart-offer-note">✦ Livraison offerte dès 2 sarouels — confirmé par email.</p>`
        : '';

    // Le panier a pu changer depuis que le code a été saisi (article retiré) :
    // si la condition de l'offre n'est plus remplie, on le dit au lieu
    // d'afficher une remise qui n'est plus comptée dans le total.
    const promoActif = promoCodeValide(cartAppliedPromo);
    const promoHonore = promoActif && promoConditionRemplie(cartAppliedPromo, cartFamilyIds());

    const promoHtml = promoActif ? `
        <p class="cart-promo-applied">${promoHonore
            ? `✓ Code <strong>${cartAppliedPromo}</strong> appliqué — ${promoActif.label}`
            : `Code <strong>${cartAppliedPromo}</strong> non appliqué — ${promoActif.offre.condition}`
        } <button type="button" class="cart-promo-remove" onclick="cartRemovePromo()">Retirer</button></p>
    ` : `
        <div class="cart-promo-form">
            <input type="text" id="cart-promo-input" class="form-control" placeholder="Code promo">
            <button type="button" class="btn-copy-montant" onclick="cartApplyPromo()">Appliquer</button>
        </div>
        <p class="cart-promo-error" id="cart-promo-error" style="display:none;"></p>
    `;

    body.innerHTML = `
        <div class="cart-items">${rows}</div>
        ${offerNote}
        <div class="cart-promo">${promoHtml}</div>
        <div class="cart-total">
            <span>Total estimé</span>
            <strong>${cartFormatEuro(total)}</strong>
        </div>
        <p class="cart-total-note">${hasLivraisonOption ? "Le mode de réception (à l'étape suivante) peut ajuster ce montant. " : ''}Précommande ou paiement immédiat au choix, à l'étape suivante.</p>
        <button class="btn-precommande" onclick="cartShowCheckout()">Valider ma commande →</button>
    `;
}

// ---------- Étape 2 : coordonnées ----------
// Persiste entre les étapes 2 et 3 (le innerHTML du panneau est remplacé à
// chaque étape, donc les valeurs des champs de l'étape 2 seraient sinon perdues).
let cartCheckoutInfo = null;

function cartShowCheckout() {
    const body = document.getElementById('cart-drawer-body');
    if (!body) return;
    const items = cartGet();
    if (items.length === 0) return;

    const d = cartCheckoutInfo || {};

    body.innerHTML = `
        <button type="button" class="cart-back-btn" onclick="cartRenderBody()">← Retour au panier</button>
        <h3 class="cart-checkout-title">Vos coordonnées</h3>
        <form id="cartCoordonneesForm" class="order-modal-form">
            <div class="order-modal-row">
                <div class="form-group">
                    <label class="form-label">Prénom & Nom</label>
                    <input type="text" class="form-control" id="c-nom" required placeholder="Nom Prenom" value="${d.nom || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Email</label>
                    <input type="email" class="form-control" id="c-email" required placeholder="vous@email.com" value="${d.email || ''}">
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Téléphone</label>
                <input type="tel" class="form-control" id="c-tel" required placeholder="+33 6 00 00 00 00" value="${d.tel || ''}">
            </div>
            <div class="form-group">
                <label class="form-label">Adresse</label>
                <input type="text" class="form-control" id="c-adresse" required placeholder="12 rue des Lilas" value="${d.adresse || ''}">
            </div>
            <div class="order-modal-row">
                <div class="form-group">
                    <label class="form-label">Code postal</label>
                    <input type="text" class="form-control" id="c-codepostal" required placeholder="75001" value="${d.codepostal || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Ville</label>
                    <input type="text" class="form-control" id="c-ville" required placeholder="Paris" value="${d.ville || ''}">
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Pays</label>
                <input type="text" class="form-control" id="c-pays" required placeholder="France" value="${d.pays || 'France'}">
            </div>

            <button type="button" class="btn-precommande" onclick="cartGoToLivraison()">Continuer →</button>
        </form>
    `;

    if (typeof trackEvent === 'function') {
        trackEvent('Étape coordonnées atteinte', { articles: cartCount() });
    }
}

function cartGoToLivraison() {
    const form = document.getElementById('cartCoordonneesForm');
    if (form && !form.checkValidity()) {
        form.reportValidity();
        return;
    }
    cartCheckoutInfo = {
        nom: document.getElementById('c-nom').value,
        email: document.getElementById('c-email').value,
        tel: document.getElementById('c-tel').value,
        adresse: document.getElementById('c-adresse').value,
        codepostal: document.getElementById('c-codepostal').value,
        ville: document.getElementById('c-ville').value,
        pays: document.getElementById('c-pays').value
    };
    cartShowLivraison();
}

// ---------- Étape 3 : livraison (taille/poids, Ajustement Sunnah, mode de réception, paiement) ----------
function cartShowLivraison() {
    const body = document.getElementById('cart-drawer-body');
    if (!body) return;
    const items = cartGet();
    if (items.length === 0) return;

    const families = items.map(cartResolveItem).filter(Boolean).map(r => r.family);

    const needsAjustementInfo = families.some(f => f.ajustementSunnah);
    const needsReception = families.some(f => f.prixLivraison);

    // L'Ajustement Sunnah peut être inclus d'office par une famille ("obligatoire")
    // ou proposé en option ("optionnel"). La case à cocher ne gouverne que les
    // familles optionnelles ; les familles obligatoires l'incluent de toute façon.
    const optionnelFamily = families.find(f => f.ajustementSunnah === 'optionnel');
    const obligatoireFamilies = families.filter(f => f.ajustementSunnah === 'obligatoire');
    const infoFamily = optionnelFamily || obligatoireFamilies[0];

    // Familles "optionnel" (les sarouels) = Service demi-mesure : si le client
    // coche, il renseigne ses mesures (les 4 points de l'affiche du service).
    const ajustementBlockHtml = optionnelFamily ? `
            <div class="ajustement-sunnah-block" id="ajustement-sunnah-block">
                <label class="reception-option">
                    <input type="checkbox" id="c-ajustement-sunnah">
                    <span>Service demi-mesure</span>
                    <span class="ajustement-sunnah-free-tag">Gratuit</span>
                    <button type="button" class="info-tooltip-btn" aria-label="Qu'est-ce que le service demi-mesure ?"
                            onclick="event.preventDefault(); lightboxOpen('${DEMI_MESURE_AFFICHE}', 'Service demi-mesure : nous ajustons votre sarouel à vos mesures. 100% gratuit.')">ⓘ</button>
                </label>
                <div class="demi-mesure-fields" id="demi-mesure-fields" hidden>
                    <p class="product-note" style="text-align:left;">Nous ajustons votre sarouel à vos mesures. Pensez aussi à renseigner votre taille et votre poids ci-dessus.</p>
                    <div class="order-modal-row">
                        <div class="form-group">
                            <label class="form-label" for="c-tour-taille">Tour de taille (cm)</label>
                            <input type="number" class="form-control" id="c-tour-taille" min="40" max="200" placeholder="85">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="c-longueur">Longueur souhaitée (cm)</label>
                            <input type="number" class="form-control" id="c-longueur" min="40" max="140" placeholder="95">
                        </div>
                    </div>
                    <p class="product-note" style="text-align:left;">Longueur : de la hanche jusqu'au-dessus de la cheville.</p>
                    <div class="form-group">
                        <label class="form-label" for="c-ampleur">Largeur / ampleur souhaitée</label>
                        <select class="form-control" id="c-ampleur">
                            <option value="Coupe d'origine">Coupe d'origine</option>
                            <option value="Plus ajustée">Plus ajustée (largeur réduite)</option>
                        </select>
                    </div>
                </div>
            </div>
            ${obligatoireFamilies.length ? `<p class="product-note" style="text-align:left;">Ajustement Sunnah inclus d'office pour : ${obligatoireFamilies.map(f => f.name).join(', ')}.</p>` : ''}`
        : (obligatoireFamilies.length ? `
            <div class="ajustement-sunnah-block" id="ajustement-sunnah-block">
                <label class="reception-option">
                    <input type="checkbox" checked disabled>
                    <span>Ajustement Sunnah</span>
                    <span class="ajustement-sunnah-free-tag">Inclus</span>
                    <button type="button" class="info-tooltip-btn" id="info-ajustement-btn">ⓘ</button>
                </label>
                <div class="reception-info reception-info--split" id="info-ajustement-text" style="display:none;">
                    ${infoFamily.ajustementSunnahImage ? `<img alt="Schéma de l'ajustement" class="ajustement-sunnah-img" src="${infoFamily.ajustementSunnahImage}" onerror="this.style.display='none'">` : ''}
                    <p>${infoFamily.ajustementSunnahTexte || ''}</p>
                </div>
            </div>` : '');

    // Familles "optionnel-manches" (Chemise Shitā) : ajustement des manches proposé en
    // option, case dédiée (id distinct de la demi-mesure des sarouels), sans mesures à saisir.
    const manchesFamilies = families.filter(f => f.ajustementSunnah === 'optionnel-manches');
    const manchesBlockHtml = manchesFamilies.length ? `
            <div class="ajustement-sunnah-block" id="ajustement-manches-block">
                <label class="reception-option">
                    <input type="checkbox" id="c-ajustement-manches">
                    <span>Ajustement Sunnah (manches)</span>
                    <span class="ajustement-sunnah-free-tag">Gratuit</span>
                    <button type="button" class="info-tooltip-btn" id="info-manches-btn" aria-label="Qu'est-ce que l'ajustement des manches ?">ⓘ</button>
                </label>
                <div class="reception-info reception-info--split" id="info-manches-text" style="display:none;">
                    ${manchesFamilies[0].ajustementSunnahImage ? `<img alt="Schéma de l'ajustement" class="ajustement-sunnah-img" src="${manchesFamilies[0].ajustementSunnahImage}" onerror="this.style.display='none'">` : ''}
                    <p>${manchesFamilies[0].ajustementSunnahTexte || ''}</p>
                </div>
            </div>` : '';

    body.innerHTML = `
        <button type="button" class="cart-back-btn" onclick="cartShowCheckout()">← Retour aux coordonnées</button>
        <h3 class="cart-checkout-title">Livraison</h3>
        <form id="cartCheckoutForm" class="order-modal-form">

            ${needsAjustementInfo ? `
            <div class="order-modal-row">
                <div class="form-group">
                    <label class="form-label">Votre taille (cm)</label>
                    <input type="number" class="form-control" id="c-taille-cm" min="100" max="230" placeholder="175">
                </div>
                <div class="form-group">
                    <label class="form-label">Votre poids (kg)</label>
                    <input type="number" class="form-control" id="c-poids-kg" min="20" max="250" placeholder="70">
                </div>
            </div>
            <p class="product-note" style="text-align:left;margin-top:-0.5rem;margin-bottom:1.2rem;">Pour mieux vous conseiller sur la taille à choisir.</p>` : ''}

            ${ajustementBlockHtml}
            ${manchesBlockHtml}

            ${needsReception ? `
            <div class="form-group reception-choice">
                <label class="form-label">Mode de réception</label>
                <label class="reception-option">
                    <input type="radio" name="c-reception" value="propre" checked>
                    <span>Remise en main propre</span>
                    <button type="button" class="info-tooltip-btn" id="info-propre-btn">ⓘ</button>
                </label>
                <p class="reception-info" id="info-propre-text" style="display:none;">Remise en main propre à un point de rendez-vous convenu avec nous au préalable. Zones desservies : Paris 19ᵉ, 20ᵉ, 93, 94, 95. Si votre zone n'est pas couverte, la livraison est préférable.</p>
                <label class="reception-option"><input type="radio" name="c-reception" value="livraison"><span>Livraison</span></label>
            </div>` : ''}

            <div class="checkout-mode-choice">
                <label class="reception-option"><input type="radio" name="c-mode" value="precommande" checked><span>Être conseillé(e) avant de payer</span></label>
                <label class="reception-option"><input type="radio" name="c-mode" value="paypal"><span>Je suis sûr(e) de ma taille — Payer maintenant</span></label>
            </div>

            <div id="checkout-precommande-zone">
                <button type="submit" class="btn-precommande" id="cart-submit-btn">Confirmer la commande →</button>
                <p class="product-note">Vous recevrez un email de confirmation, puis nous vous contactons pour vous conseiller avant le paiement.</p>
            </div>

            <div id="checkout-paypal-zone" style="display:none;">
                <button type="button" class="btn-precommande" id="paypalme-submit-btn" onclick="cartSubmitPaypalMe()" style="background:#0070BA;">Continuer vers PayPal →</button>
                <p class="product-note" id="paypal-status-note">Vous serez redirigé vers PayPal pour régler le montant exact. Votre commande est enregistrée dès maintenant.</p>
            </div>
        </form>
    `;

    document.getElementById('cartCheckoutForm').addEventListener('submit', cartSubmitOrder);

    if (typeof trackEvent === 'function') {
        trackEvent('Étape livraison atteinte', { articles: cartCount() });
    }

    // Info-bulles "Remise en main propre" / "Ajustement Sunnah" : clic pour afficher/masquer.
    const infoPropreBtn = document.getElementById('info-propre-btn');
    const infoPropreText = document.getElementById('info-propre-text');
    if (infoPropreBtn && infoPropreText) {
        infoPropreBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            infoPropreText.style.display = infoPropreText.style.display === 'none' ? '' : 'none';
        });
    }
    // Service demi-mesure coché → on affiche les champs de mesures et ils
    // deviennent obligatoires, avec la taille et le poids du haut.
    const demiMesureCheckbox = document.getElementById('c-ajustement-sunnah');
    const demiMesureFields = document.getElementById('demi-mesure-fields');
    if (demiMesureCheckbox && demiMesureFields) {
        demiMesureCheckbox.addEventListener('change', () => {
            const on = demiMesureCheckbox.checked;
            demiMesureFields.hidden = !on;
            ['c-taille-cm', 'c-poids-kg', 'c-tour-taille', 'c-longueur'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.required = on;
            });
        });
    }

    const infoManchesBtn = document.getElementById('info-manches-btn');
    const infoManchesText = document.getElementById('info-manches-text');
    if (infoManchesBtn && infoManchesText) {
        infoManchesBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            infoManchesText.style.display = infoManchesText.style.display === 'none' ? '' : 'none';
        });
    }

    const infoAjustementBtn = document.getElementById('info-ajustement-btn');
    const infoAjustementText = document.getElementById('info-ajustement-text');
    if (infoAjustementBtn && infoAjustementText) {
        infoAjustementBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            infoAjustementText.style.display = infoAjustementText.style.display === 'none' ? '' : 'none';
        });
    }

    const precommandeZone = document.getElementById('checkout-precommande-zone');
    const paypalZone = document.getElementById('checkout-paypal-zone');

    document.querySelectorAll('input[name="c-mode"]').forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.value === 'paypal' && radio.checked) {
                precommandeZone.style.display = 'none';
                paypalZone.style.display = '';
                if (typeof trackEvent === 'function') {
                    trackEvent('Mode paiement choisi', { mode: 'paypal' });
                }
            } else if (radio.checked) {
                precommandeZone.style.display = '';
                paypalZone.style.display = 'none';
                if (typeof trackEvent === 'function') {
                    trackEvent('Mode paiement choisi', { mode: 'precommande' });
                }
            }
        });
    });
}

// ---------- Paiement immédiat par PayPal ----------
let cartPaypalClientIdPromise = null;
let cartPaypalSdkPromise = null;

function cartGetPaypalClientId() {
    if (!cartPaypalClientIdPromise) {
        cartPaypalClientIdPromise = fetch('/api/paypal-config')
            .then(r => r.json())
            .then(d => {
                if (!d.clientId) throw new Error(d.error || 'PayPal non configuré');
                return d.clientId;
            });
    }
    return cartPaypalClientIdPromise;
}

function cartLoadPaypalSdk() {
    if (cartPaypalSdkPromise) return cartPaypalSdkPromise;
    cartPaypalSdkPromise = cartGetPaypalClientId().then(clientId => new Promise((resolve, reject) => {
        if (window.paypal) return resolve(window.paypal);
        const script = document.createElement('script');
        script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=EUR&intent=capture`;
        script.onload = () => resolve(window.paypal);
        script.onerror = () => reject(new Error('Impossible de charger PayPal'));
        document.head.appendChild(script);
    }));
    return cartPaypalSdkPromise;
}

// Coordonnées (étape 2) + mode de réception/taille/poids (étape 3), communs aux
// 2 modes de paiement (précommande et PayPal).
function cartCollectFormPayload() {
    const form = document.getElementById('cartCheckoutForm');
    const tailleCmEl = document.getElementById('c-taille-cm');
    const poidsKgEl = document.getElementById('c-poids-kg');
    const receptionRadio = document.querySelector('input[name="c-reception"]:checked');
    const modeReception = receptionRadio ? (receptionRadio.value === 'livraison' ? 'Livraison' : 'Remise en main propre') : '';

    return {
        form,
        modeReception,
        ...(cartCheckoutInfo || {}),
        tailleCm: tailleCmEl ? tailleCmEl.value : '',
        poidsKg: poidsKgEl ? poidsKgEl.value : '',
        demiMesure: cartDemiMesure()
    };
}

// Mesures du Service demi-mesure, ou null si la case n'est pas cochée.
function cartDemiMesure() {
    const checkbox = document.getElementById('c-ajustement-sunnah');
    if (!checkbox || !checkbox.checked) return null;
    const val = id => { const el = document.getElementById(id); return el ? el.value : ''; };
    return { tourTailleCm: val('c-tour-taille'), longueurCm: val('c-longueur'), ampleur: val('c-ampleur') };
}

// Détermine, pour un article donné, si l'Ajustement Sunnah s'applique : toujours
// vrai pour une famille "obligatoire", sinon dépend de la case globale cochée
// à l'étape Livraison (pertinent seulement pour les familles "optionnel").
function cartAjustementSunnahPourFamille(family) {
    if (family.ajustementSunnah === 'obligatoire') return true;
    if (family.ajustementSunnah === 'optionnel') {
        const checkbox = document.getElementById('c-ajustement-sunnah');
        return checkbox ? checkbox.checked : false;
    }
    if (family.ajustementSunnah === 'optionnel-manches') {
        const checkbox = document.getElementById('c-ajustement-manches');
        return checkbox ? checkbox.checked : false;
    }
    return false;
}

// Panier au format brut (IDs seulement) — le serveur recalcule tout, on ne lui
// envoie jamais de prix déjà calculé côté client.
function cartRawItemsForServer() {
    return cartGet().map(item => {
        const resolved = cartResolveItem(item);
        return {
            familyId: item.familyId,
            colorId: item.colorId,
            taille: item.taille,
            longueur: item.longueur || '',
            quantity: item.quantity,
            ajustementSunnah: resolved ? cartAjustementSunnahPourFamille(resolved.family) : false
        };
    });
}

async function cartRenderPaypalButton() {
    const container = document.getElementById('paypal-button-container');
    const statusNote = document.getElementById('paypal-status-note');
    if (!container) return;

    try {
        const paypal = await cartLoadPaypalSdk();

        paypal.Buttons({
            style: { color: 'black', shape: 'rect', label: 'pay' },

            // Bloque le paiement tant que le formulaire (coordonnées) n'est pas valide.
            onClick: (data, actions) => {
                const { form } = cartCollectFormPayload();
                if (form && !form.checkValidity()) {
                    form.reportValidity();
                    return actions.reject();
                }
                return actions.resolve();
            },

            createOrder: async () => {
                const { modeReception } = cartCollectFormPayload();
                const response = await fetch('/api/paypal-create-order', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ items: cartRawItemsForServer(), modeReception, promoCode: cartPromoCodePourCommande() })
                });
                const data = await response.json();
                if (!data.id) throw new Error(data.error || 'Erreur PayPal');
                return data.id;
            },

            onApprove: async (data) => {
                statusNote.textContent = 'Paiement en cours de confirmation...';
                const payload = cartCollectFormPayload();
                const response = await fetch('/api/paypal-capture-order', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        orderID: data.orderID,
                        items: cartRawItemsForServer(),
                        modeReception: payload.modeReception,
                        promoCode: cartPromoCodePourCommande(),
                        nom: payload.nom,
                        email: payload.email,
                        tel: payload.tel,
                        adresse: payload.adresse,
                        codepostal: payload.codepostal,
                        ville: payload.ville,
                        pays: payload.pays,
                        tailleCm: payload.tailleCm,
                        poidsKg: payload.poidsKg,
                        demiMesure: payload.demiMesure
                    })
                });
                const result = await response.json();

                if (result.success) {
                    if (typeof trackEvent === 'function') {
                        trackEvent('Paiement PayPal réussi', { montant: result.montant });
                    }
                    localStorage.removeItem(CART_STORAGE_KEY);
                    cartAppliedPromo = null;
                    cartUpdateBadge();
                    document.getElementById('cart-drawer-body').innerHTML = `
                        <div class="cart-success">
                            <p class="cart-success-title">Paiement confirmé ✦</p>
                            <p class="cart-success-text">Merci ${payload.nom} ! Votre paiement de ${result.montant} a bien été reçu.<br>Un email de confirmation vous a été envoyé.</p>
                            ${cartCanalNote()}
                        </div>
                    `;
                } else {
                    statusNote.textContent = result.error || 'Une erreur est survenue, merci de réessayer.';
                }
            },

            onCancel: () => {
                statusNote.textContent = 'Paiement annulé.';
                if (typeof trackEvent === 'function') {
                    trackEvent('Paiement PayPal annulé');
                }
            },

            onError: (err) => {
                console.error('Erreur PayPal:', err);
                statusNote.textContent = 'Une erreur est survenue avec PayPal, merci de réessayer.';
            }
        }).render('#paypal-button-container');
    } catch (err) {
        container.innerHTML = '';
        if (statusNote) statusNote.textContent = "Le paiement PayPal n'est pas disponible pour le moment.";
        console.error(err);
    }
}

// ---------- Envoi ----------
async function cartSubmitOrder(e) {
    e.preventDefault();

    const tailleCmEl = document.getElementById('c-taille-cm');
    const poidsKgEl = document.getElementById('c-poids-kg');
    if (tailleCmEl && tailleCmEl.value && (tailleCmEl.value < 100 || tailleCmEl.value > 230)) {
        alert('Merci de renseigner une taille réaliste, entre 100 et 230 cm.');
        return;
    }
    if (poidsKgEl && poidsKgEl.value && (poidsKgEl.value < 20 || poidsKgEl.value > 250)) {
        alert('Merci de renseigner un poids réaliste, entre 20 et 250 kg.');
        return;
    }

    const btn = document.getElementById('cart-submit-btn');
    btn.textContent = 'Envoi en cours...';
    btn.disabled = true;

    const receptionRadio = document.querySelector('input[name="c-reception"]:checked');
    const modeReception = receptionRadio ? (receptionRadio.value === 'livraison' ? 'Livraison' : 'Remise en main propre') : '';

    // Quantité totale d'articles éligibles à une offre du type "livraison offerte dès 2"
    // (ex: Sarouel Mizân) — permet d'honorer réellement la promo dans le prix facturé,
    // au lieu de se contenter de l'afficher dans le panier.
    const offerQty = cartGet().reduce((sum, item) => {
        const r = cartResolveItem(item);
        return sum + ((r && r.family.offre) ? item.quantity : 0);
    }, 0);

    const items = cartGet().map(item => {
        const resolved = cartResolveItem(item);
        if (!resolved) return null;
        const { family, color } = resolved;
        const livraisonOfferte = family.offre && offerQty >= 2;
        const prix = cartCalcUnitPrice(family, modeReception, livraisonOfferte);
        return {
            nom: `${family.name}${family.cat === 'enfant' ? ' Enfant' : ''}`,
            couleur: color.label,
            taille: item.taille,
            longueur: item.longueur || '',
            quantite: item.quantity,
            ajustementSunnah: cartAjustementSunnahPourFamille(family),
            service: cartAjustementSunnahPourFamille(family) ? nomServiceAjustement(family) : '',
            prixUnitaire: cartFormatEuro(prix)
        };
    }).filter(Boolean);

    const payload = {
        items,
        ...(cartCheckoutInfo || {}),
        tailleCm: tailleCmEl ? tailleCmEl.value : '',
        poidsKg: poidsKgEl ? poidsKgEl.value : '',
        demiMesure: cartDemiMesure(),
        modeReception,
        promoCode: cartPromoCodePourCommande()
    };

    try {
        const response = await fetch('/api/send-mail', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await response.json();

        if (data.success) {
            if (typeof trackEvent === 'function') {
                trackEvent('Précommande envoyée', { articles: items.length });
            }
            localStorage.removeItem(CART_STORAGE_KEY);
            cartAppliedPromo = null;
            cartUpdateBadge();

            const waLines = items.map(i => `- ${i.nom} (${i.couleur}, taille ${i.taille}${i.longueur ? ', ' + i.longueur : ''}) x${i.quantite} — ${i.prixUnitaire}`).join('\n');
            const waMessage = `Bonjour, je viens de passer une commande sur le site WAQĀR :\n${waLines}\n\nNom : ${payload.nom}\nMerci de me recontacter pour finaliser ma commande.`;
            const waLink = `https://wa.me/33743773555?text=${encodeURIComponent(waMessage)}`;

            document.getElementById('cart-drawer-body').innerHTML = `
                <div class="cart-success">
                    <p class="cart-success-title">Commande enregistrée ✦</p>
                    <p class="cart-success-text">Un email de confirmation vous a été envoyé.<br>Nous vous contacterons prochainement, incha'Allah.</p>
                    <a href="${waLink}" target="_blank" class="btn-whatsapp">Continuer sur WhatsApp →</a>
                    <p class="cart-total-note" style="margin-top:0.6rem;">Un message avec votre commande est déjà rédigé, il ne vous reste qu'à l'envoyer.</p>
                    ${cartCanalNote()}
                </div>
            `;
        } else {
            btn.textContent = 'Erreur — réessayez';
            btn.disabled = false;
        }
    } catch (err) {
        btn.textContent = 'Erreur — réessayez';
        btn.disabled = false;
    }
}

// Invitation a suivre la chaine WhatsApp, ajoutee a la fin de chaque ecran de
// confirmation : c'est le moment ou le client est le plus dispose a s'abonner.
// Discrete, pour ne pas concurrencer l'action principale de l'ecran.
function cartCanalNote() {
    if (typeof canalWhatsapp === 'undefined') return '';
    return `
        <p class="cart-canal-note">
            Nos nouvelles pièces et nos nouveaux coloris sont annoncés en premier sur notre chaîne WhatsApp.
            <a href="${canalWhatsapp.url}" target="_blank" rel="noopener">Être prévenu des nouveautés →</a>
        </p>`;
}

// ---------- Paiement immédiat via PayPal.Me ----------
// Solution provisoire tant que le compte PayPal du frère n'est pas passé en
// Professionnel avec accès API : pas de confirmation automatique possible, et
// PayPal ne pré-remplit plus fiablement le montant depuis l'URL (bug connu,
// signalé par de nombreux utilisateurs) — on propose donc un bouton "Copier
// le montant" en secours, et une vérification manuelle du frère à réception.
// Le lien pointe vers le "Profil de vendeur" (usage commercial).
const PAYPAL_ME_USERNAME = 'Waqar1447';

function cartCopyMontant(value, btn) {
    const restore = (label) => { setTimeout(() => { btn.textContent = label; }, 1500); };
    const original = btn.textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(() => {
            btn.textContent = 'Copié ✓';
            restore(original);
        }).catch(() => {
            alert(`Montant à copier : ${value}`);
        });
    } else {
        alert(`Montant à copier : ${value}`);
    }
}

async function cartSubmitPaypalMe() {
    const form = document.getElementById('cartCheckoutForm');
    if (form && !form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const tailleCmEl = document.getElementById('c-taille-cm');
    const poidsKgEl = document.getElementById('c-poids-kg');
    if (tailleCmEl && tailleCmEl.value && (tailleCmEl.value < 100 || tailleCmEl.value > 230)) {
        alert('Merci de renseigner une taille réaliste, entre 100 et 230 cm.');
        return;
    }
    if (poidsKgEl && poidsKgEl.value && (poidsKgEl.value < 20 || poidsKgEl.value > 250)) {
        alert('Merci de renseigner un poids réaliste, entre 20 et 250 kg.');
        return;
    }

    const btn = document.getElementById('paypalme-submit-btn');
    btn.textContent = 'Envoi en cours...';
    btn.disabled = true;

    const receptionRadio = document.querySelector('input[name="c-reception"]:checked');
    const modeReception = receptionRadio ? (receptionRadio.value === 'livraison' ? 'Livraison' : 'Remise en main propre') : '';

    // Même logique que la précommande (offre "livraison offerte dès 2 sarouels" incluse).
    const offerQty = cartGet().reduce((sum, item) => {
        const r = cartResolveItem(item);
        return sum + ((r && r.family.offre) ? item.quantity : 0);
    }, 0);

    let total = 0;
    const items = cartGet().map(item => {
        const resolved = cartResolveItem(item);
        if (!resolved) return null;
        const { family, color } = resolved;
        const livraisonOfferte = family.offre && offerQty >= 2;
        const prix = cartCalcUnitPrice(family, modeReception, livraisonOfferte);
        total += prix * item.quantity;
        return {
            nom: `${family.name}${family.cat === 'enfant' ? ' Enfant' : ''}`,
            couleur: color.label,
            taille: item.taille,
            longueur: item.longueur || '',
            quantite: item.quantity,
            ajustementSunnah: cartAjustementSunnahPourFamille(family),
            service: cartAjustementSunnahPourFamille(family) ? nomServiceAjustement(family) : '',
            prixUnitaire: cartFormatEuro(prix)
        };
    }).filter(Boolean);

    const montantStr = cartFormatEuro(total);

    const payload = {
        items,
        ...(cartCheckoutInfo || {}),
        tailleCm: tailleCmEl ? tailleCmEl.value : '',
        poidsKg: poidsKgEl ? poidsKgEl.value : '',
        demiMesure: cartDemiMesure(),
        modeReception,
        promoCode: cartPromoCodePourCommande(),
        paiement: { status: 'pending', methode: 'PayPal.Me', montant: montantStr }
    };

    try {
        const response = await fetch('/api/send-mail', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await response.json();

        if (data.success) {
            if (typeof trackEvent === 'function') {
                trackEvent('Redirection PayPal.Me', { montant: montantStr });
            }
            localStorage.removeItem(CART_STORAGE_KEY);
            cartAppliedPromo = null;
            cartUpdateBadge();

            const paypalMeLink = `https://paypal.me/${PAYPAL_ME_USERNAME}/${total.toFixed(2)}EUR`;
            const montantCopie = total.toFixed(2).replace('.', ',');

            document.getElementById('cart-drawer-body').innerHTML = `
                <div class="cart-success">
                    <p class="cart-success-title">Presque terminé ✦</p>
                    <p class="cart-success-text">Votre commande est enregistrée. Finalisez votre paiement de <strong>${montantStr}</strong> sur PayPal, vous recevrez la confirmation d'expédition juste après, incha'Allah.</p>
                    <div class="paypalme-copy-row">
                        <span>Montant à saisir sur PayPal : <strong>${montantStr}</strong></span>
                        <button type="button" class="btn-copy-montant" onclick="cartCopyMontant('${montantCopie}', this)">📋 Copier le montant</button>
                    </div>
                    <a href="${paypalMeLink}" target="_blank" class="btn-whatsapp" style="background:#0070BA;">Payer sur PayPal →</a>
                    <p class="cart-total-note" style="margin-top:0.6rem;">La page PayPal ne pré-remplit pas toujours le montant : collez-le (Ctrl+V ou appui long) dans le champ prévu, puis vérifiez qu'il indique bien ${montantStr}.</p>
                    ${cartCanalNote()}
                </div>
            `;
        } else {
            btn.textContent = 'Erreur — réessayez';
            btn.disabled = false;
        }
    } catch (err) {
        btn.textContent = 'Erreur — réessayez';
        btn.disabled = false;
    }
}

// ---------- Menu mobile (hamburger) ----------
// Nécessaire car en dessous de 900px, le menu nav ul est masqué par défaut
// (css/style.css) — ce bouton bascule son affichage. Présent sur chaque page
// via cart.js, qui est le seul script chargé partout (product.js/collection.js
// ne le sont pas systématiquement).
function navToggleMobileMenu(btn) {
    const menu = document.querySelector('nav ul');
    if (!menu) return;
    const open = menu.classList.toggle('nav-open');
    btn.classList.toggle('active', open);
}

// Ferme le menu mobile automatiquement après un clic sur un lien, ou en dehors du menu.
document.addEventListener('click', (e) => {
    const menu = document.querySelector('nav ul');
    const hamburger = document.querySelector('.nav-hamburger');
    if (!menu || !menu.classList.contains('nav-open')) return;
    if (hamburger && hamburger.contains(e.target)) return; // déjà géré par son propre onclick
    if (menu.contains(e.target) && e.target.tagName !== 'A') return; // clic dans le menu, pas sur un lien
    menu.classList.remove('nav-open');
    if (hamburger) hamburger.classList.remove('active');
});

// ---------- Visionneuse d'image (pop-up centré) ----------
// Affiche une image en grand au centre de l'écran (ex. affiche du service
// demi-mesure). Ici car cart.js est chargé sur toutes les pages.
// Fermeture : ✕, clic à côté de l'image, ou touche Échap.
function lightboxOpen(src, alt, poster) {
    let box = document.getElementById('lightbox');
    if (!box) {
        box = document.createElement('div');
        box.id = 'lightbox';
        box.className = 'lightbox';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.innerHTML = `
            <button type="button" class="lightbox-close" aria-label="Fermer">✕</button>
            <img class="lightbox-img" alt="">
            <video class="lightbox-img lightbox-video" muted loop playsinline controls style="display:none;"></video>`;
        box.addEventListener('click', (e) => { if (!e.target.classList.contains('lightbox-img')) lightboxClose(); });
        document.body.appendChild(box);
    }
    const img = box.querySelector('.lightbox-img:not(.lightbox-video)');
    const video = box.querySelector('.lightbox-video');
    // Un guide peut être une vidéo (ex. les longueurs de la Jubba, filmées)
    const isVideo = /\.(mp4|webm)(\?|$)/i.test(src);
    if (video) {
        video.style.display = isVideo ? '' : 'none';
        if (isVideo) {
            if (poster) video.poster = poster; else video.removeAttribute('poster');
            video.src = src;
            video.play().catch(() => {});
        } else { video.pause(); video.removeAttribute('src'); }
    }
    img.style.display = isVideo ? 'none' : '';
    if (!isVideo) { img.src = src; img.alt = alt || ''; }
    box.classList.add('open');
    document.body.style.overflow = 'hidden';
    box.querySelector('.lightbox-close').focus();
}

function lightboxClose() {
    const box = document.getElementById('lightbox');
    if (!box || !box.classList.contains('open')) return;
    const video = box.querySelector('.lightbox-video');
    if (video) video.pause();
    box.classList.remove('open');
    // Le panier ouvert en dessous garde la page bloquée
    const drawer = document.getElementById('cart-drawer');
    if (!drawer || !drawer.classList.contains('open')) document.body.style.overflow = '';
}

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') lightboxClose(); });

// ---------- Initialisation (sur chaque page) ----------
cartInjectPanel();
cartUpdateBadge();
