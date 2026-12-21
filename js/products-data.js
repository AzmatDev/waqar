// ============================================================
// DONNÉES PARTAGÉES — utilisées par index.html (script.js) et product.html (product.js)
// ============================================================

const collections = [
    {
        id: 'waqar',
        title: 'Collection WAQĀR 1447',
        sub: "Hommes et enfants. Pour la prière, le vendredi, le quotidien.",
        savezLabel: "L'esprit de WAQĀR 1447",
        savezTitle: `La Jubba — <em>l'habit du Prophète ﷺ</em>`,
        savezText1: "La Jubba est le vêtement long et ample que l'on porte par-dessus le Qamis. Contrairement à ce que certains pensent, le Prophète ﷺ portait lui-même des Jubbas — cela est prouvé dans les hadiths authentiques.",
        savezText2: "Ce n'est pas un simple vêtement traditionnel. C'est un habit de la Sunnah, chargé de sens et de noblesse.",
        savezQuote: '« Chaque Jubba que nous proposons est vérifiée selon les critères de la Sunnah. »',
        emptyMessage: "De nouvelles pièces WAQĀR arrivent bientôt, incha'Allah."
    },
    {
        id: 'istiqamah',
        title: 'Collection ISTIQĀMA 1448',
        sub: "Avancer avec droiture, à travers les vêtements du quotidien.",
        savezLabel: "L'esprit d'ISTIQĀMA",
        savezTitle: `Al-Istiqâma — <em>la droiture constante</em>`,
        savezText1: "L'Istiqâma désigne la constance sur le droit chemin : rester droit dans sa foi et ses actes, jour après jour, sans dévier.",
        savezText2: "Chaque pièce de cette collection est pensée pour accompagner cette constance au quotidien — sobre, pudique, et conforme aux critères de la Sunnah.",
        savezQuote: '« Dis : "Je crois en Allah", puis sois droit (istaqim). » — hadith rapporté par Sufyân ibn ʿAbdillah (Sahîh Muslim).',
        emptyMessage: "De nouvelles pièces ISTIQĀMA arrivent bientôt, incha'Allah."
    },
    {
        id: 'nasim',
        title: 'Collection NASĪM',
        sub: "Quand l'élégance rencontre le confort au quotidien.",
        savezLabel: "L'esprit de NASĪM",
        savezTitle: `Nasīm (نسيم) — <em>la brise légère</em>`,
        savezText1: "Nasīm évoque la brise légère et la fraîcheur. Cette collection est pensée pour des vêtements respirants et agréables à porter au quotidien, sans jamais sacrifier la sobriété.",
        savezText2: "Chaque pièce de la collection associe fluidité et finitions soignées — une élégance discrète, conforme aux critères de la Sunnah.",
        savezQuote: '« La fluidité dans la coupe, la légèreté dans le tissu — le confort ne doit rien coûter à la pudeur. »',
        emptyMessage: "De nouvelles pièces NASĪM arrivent bientôt, incha'Allah.",
        video: 'images/collection-nasim/inspiration.mp4',
        // Séries de la collection : la page collection.html affiche chaque série dans sa
        // propre section (titre + sous-titre). Une famille est rattachée via `serie`.
        series: [
            { id: 'serie-1', title: 'Série 1', sub: "Quand l'élégance rencontre le confort au quotidien." },
            { id: 'serie-2', title: 'Série 2', sub: "Une coupe épurée respectueuse de la Sunnah, et la noblesse d'une matière pensée pour affronter la saison." }
        ]
    },
    {
        id: 'accessoires',
        title: 'Accessoires WAQĀR',
        sub: "Les détails qui accompagnent la Sunnah, jusque dans ce qui ne se voit pas.",
        savezLabel: "L'esprit des Accessoires",
        savezTitle: `La Wiqāya — <em>الوقاية, la protection</em>`,
        savezText1: "Il y a des accessoires qu'on porte. Et des accessoires qui nous définissent.",
        savezText2: "Chaque accessoire WAQĀR est choisi avec la même exigence que nos vêtements — y compris dans ce qui ne se voit pas au premier regard.",
        savezQuote: '« Pas de taille unique qui se détend, pas de taqiyya qui glisse pendant la prière. »',
        emptyMessage: "De nouveaux accessoires WAQĀR arrivent bientôt, incha'Allah."
    }
];

// Chaque "famille" = 1 produit (ex: "Jubba Adulte"), décliné en plusieurs couleurs.
// Chaque couleur peut avoir plusieurs photos (galerie/carousel sur la fiche produit).
// Gabarit du mannequin des photos des sarouels, affiché sur leur fiche produit.
// `porte` = taille portée sur les photos — à compléter (laisser '' tant qu'on ne la connaît pas).
const MANNEQUIN_SAROUELS = { taille: '1,70 m', poids: '77 kg', porte: '44' };

// Sarouels : tailles chiffrées de 38 à 60 (S/M/L/XL n'est pas intuitif pour un pantalon).
const TAILLES_SAROUELS = ['38', '40', '42', '44', '46', '48', '50', '52', '54', '56', '58', '60'];

// Tour de taille complet (cm) affiché sous les tailles quand on en choisit une.
// Règle donnée par le frère : tour complet = taille × 2 (38 → 76 cm, 40 → 80 cm, 44 → 88 cm…).
const TOUR_TAILLE_SAROUELS = Object.fromEntries(TAILLES_SAROUELS.map(t => [t, Number(t) * 2]));

const productFamilies = [
    {
        id: 'jubba-adulte',
        collection: 'waqar',
        cat: 'adulte',
        name: 'Jubba',
        prix: '69,90 €',
        prixNote: 'Remise en main propre',
        prixLivraison: '73,90 €',
        prixLivraisonNote: 'Livraison incluse',
        matiere: '95% coton · 5% élasthanne',
        desc: "Une coupe ouverte, un tombé net et fluide. Le tissu suit le mouvement sans rigidité, pour une tenue qui allie aisance, dignité et discrétion. Portée seule sur un qamis ou par-dessus une chemise, du quotidien à la prière du vendredi.",
        tailles: ['S', 'M', 'L', 'XL'],
        // La note par défaut ("Longueur aux chevilles") vaut pour les sarouels/qamis :
        // la Jubba est une pièce ouverte dont la longueur est au choix du client.
        sunnahNote: '✦ Coupe ample et couvrante · Sans logo ostentatoire · Conforme à la Sunnah du Prophète ﷺ',
        // Longueur au choix (même prix) : le client la sélectionne comme une taille.
        // `longueursNote` donne le repère écrit sur le bouton, sous le nom.
        longueurs: ['Long', 'Mi-long', 'Court'],
        longueursNote: {
            'Long': 'En dessous du genou',
            'Mi-long': 'Au niveau du genou',
            'Court': 'Au-dessus du genou'
        },
        // Visuel comparant les 3 longueurs (lien "Guide des longueurs").
        // Vidéo ici : la visionneuse la joue en boucle, l'image sert d'aperçu
        // le temps du chargement.
        longueurGuide: 'images/collection-waqar/video_longueur.mp4',
        longueurGuidePoster: 'images/demi-mesure/guide-longueurs-jubba.jpg',
        // Pastilles : on reprend les codes déjà en usage dans le catalogue
        // (#1A1A1A noir, #243C66 bleu marine…) plutôt que d'en inventer par produit.
        colors: [
            { id: 'beige', label: 'Beige', hex: '#A9916F', descCouleur: "Un beige chaud et naturel, qui s'accorde aussi bien au clair qu'au foncé.", images: ['images/collection-waqar/jubba_beige_1.jpeg', 'images/collection-waqar/jubba_beige_2.jpeg', 'images/collection-waqar/jubba_beige_3.jpeg', 'images/collection-waqar/jubba_beige_4.jpeg'] },
            { id: 'noire', label: 'Noir', hex: '#1A1A1A', descCouleur: "Un noir net et structuré, discret en toute circonstance.", images: ['images/collection-waqar/jubba_noir_1.jpeg', 'images/collection-waqar/jubba_noir_2.jpeg', 'images/collection-waqar/jubba_noir_3.jpeg', 'images/collection-waqar/jubba_noir_4.jpeg', 'images/collection-waqar/jubba_noir_5.jpeg'] },
            { id: 'blanc-casse', label: 'Blanc cassé', hex: '#E9E4D8', descCouleur: "Une teinte douce et lumineuse — la clarté et le soin d'une tenue du vendredi.", images: ['images/collection-waqar/jubba_bc_1.jpeg', 'images/collection-waqar/jubba_bc_2.jpeg', 'images/collection-waqar/jubba_bc_3.jpeg', 'images/collection-waqar/jubba_bc_4.jpeg'] },
            { id: 'marron-cafe', label: 'Marron café', hex: '#3E2C20', descCouleur: "Une teinte profonde, sobre et chaleureuse.", images: ['images/collection-waqar/jubba_marron_1.jpeg', 'images/collection-waqar/jubba_marron_2.jpeg', 'images/collection-waqar/jubba_marron_3.jpeg', 'images/collection-waqar/jubba_marron_4.jpeg'] },
            { id: 'gris', label: 'Gris', hex: '#8C8C8C', descCouleur: "Une teinte nuancée, facile à associer au quotidien.", images: ['images/collection-waqar/jubba_gris_1.jpeg', 'images/collection-waqar/jubba_gris_2.jpeg', 'images/collection-waqar/jubba_gris_3.jpeg', 'images/collection-waqar/jubba_gris_4.jpeg'] },
            { id: 'bleu-marine', label: 'Bleu marine', hex: '#243C66', descCouleur: "Un bleu profond, élégant et discret.", images: ['images/collection-waqar/jubba_bleu_1.jpeg', 'images/collection-waqar/jubba_bleu_2.jpeg', 'images/collection-waqar/jubba_bleu_3.jpeg', 'images/collection-waqar/jubba_bleu_4.jpeg'] },
            { id: 'blanche', label: 'Blanc', hex: '#F3F0EA', descCouleur: "Un blanc franc et lumineux, pour les jours où la tenue se fait plus solennelle.", images: ['images/collection-waqar/jubba_blanc_1.jpeg', 'images/collection-waqar/jubba_blanc_2.jpeg'] }
        ]
    },
    {
        id: 'jubba-enfant',
        collection: 'waqar',
        cat: 'enfant',
        name: 'Jubba',
        prix: '44,90 €',
        matiere: 'Coton Stretch Premium',
        desc: "La Jubba enfant permet au fils de grandir dans la Sunnah dès le plus jeune âge. Même rigueur, même qualité, adaptée aux plus petits.",
        tailles: ['0-2 ans', '2-4 ans', '4-6 ans', '6-8 ans'],
        colors: [
            { id: 'noire', label: 'Noir', hex: '#1A1A1A', images: ['images/collection-waqar/jubba_noir_enfant_1.jpeg'] },
            { id: 'gris', label: 'Gris clair', hex: '#C8C3BA', images: ['images/collection-waqar/jubba_blanc_enfant_1.jpeg'] }
        ]
    },
    {
        id: 'sarouel-adulte',
        collection: 'istiqamah',
        cat: 'adulte',
        name: 'Sarouel Mizân',
        prix: '69,90 €',
        prixNote: 'Remise en main propre',
        prixLivraison: '73,90 €',
        prixLivraisonNote: 'Livraison incluse',
        offre: {
            titre: 'Livraison offerte dès 2 sarouels',
            detail: 'Soit 139,80 € au lieu de 147,80 €'
        },
        matiere: 'Coton Stretch Premium',
        desc: "Le Sarouel Mizân, ample et confortable, conforme aux critères de pudeur de la Sunnah. Disponible en plusieurs coloris, avec le Service demi-mesure offert : un ajustement gratuit à vos mesures, sur simple demande.",
        tailles: TAILLES_SAROUELS,
        tourTaille: TOUR_TAILLE_SAROUELS,
        // Guide des tailles retiré au passage en 38 → 60 (l'ancien était en S/M/L/XL).
        // À recréer quand on aura les mesures de chaque taille. Seule connue pour l'instant :
        // taille 44 = tour de taille 88 cm (44 cm à plat), longueur hanche → cheville 79 cm.
        ajustementSunnah: 'optionnel',
        mannequin: MANNEQUIN_SAROUELS,
        colors: [
            { id: 'beige', label: 'Beige', hex: '#D8C8AE', images: ['images/collection-istiqama/mizan/beige-1.png', 'images/collection-istiqama/mizan/beige-2.png', 'images/collection-istiqama/mizan/beige-3.png', 'images/collection-istiqama/mizan/beige-4.png'] },
            { id: 'kaki', label: 'Kaki', hex: '#6B6E4E', images: ['images/collection-istiqama/mizan/kaki-1.png', 'images/collection-istiqama/mizan/kaki-2.png', 'images/collection-istiqama/mizan/kaki-3.png', 'images/collection-istiqama/mizan/kaki-4.png'] },
            { id: 'noir-intense', label: 'Noir Intense', hex: '#1A1A1A', images: ['images/collection-istiqama/mizan/noir-1.png', 'images/collection-istiqama/mizan/noir-2.png', 'images/collection-istiqama/mizan/noir-3.png'] },
            { id: 'gris-chine', label: 'Gris chiné', hex: '#8C8C8C', images: ['images/collection-istiqama/mizan/gris-chine-1.png', 'images/collection-istiqama/mizan/gris-chine-2.png', 'images/collection-istiqama/mizan/gris-chine-3.png', 'images/collection-istiqama/mizan/gris-chine-4.png'] },
            { id: 'bleu-marine', label: 'Bleu marine', hex: '#243C66', images: ['images/collection-istiqama/mizan/bleu-marine-1.png', 'images/collection-istiqama/mizan/bleu-marine-2.png', 'images/collection-istiqama/mizan/bleu-marine-3.png', 'images/collection-istiqama/mizan/Bleu-marine-4.png'] },
            { id: 'marron-cafe', label: 'Marron café', hex: '#3E2C20', images: ['images/collection-istiqama/mizan/marron-1.jpeg', 'images/collection-istiqama/mizan/marron-2.jpeg', 'images/collection-istiqama/mizan/marron-3.jpeg', 'images/collection-istiqama/mizan/marron-4.jpeg'] }
        ]
    },
    {
        id: 'chemise-sakina-adulte',
        collection: 'istiqamah',
        cat: 'adulte',
        name: 'Chemise Sakīna',
        prix: '49,90 €',
        prixNote: 'Remise en main propre',
        prixLivraison: '52,90 €',
        prixLivraisonNote: 'Livraison incluse',
        matiere: '100% Lin',
        desc: "La Chemise Sakīna, légère et respirante, taillée dans un lin 100% pour une allure pudique et confortable au quotidien. Col Hakim, coupe oversize, manches longues, sans poches.",
        tailles: ['S', 'M', 'L', 'XL'],
        ajustementSunnah: 'obligatoire',
        ajustementSunnahTexte: "Chaque Chemise Sakīna est ajustée sur la longueur des manches, conformément à la Sunnah. Seule la longueur des manches est concernée — la coupe générale ne change pas.",
        ajustementSunnahImage: 'images/collection-istiqama/sakina/guide-manches-chemise.png',
        colors: [
            { id: 'vert-sauge', label: 'Vert Sauge', hex: '#9CAF88', images: ['images/collection-istiqama/sakina/kaki-1.jpeg', 'images/collection-istiqama/sakina/kaki-2.jpeg', 'images/collection-istiqama/sakina/kaki-3.jpeg'] },
            { id: 'marron', label: "Marron terre d'ombre", hex: '#6F4E37', images: ['images/collection-istiqama/sakina/marron-1.jpeg', 'images/collection-istiqama/sakina/marron-2.jpeg', 'images/collection-istiqama/sakina/marron-3.jpeg'] },
            { id: 'beige-lin', label: 'Beige lin naturel', hex: '#E8DCC8', images: ['images/collection-istiqama/sakina/beige-1.jpeg', 'images/collection-istiqama/sakina/beige-2.jpeg', 'images/collection-istiqama/sakina/beige-3.jpeg'] }
        ]
    },
    {
        id: 'sarouel-tawadu-adulte',
        collection: 'istiqamah',
        cat: 'adulte',
        name: "Sarouel Tawādu'",
        prix: '69,90 €',
        prixNote: 'Remise en main propre',
        prixLivraison: '73,90 €',
        prixLivraisonNote: 'Livraison incluse',
        matiere: 'Coton Stretch Premium',
        desc: "Le vrai sarouel : 7 plis pour un volume authentique, taillé en Coton Stretch Premium. Fermeture éclair, bouton, passants, poche principale et poche ticket intégrée.",
        tailles: TAILLES_SAROUELS,
        tourTaille: TOUR_TAILLE_SAROUELS,
        ajustementSunnah: 'optionnel',
        mannequin: MANNEQUIN_SAROUELS,
        colors: [
            { id: 'marron-clair', label: 'Marron Clair', hex: '#9C7A54', images: ['images/collection-istiqama/tawadu/marron-1.jpeg', 'images/collection-istiqama/tawadu/marron-2.jpeg', 'images/collection-istiqama/tawadu/marron-3.jpeg', 'images/collection-istiqama/tawadu/marron-4.jpeg'] },
            { id: 'kaki', label: 'Kaki', hex: '#6B6E4E', images: ['images/collection-istiqama/tawadu/kaki-1.jpeg', 'images/collection-istiqama/tawadu/kaki-2.jpeg', 'images/collection-istiqama/tawadu/kaki-3.jpeg', 'images/collection-istiqama/tawadu/kaki-4.jpeg'] },
            { id: 'noir-intense', label: 'Noir Intense', hex: '#1A1A1A', images: ['images/collection-istiqama/tawadu/noir-1.jpeg', 'images/collection-istiqama/tawadu/noir-2.jpeg', 'images/collection-istiqama/tawadu/noir-3.jpeg', 'images/collection-istiqama/tawadu/noir-4.jpeg'] },
            { id: 'gris-clair', label: 'Gris Clair', hex: '#C8C3BA', images: ['images/collection-istiqama/tawadu/gris-1.jpeg', 'images/collection-istiqama/tawadu/gris-2.jpeg', 'images/collection-istiqama/tawadu/gris-3.jpeg', 'images/collection-istiqama/tawadu/gris-4.jpeg'] },
            { id: 'bleu-marine', label: 'Bleu Marine', hex: '#243C66', images: ['images/collection-istiqama/tawadu/bleu-1.jpeg', 'images/collection-istiqama/tawadu/bleu-2.jpeg', 'images/collection-istiqama/tawadu/bleu-3.jpeg', 'images/collection-istiqama/tawadu/bleu-4.jpeg'] }
        ]
    },
    {
        id: 'chemise-3-btn-adulte',
        collection: 'nasim',
        serie: 'serie-1',
        cat: 'adulte',
        name: 'Chemise 3 Boutons',
        prix: '40,90 €',
        matiere: '100% Coton',
        desc: "Le basique par excellence du vestiaire masculin épuré, disponible en précommande. Conçue pour s'associer parfaitement avec le Sarouel Latīf, cette chemise reflète la gamme Nasīm : un vêtement respirant et agréable à porter au quotidien. Col officier, patte à 3 boutons élégante, une poche poitrine, et une coupe fluide au retombé ample.",
        tailles: ['S', 'M', 'L', 'XL'],
        colors: [
            { id: 'blanc-pur', label: 'Blanc Pur', hex: '#F3F0EA', images: ['images/collection-nasim/chemise-3-btn/blancpure_1.png', 'images/collection-nasim/chemise-3-btn/blancpure_2.png', 'images/collection-nasim/chemise-3-btn/blancpure_3.png', 'images/collection-nasim/chemise-3-btn/blancpure_4.png'] },
            { id: 'gris-anthracite', label: 'Gris Anthracite', hex: '#3A3A3A', images: ['images/collection-nasim/chemise-3-btn/grisanthracite_1.png', 'images/collection-nasim/chemise-3-btn/grisanthracite_2.png', 'images/collection-nasim/chemise-3-btn/grisanthracite_3.png'] },
            { id: 'noir-profond', label: 'Noir Profond', hex: '#141210', images: ['images/collection-nasim/chemise-3-btn/noirprofond_1.jpeg', 'images/collection-nasim/chemise-3-btn/noirprofond_2.jpeg', 'images/collection-nasim/chemise-3-btn/noirprofond_3.jpeg', 'images/collection-nasim/chemise-3-btn/noirprofond_4.jpeg'] }
        ]
    },
    {
        id: 'sarouel-latif-adulte',
        collection: 'nasim',
        serie: 'serie-1',
        cat: 'adulte',
        name: 'Sarouel Latīf',
        prix: '69,90 €',
        matiere: 'Tissu Nid d\'Abeille',
        desc: "L'élégance d'une coupe travaillée alliée à un confort absolu, disponible en précommande. Inspiré de la coupe emblématique Mīzān, le Sarouel Latīf associe une tenue irréprochable et un confort absolu au quotidien. Tissu nid d'abeille texturé, respirant et léger, idéal pour les 4 saisons. Coupe 3 plis, à la retombée fluide et parfaitement structurée, avec une aisance idéale au niveau des cuisses et une tombée nette au-dessus des chevilles.",
        tailles: TAILLES_SAROUELS,
        tourTaille: TOUR_TAILLE_SAROUELS,
        ajustementSunnah: 'optionnel',
        mannequin: MANNEQUIN_SAROUELS,
        colors: [
            { id: 'sable-rose', label: 'Sable Rose', hex: '#D9BEB0', images: ['images/collection-nasim/saroual-latif/sablerose_1.png', 'images/collection-nasim/saroual-latif/sablerose_2.png', 'images/collection-nasim/saroual-latif/sablerose_3.png', 'images/collection-nasim/saroual-latif/sablerose_4.png'] },
            { id: 'taupe', label: 'Taupe', hex: '#453A38', images: ['images/collection-nasim/saroual-latif/taupe_1.png', 'images/collection-nasim/saroual-latif/taupe_2.png', 'images/collection-nasim/saroual-latif/taupe_3.png', 'images/collection-nasim/saroual-latif/taupe_4.png'] },
            { id: 'ardoise', label: 'Ardoise', hex: '#68696E', images: ['images/collection-nasim/saroual-latif/ardoise_1.png', 'images/collection-nasim/saroual-latif/ardoise_2.png', 'images/collection-nasim/saroual-latif/ardoise_3.png', 'images/collection-nasim/saroual-latif/ardoise_4.png'] },
            { id: 'terracotta', label: 'Terracotta', hex: '#583F33', images: ['images/collection-nasim/saroual-latif/terracotta_1.jpeg', 'images/collection-nasim/saroual-latif/terracotta_2.jpeg', 'images/collection-nasim/saroual-latif/terracotta_3.jpeg', 'images/collection-nasim/saroual-latif/terracotta_4.jpeg'] }
        ]
    },
    {
        id: 'chemise-shita-adulte',
        collection: 'nasim',
        serie: 'serie-2',
        cat: 'adulte',
        name: 'Chemise Shitā',
        prix: '64,90 €',
        prixNote: 'Remise en main propre',
        prixLivraison: '67,90 €',
        prixLivraisonNote: 'Livraison incluse',
        matiere: 'Tissu alvéolé texturé · 80% coton, 10% laine, 10% polyester',
        nouveau: true,
        desc: "La sobriété d'une coupe épurée, une exigence respectueuse de la Sunnah, et la noblesse d'une matière pensée pour affronter la saison. Tissu alvéolé texturé (80% coton, 10% laine, 10% polyester) : l'alliance parfaite entre chaleur hivernale, confort et élégance intemporelle, disponible en cinq coloris.",
        tailles: ['S', 'M', 'L', 'XL'],
        // Ajustement des manches proposé en option (la Sakīna, elle, l'inclut d'office).
        // Mode 'optionnel-manches' : case à cocher dédiée au panier, sans champs de mesures.
        sunnahNote: '✦ Manches ajustables selon la Sunnah · Sans logo ostentatoire · Conforme à la Sunnah du Prophète ﷺ',
        ajustementSunnah: 'optionnel-manches',
        ajustementSunnahTexte: "Sur demande, votre Chemise Shitā est ajustée sur la longueur des manches, conformément à la Sunnah. Seule la longueur des manches est concernée — la coupe générale ne change pas.",
        ajustementSunnahImage: 'images/collection-istiqama/sakina/guide-manches-chemise.png',
        colors: [
            { id: 'noir-profond', label: 'Noir profond', hex: '#1A1A1A', images: ['images/collection-nasim/chemise-shita/noir_1.jpeg', 'images/collection-nasim/chemise-shita/noir_2.jpeg', 'images/collection-nasim/chemise-shita/noir_3.jpeg', 'images/collection-nasim/chemise-shita/noir_4.jpeg'] },
            { id: 'blanc-casse', label: 'Blanc cassé', hex: '#E9E4D8', images: ['images/collection-nasim/chemise-shita/blanc_1.jpeg', 'images/collection-nasim/chemise-shita/blanc_2.jpeg', 'images/collection-nasim/chemise-shita/blanc_3.jpeg'] },
            { id: 'beige', label: 'Beige', hex: '#D9CDB8', images: ['images/collection-nasim/chemise-shita/beige_1.jpeg', 'images/collection-nasim/chemise-shita/beige_2.jpeg'] },
            { id: 'marron', label: 'Marron', hex: '#5A3A29', images: ['images/collection-nasim/chemise-shita/marron_1.jpeg', 'images/collection-nasim/chemise-shita/marron_2.jpeg'] },
            { id: 'bleu-marine', label: 'Bleu marine', hex: '#243C66', images: ['images/collection-nasim/chemise-shita/bleue_1.jpeg', 'images/collection-nasim/chemise-shita/bleue_2.jpeg'] }
        ]
    },
    {
        id: 'chemise-talib-adulte',
        collection: 'nasim',
        serie: 'serie-2',
        cat: 'adulte',
        name: 'Chemise Tālib',
        prix: '49,90 €',
        matiere: '100% Coton de qualité supérieure',
        nouveau: true,
        desc: "L'alliance de la tradition et de la fonctionnalité.\n\nDécouvrez la Chemise Tālib, pensée et conçue pour offrir à la fois prestance, confort et sens pratique au quotidien grâce à ses quatre poches caractéristiques.\n\nUn design épuré, respectueux de la Sunnah, taillé pour traverser les saisons avec dignité.\n\nDétails & Finitions :\n• 4 poches fonctionnelles et harmonieusement intégrées\n• Système de fil discret intégré pour faciliter les ablutions en retenant les manches\n• Coupe ample et confortable pour le mouvement\n• Confection soignée pour un tombé irréprochable\n\nCaractéristiques :\n• 100% Coton de qualité supérieure\n• Matière respirante, douce et résistante\n• Confort et aisance au quotidien",
        tailles: ['S', 'M', 'L', 'XL'],
        sunnahNote: '✦ Manches ajustables selon la Sunnah · Sans logo ostentatoire · Conforme à la Sunnah du Prophète ﷺ',
        ajustementSunnah: 'optionnel-manches',
        ajustementSunnahTexte: "Sur demande, votre Chemise Tālib est ajustée sur la longueur des manches, conformément à la Sunnah. Seule la longueur des manches est concernée — la coupe générale ne change pas.",
        ajustementSunnahImage: 'images/collection-istiqama/sakina/guide-manches-chemise.png',
        colors: [
            { id: 'gris', label: 'Gris', hex: '#6B6F7A', images: ['images/collection-nasim/chemise-talib/gris_1.jpeg'] },
            { id: 'noir', label: 'Noir', hex: '#1A1A1A', images: ['images/collection-nasim/chemise-talib/noir_1.jpeg'] },
            { id: 'marron', label: 'Marron', hex: '#5A3A29', images: ['images/collection-nasim/chemise-talib/marron_1.jpeg'] },
            { id: 'bleu-marine', label: 'Bleu marine', hex: '#243C66', images: ['images/collection-nasim/chemise-talib/bleu_1.jpeg'] }
        ]
    },
    {
        id: 'wiqaya',
        collection: 'accessoires',
        cat: 'adulte',
        name: 'La Wiqāya',
        prix: '14,90 €',
        matiere: 'Toile Coton',
        // Pas un vêtement : le crop portrait (3/4) écrase la photo, on préfère du 4:3.
        imageRatio: '4/3',
        desc: "La Wiqāya n'est pas une simple taqiyya. Conçue pour l'homme qui ne fait aucun compromis sur la qualité, même dans ce qui ne se voit pas au premier regard. Toile tissée de première qualité — respirante, légère et durable, confortable en toutes saisons : elle garde la tête au frais en été et protège des courants d'air en hiver.",
        // Tailles = tour de tête exact en cm, pas de taille unique qui se détend.
        tailles: ['54', '55', '56', '57', '58', '59', '60'],
        colors: [
            { id: 'noir', label: 'Noir', hex: '#1A1A1A', images: ['images/wiqaya/noir-1.jpeg'] },
            { id: 'marron', label: 'Marron', hex: '#6F4E37', images: ['images/wiqaya/marron-1.jpeg'] },
            { id: 'vert', label: 'Vert', hex: '#3F4A34', images: ['images/wiqaya/vert-1.jpeg'] },
            { id: 'gris-anthracite', label: 'Gris Anthracite', hex: '#3A3A3A', images: ['images/wiqaya/gris-anthracite-1.jpeg'] },
            { id: 'blanc', label: 'Blanc', hex: '#E8E6E1', images: ['images/wiqaya/blanc-1.jpeg'] },
            { id: 'beige', label: 'Beige', hex: '#E4D9C4', images: ['images/wiqaya/beige-1.jpeg'] },
            { id: 'bleu-marine', label: 'Bleu marine', hex: '#243C66', images: ['images/wiqaya/bleu-marine-1.jpeg'] }
        ]
    }
];

// Message affiché sous les pastilles de coloris, sur toutes les familles sauf les
// accessoires : le site ne montre qu'une partie des coloris disponibles, le reste
// se demande en message privé.
const messageAutresColoris = {
    texte: "D'autres coloris existent, dévoilés petit à petit. Écrivez-nous pour les découvrir et composer votre ensemble.",
    instagram: 'https://instagram.com/waqar_1447',
    whatsapp: 'https://wa.me/33743773555'
};

// Nom du service d'ajustement d'une famille, affiché au client et dans l'email de
// commande : les sarouels ("optionnel") proposent le Service demi-mesure (tour de
// taille, longueur, ampleur) ; la Chemise Sakīna ("obligatoire") et la Chemise Shitā
// ("optionnel-manches") l'ajustement des manches.
function nomServiceAjustement(family) {
    if (family.ajustementSunnah === 'optionnel') return 'Service demi-mesure';
    if (family.ajustementSunnah === 'obligatoire' || family.ajustementSunnah === 'optionnel-manches') return 'Ajustement Sunnah';
    return '';
}

// Chaine WhatsApp de la marque : c'est la que les nouveautes sont annoncees en
// premier. Centralisee ici pour que le lien ne soit ecrit qu'une seule fois,
// comme messageAutresColoris.
const canalWhatsapp = {
    url: 'https://whatsapp.com/channel/0029Vb9Vgmw1SWt7OIBBOB2D',
    nom: 'Waqār_1447'
};

// Rend ce fichier utilisable côté serveur (Vercel / Node, via require()) sans rien
// changer côté navigateur : `module` n'existe pas dans un <script> classique, donc
// ce bloc est ignoré silencieusement sur le site.
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { collections, productFamilies, nomServiceAjustement, messageAutresColoris, canalWhatsapp };
}
