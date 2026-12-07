// ============================================================
// CODES PROMO WAQĀR — source unique, partagée navigateur / Node
// (même double compatibilité que js/products-data.js).
//
// Le navigateur en a besoin pour le panier (js/cart.js) et le bandeau de
// l'accueil (js/promo-bar.js) ; le serveur en a besoin pour recalculer le
// montant réellement débité (server/pricing.js) — sans quoi PayPal
// encaisserait le plein tarif alors que le client a vu un prix remisé.
//
// Un code = {
//   discount : taux de remise sur le prix des articles (jamais sur le
//              supplément de livraison, qui reste dû en entier) ;
//   label    : affiché dans le panier quand le code est appliqué ;
//   banner   : (facultatif) texte du bandeau défilant de l'accueil.
//              Présent = le bandeau s'affiche, absent = pas de bandeau ;
//   expires  : (facultatif) dernier jour de validité, 'AAAA-MM-JJ' inclus.
//              Passé ce jour le code est refusé et le bandeau disparaît tout
//              seul — rien à retirer à la main ;
//   offre    : (facultatif) offre combinée, voir ci-dessous.
// }
// ============================================================

// Familles concernées par l'offre combinée JUBSA10. Listées explicitement
// plutôt que devinées sur le préfixe de l'id : une remise se vérifie à l'œil.
const PROMO_JUBBAS = ['jubba-adulte', 'jubba-enfant'];
const PROMO_SAROUELS = ['sarouel-adulte', 'sarouel-tawadu-adulte', 'sarouel-latif-adulte'];

const CART_PROMO_CODES = {
    JUBSA10: {
        discount: 0.10,
        label: '-10% sur la jubba et le sarouel',
        banner: '-10% sur jubba + sarouel avec le code JUBSA10 · jusqu’au 20 décembre',
        expires: '2026-12-20',
        // Offre combinée : la remise ne touche que les jubbas et les sarouels,
        // et seulement si le panier contient au moins un de chaque.
        offre: {
            condition: 'Valable sur une jubba et un sarouel achetés ensemble.',
            remise: familyId => PROMO_JUBBAS.includes(familyId) || PROMO_SAROUELS.includes(familyId),
            remplie: familyIds => familyIds.some(id => PROMO_JUBBAS.includes(id))
                                && familyIds.some(id => PROMO_SAROUELS.includes(id))
        }
    }
};

// Codes ayant existé mais désormais expirés. Ils restent listés ici pour afficher
// un message explicite ("ce code n'est plus disponible") au lieu de "Code invalide" :
// les clients qui ont vu passer le code comprennent qu'il a expiré, pas qu'ils se
// sont trompés en le tapant. (Un code encore présent ci-dessus mais dont la date
// `expires` est passée donne le même message, automatiquement.)
const CART_PROMO_CODES_EXPIRES = ['AKHI10'];

// Le code existe-t-il et est-il encore dans sa période de validité ?
// Renvoie l'objet du code, ou null.
function promoCodeValide(code, now) {
    const promo = code ? CART_PROMO_CODES[code] : null;
    if (!promo) return null;
    if (promo.expires) {
        const fin = new Date(promo.expires + 'T23:59:59');
        if (!isNaN(fin) && (now || new Date()) > fin) return null;
    }
    return promo;
}

// Le panier remplit-il la condition du code ? (toujours vrai pour un code sans
// offre combinée). `familyIds` = les ids des familles présentes dans le panier.
function promoConditionRemplie(code, familyIds) {
    const promo = promoCodeValide(code);
    if (!promo) return false;
    if (!promo.offre) return true;
    return promo.offre.remplie(familyIds || []);
}

// Taux de remise à appliquer à UN article donné, compte tenu du panier entier.
// 0 si le code est invalide/expiré, si la condition n'est pas remplie, ou si
// l'article n'est pas concerné par l'offre.
function promoTauxArticle(code, familyId, familyIds) {
    const promo = promoCodeValide(code);
    if (!promo) return 0;
    if (promo.offre) {
        if (!promo.offre.remplie(familyIds || [])) return 0;
        if (!promo.offre.remise(familyId)) return 0;
    }
    return promo.discount || 0;
}

// Premier code actif portant un bandeau (pour js/promo-bar.js).
function promoBandeauActif(now) {
    const code = Object.keys(CART_PROMO_CODES).find(c => {
        const promo = promoCodeValide(c, now);
        return promo && promo.banner;
    });
    return code ? CART_PROMO_CODES[code].banner : null;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        CART_PROMO_CODES,
        CART_PROMO_CODES_EXPIRES,
        promoCodeValide,
        promoConditionRemplie,
        promoTauxArticle,
        promoBandeauActif
    };
}
