// ============================================================
// Recalcul du prix d'une commande CÔTÉ SERVEUR.
// Ne jamais faire confiance à un prix envoyé par le navigateur : un client
// pourrait modifier la requête et payer moins cher. On repart des seuls IDs
// (familyId/colorId) et on relit js/products-data.js, la même source que le site.
// ============================================================

const { productFamilies, nomServiceAjustement } = require('../js/products-data.js');
const { promoTauxArticle } = require('../js/promo-codes.js');

function parsePrice(str) {
    return parseFloat(String(str).replace(',', '.').replace(/[^\d.]/g, '')) || 0;
}

function formatPrice(n) {
    return n.toFixed(2).replace('.', ',') + ' €';
}

// items attendus : [{ familyId, colorId, taille, longueur, quantity, ajustementSunnah }]
// Reproduit exactement la logique de js/cart.js (cartSubmitOrder), y compris
// l'offre "livraison offerte dès 2" (ex: Sarouel Mizân) et la remise d'un code
// promo. Le code promo arrive du navigateur mais n'est pas cru sur parole :
// sa validité, sa date et sa condition sont revérifiées ici.
function computeOrderTotal(items, modeReception, promoCode) {
    let offerQty = 0;
    const resolved = items.map(item => {
        const family = productFamilies.find(f => f.id === item.familyId);
        if (!family) throw new Error(`Produit inconnu : ${item.familyId}`);
        const color = family.colors.find(c => c.id === item.colorId) || family.colors[0];
        const quantity = Math.max(1, parseInt(item.quantity, 10) || 1);
        if (family.offre) offerQty += quantity;
        // La longueur arrive du navigateur : on ne garde que celles que le produit
        // propose réellement, pour ne pas recopier n'importe quoi dans l'email.
        const longueur = (family.longueurs || []).includes(item.longueur) ? item.longueur : '';
        return { family, color, quantity, taille: item.taille, longueur, ajustementSunnah: !!item.ajustementSunnah };
    });

    const familyIds = resolved.map(r => r.family.id);

    let total = 0;
    const lignes = resolved.map(r => {
        const livraisonOfferte = r.family.offre && offerQty >= 2;
        const base = parsePrice(r.family.prix);
        const taux = promoTauxArticle(promoCode, r.family.id, familyIds);
        // La remise porte sur le prix des articles, jamais sur le supplément de
        // livraison — même règle que cartCalcUnitPrice dans js/cart.js.
        let prix = base * (1 - taux);
        if (modeReception === 'Livraison' && r.family.prixLivraison && !livraisonOfferte) {
            prix += parsePrice(r.family.prixLivraison) - base;
        }
        const prixStr = formatPrice(prix);
        total += prix * r.quantity;
        return {
            nom: `${r.family.name}${r.family.cat === 'enfant' ? ' Enfant' : ''}`,
            couleur: r.color.label,
            taille: r.taille,
            longueur: r.longueur,
            quantite: r.quantity,
            ajustementSunnah: r.ajustementSunnah,
            service: r.ajustementSunnah ? nomServiceAjustement(r.family) : '',
            prixUnitaire: prixStr
        };
    });

    return { total, lignes };
}

module.exports = { computeOrderTotal };
