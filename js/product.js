// ============================================================
// Nécessite js/products-data.js chargé avant ce fichier
// ============================================================

const params = new URLSearchParams(window.location.search);
const familyId = params.get('id') || productFamilies[0].id;
const family = productFamilies.find(f => f.id === familyId) || productFamilies[0];

let colorId = params.get('color');
if (!colorId || !family.colors.find(c => c.id === colorId)) {
    colorId = family.colors[0].id;
}
let currentColor = family.colors.find(c => c.id === colorId);

if (typeof trackEvent === 'function') {
    trackEvent('Vue produit', { produit: family.id, nom: family.name, couleur: currentColor.label });
}

// Tailles
const taillesContainer = document.getElementById('tailles-container');
taillesContainer.innerHTML = family.tailles.map(t => `
    <button class="taille-btn" onclick="selectTaille(this)">${t}</button>
`).join('');
// Beaucoup de tailles (sarouels 38 → 60) : grille de 6 par ligne au lieu d'une ligne qui déborde
taillesContainer.classList.toggle('product-tailles--grid', family.tailles.length > 8);

// Infos générales
document.getElementById('product-title').textContent = family.name;

// Format d'image : par défaut portrait 3/4 (vêtements), certains produits (accessoires) préfèrent un crop plus large.
const mainImgWrapEl = document.querySelector('.product-main-img');
if (family.imageRatio && mainImgWrapEl) mainImgWrapEl.style.aspectRatio = family.imageRatio;


// Prix : le mode de réception (et son éventuel supplément de livraison) se
// choisit maintenant à l'étape "Livraison" du panier, pas sur la fiche produit.
const prixMainEl = document.getElementById('product-prix-main');
if (prixMainEl) prixMainEl.textContent = family.prix;

// Offre groupée (ex: 2 sarouels = livraison offerte) — ligne compacte sous le prix
const offerLineEl = document.getElementById('product-offer-line');
if (offerLineEl && family.offre) {
    offerLineEl.style.display = '';
    offerLineEl.innerHTML = `✦ ${family.offre.titre}<span class="product-offer-detail">${family.offre.detail}</span>`;
}

document.getElementById('product-desc').textContent = family.desc;
seoProduct(family, collections.find(c => c.id === family.collection));

// Détermine si une couleur est claire (pour ajouter un léger contour au swatch)
function isLightColor(hex) {
    const c = hex.replace('#', '');
    const r = parseInt(c.substr(0, 2), 16), g = parseInt(c.substr(2, 2), 16), b = parseInt(c.substr(4, 2), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 200;
}

// Pastilles de couleur
const colorisDiv = document.getElementById('product-coloris');
function renderColorSwatches() {
    // Le nom du coloris est écrit à côté du libellé : deux pastilles sombres
    // (noir / bleu marine) ne se distinguent pas à l'œil à cette taille.
    const currentLabel = document.getElementById('product-coloris-current');
    if (currentLabel) currentLabel.textContent = currentColor.label;

    colorisDiv.innerHTML = '';
    family.colors.forEach(c => {
        const btn = document.createElement('button');
        btn.className = 'coloris-btn' + (c.id === currentColor.id ? ' active' : '');
        btn.style.background = c.hex;
        btn.title = c.label;
        btn.style.outline = isLightColor(c.hex) ? '1px solid #ddd' : 'none';
        btn.addEventListener('click', () => {
            currentColor = c;
            history.replaceState(null, '', `product.html?id=${family.id}&color=${c.id}`);
            renderColorSwatches();
            renderGallery();
            renderColorDesc();
        });
        colorisDiv.appendChild(btn);
    });
}

// Le site ne montre qu'une partie des coloris : on le dit juste sous les
// pastilles, là où le client se demande si c'est tout ce qui existe. Pas sur
// les accessoires, qui sont, eux, montrés en entier.
function renderColorisMore() {
    const el = document.getElementById('product-coloris-more');
    if (!el || typeof messageAutresColoris === 'undefined') return;
    if (family.collection === 'accessoires') return;
    el.innerHTML = `${messageAutresColoris.texte}
        <a href="${messageAutresColoris.instagram}" target="_blank" rel="noopener">Instagram</a>
        <span aria-hidden="true">·</span>
        <a href="${messageAutresColoris.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>`;
    el.hidden = false;
}

// Phrase propre au coloris affiché (ex. Jubba) — s'ajoute sous la description
// commune et change à chaque changement de couleur. Absente = rien n'est affiché.
function renderColorDesc() {
    const el = document.getElementById('product-desc-color');
    if (!el) return;
    el.textContent = currentColor.descCouleur || '';
    el.hidden = !currentColor.descCouleur;
}

// Image principale + miniatures (carousel)
let galleryImages = [];
let galleryIndex = 0;

function renderGallery() {
    const mainImg = document.getElementById('main-img');
    const mainImgWrap = document.querySelector('.product-main-img');
    const thumbsContainer = document.getElementById('product-thumbnails');
    const images = (currentColor.images && currentColor.images.length) ? currentColor.images : [];
    galleryImages = images;
    galleryIndex = 0;

    // Flèches (créées une seule fois, réutilisées à chaque changement de couleur)
    let prevBtn = document.getElementById('gallery-prev');
    let nextBtn = document.getElementById('gallery-next');
    if (!prevBtn && mainImgWrap) {
        prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.id = 'gallery-prev';
        prevBtn.className = 'gallery-arrow gallery-arrow-left';
        prevBtn.setAttribute('aria-label', 'Photo précédente');
        prevBtn.textContent = '‹';
        prevBtn.addEventListener('click', () => goToImage(galleryIndex - 1));
        mainImgWrap.appendChild(prevBtn);

        nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.id = 'gallery-next';
        nextBtn.className = 'gallery-arrow gallery-arrow-right';
        nextBtn.setAttribute('aria-label', 'Photo suivante');
        nextBtn.textContent = '›';
        nextBtn.addEventListener('click', () => goToImage(galleryIndex + 1));
        mainImgWrap.appendChild(nextBtn);
    }

    if (images.length === 0) {
        mainImg.style.display = 'none';
        mainImg.removeAttribute('src');
        mainImgWrap.style.background = currentColor.hex;
        thumbsContainer.innerHTML = '';
        thumbsContainer.style.display = 'none';
        if (prevBtn) prevBtn.style.display = 'none';
        if (nextBtn) nextBtn.style.display = 'none';
        return;
    }

    mainImgWrap.style.background = '';
    mainImg.style.display = '';
    mainImg.src = images[0];
    mainImg.alt = `${family.name} — ${currentColor.label}`;

    const showArrows = images.length > 1;
    if (prevBtn) prevBtn.style.display = showArrows ? '' : 'none';
    if (nextBtn) nextBtn.style.display = showArrows ? '' : 'none';

    if (images.length > 1) {
        thumbsContainer.style.display = 'flex';
        thumbsContainer.innerHTML = images.map((img, i) => `
            <div class="product-thumb${i === 0 ? ' active' : ''}" data-index="${i}"${family.imageRatio ? ` style="aspect-ratio:${family.imageRatio}"` : ''}>
                <img src="${img}" alt="${family.name} miniature ${i + 1}">
            </div>
        `).join('');
        thumbsContainer.querySelectorAll('.product-thumb').forEach(thumb => {
            thumb.addEventListener('click', () => {
                goToImage(parseInt(thumb.dataset.index, 10));
            });
        });
    } else {
        thumbsContainer.style.display = 'none';
        thumbsContainer.innerHTML = '';
    }
}

function goToImage(index) {
    if (!galleryImages.length) return;
    galleryIndex = (index + galleryImages.length) % galleryImages.length; // boucle en continu
    const mainImg = document.getElementById('main-img');
    const thumbsContainer = document.getElementById('product-thumbnails');
    mainImg.src = galleryImages[galleryIndex];
    if (thumbsContainer) {
        thumbsContainer.querySelectorAll('.product-thumb').forEach(t => {
            t.classList.toggle('active', parseInt(t.dataset.index, 10) === galleryIndex);
        });
    }
}

renderColorSwatches();
renderColorisMore();
renderGallery();
renderColorDesc();

// Taille
// Longueur au choix (Jubba) — même mécanique que les tailles, sans incidence
// sur le prix. Le bloc reste masqué pour les produits sans `longueurs`.
// Le repère ("Au niveau du genou") est écrit sur le bouton lui-même : seul
// "Long / Mi-long / Court" ne dit pas où tombe le vêtement.
let longueurChoisie = '';
if (family.longueurs) {
    const block = document.getElementById('longueur-block');
    const container = document.getElementById('longueurs-container');
    if (block && container) {
        block.hidden = false;
        container.innerHTML = family.longueurs.map(l => {
            const note = (family.longueursNote && family.longueursNote[l]) || '';
            return `
            <button class="taille-btn longueur-btn" data-longueur="${l}" onclick="selectLongueur(this)">
                <span class="longueur-btn-main">${l}</span>
                ${note ? `<span class="longueur-btn-sub">${note}</span>` : ''}
            </button>`;
        }).join('');
    }
    const guideLink = document.getElementById('longueur-guide-link');
    if (family.longueurGuide && guideLink) guideLink.style.display = '';
}
function selectLongueur(btn) {
    document.querySelectorAll('#longueurs-container .taille-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    longueurChoisie = btn.dataset.longueur;
}

// Visuel comparant les 3 longueurs — image, ou vidéo si le fichier est un .mp4
function openLongueurGuide() {
    if (!family.longueurGuide) return;
    lightboxOpen(family.longueurGuide, `${family.name} — les trois longueurs au choix`, family.longueurGuidePoster);
}

let tailleChoisie = '';
function selectTaille(btn) {
    // Scopé au conteneur : les boutons de longueur partagent la classe .taille-btn
    document.querySelectorAll('#tailles-container .taille-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    tailleChoisie = btn.textContent;

    // Sarouels : on rappelle le tour de taille complet de la taille choisie
    const info = document.getElementById('product-taille-info');
    const tour = family.tourTaille && family.tourTaille[tailleChoisie];
    if (info) {
        info.textContent = tour ? `Taille ${tailleChoisie} — ${tour} cm de tour de taille complet` : '';
        info.hidden = !tour;
    }
}

// Ajouter au panier
function addCurrentToCart() {
    if (!tailleChoisie) {
        alert('Veuillez choisir une taille.');
        return;
    }
    if (family.longueurs && !longueurChoisie) {
        alert('Veuillez choisir une longueur.');
        return;
    }
    cartAddItem(family.id, currentColor.id, tailleChoisie, longueurChoisie);
}

// Gabarit du mannequin (ex. sarouels) — la taille portée s'ajoute dès qu'elle est renseignée
const mannequinEl = document.getElementById('product-mannequin');
if (family.mannequin && mannequinEl) {
    const m = family.mannequin;
    mannequinEl.textContent = `Le mannequin mesure ${m.taille} pour ${m.poids}${m.porte ? ` et porte une taille ${m.porte}` : ''}.`;
    mannequinEl.hidden = false;
}

// Service demi-mesure (sarouels) — le lien ouvre l'affiche du service
const serviceLink = document.getElementById('product-service-link');
if (family.ajustementSunnah === 'optionnel' && serviceLink) serviceLink.hidden = false;

// Note Sunnah propre au produit (sinon on garde le texte par défaut de product.html,
// écrit pour les sarouels/jubbas : « Longueur aux chevilles… »)
const sunnahNoteEl = document.getElementById('product-sunnah-note');
if (family.sunnahNote && sunnahNoteEl) sunnahNoteEl.textContent = family.sunnahNote;

// Guide des tailles — n'apparaît que si ce produit a un tailleGuide défini
const sizeGuideLink = document.getElementById('size-guide-link');
if (family.tailleGuide && sizeGuideLink) {
    sizeGuideLink.style.display = '';
}

function openSizeGuide() {
    if (!family.tailleGuide) return;
    document.getElementById('size-guide-title').textContent = family.name;

    const { columns, rows } = family.tailleGuide;
    const thead = `<tr><th>Taille</th>${columns.map(c => `<th>${c}</th>`).join('')}</tr>`;
    const tbody = rows.map(r => `<tr><td>${r.taille}</td>${r.values.map(v => `<td>${v}</td>`).join('')}</tr>`).join('');
    document.getElementById('size-guide-table').innerHTML = thead + tbody;

    document.getElementById('sizeGuideModal').classList.add('open');
}

function closeSizeGuide() {
    document.getElementById('sizeGuideModal').classList.remove('open');
}


// Navigation Adulte/Enfant en haut de page — n'apparaît que s'il y a un vrai choix
const hasAdulte = productFamilies.some(f => f.collection === family.collection && f.cat === 'adulte');
const hasEnfant = productFamilies.some(f => f.collection === family.collection && f.cat === 'enfant');
const navWrapper = document.getElementById('product-nav-cat-wrapper');
if (hasAdulte && hasEnfant) {
    const activeBtn = document.getElementById('btn-' + family.cat);
    if (activeBtn) activeBtn.classList.add('active');
    const productPageEl = document.querySelector('.product-page');
    if (productPageEl) productPageEl.classList.add('has-nav-cat');
} else if (navWrapper) {
    navWrapper.style.display = 'none';
}

function switchCat(cat) {
    const first = productFamilies.find(f => f.collection === family.collection && f.cat === cat);
    if (first) window.location.href = `product.html?id=${first.id}`;
}

// Cross-sell : met en avant les pièces des AUTRES collections en bas de fiche produit

function renderCrossSell() {
    const section = document.getElementById('cross-sell');
    const grid = document.getElementById('cross-sell-grid');
    const titleEl = document.getElementById('cross-sell-title');
    if (!section || !grid) return;

    // On recommande tous les autres produits du site (peu importe la collection),
    // seul le produit actuellement affiché est exclu.
    const otherFamilies = productFamilies.filter(f => f.id !== family.id);
    if (otherFamilies.length === 0) {
        section.style.display = 'none';
        return;
    }

    titleEl.textContent = 'Vous aimerez aussi';

    // Ambiguïté Adulte/Enfant : on ne l'affiche que si les recommandations mélangent les deux
    const needsCatLabel = new Set(otherFamilies.map(f => f.cat)).size > 1;

    // Un "candidat" = un produit (famille), avec une couleur au hasard pour varier
    // l'affichage. Un seul candidat par famille : chaque famille pose le même
    // view-transition-name (product-photo-<id>) que sa fiche produit, donc deux
    // candidats de la même famille dans cette grille créeraient un nom en double
    // et Chrome désactiverait la transition sur toute la page.
    const candidates = otherFamilies.map(f => ({
        family: f,
        color: f.colors[Math.floor(Math.random() * f.colors.length)]
    }));

    // Mélange aléatoire (Fisher-Yates), puis on garde 5 maximum
    for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    const picked = candidates.slice(0, 5);

    grid.innerHTML = picked.map(({ family: f, color }) => {
        const hasImg = color.images && color.images[0];
        const label = needsCatLabel ? `${f.name} ${f.cat === 'adulte' ? 'Adulte' : 'Enfant'}` : f.name;
        const imgStyle = `${f.imageRatio ? `aspect-ratio:${f.imageRatio};` : ''}${hasImg ? '' : `background:${color.hex}`}`;
        return `
        <a class="product-card fade-in" href="product.html?id=${f.id}&color=${color.id}">
            <div class="product-img" style="${imgStyle}">
                ${f.nouveau ? '<span class="collection-card-badge">✦ Nouveau</span>' : ''}
                ${hasImg ? `<img src="${color.images[0]}" alt="${f.name}" loading="lazy">` : ''}
            </div>
            <p class="product-name">${label}</p>
            <p class="product-meta">${color.label}${f.matiere ? ' · ' + f.matiere : ''}</p>
        </a>`;
    }).join('');
}

function observeFadeIns() {
    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.08 });
    document.querySelectorAll('.fade-in').forEach(el => obs.observe(el));
}

// Formulaire contact (identique à script.js — nécessaire car product.html
// n'inclut pas script.js et possède maintenant sa propre section contact)
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const nom     = document.getElementById('contact-nom').value;
        const email   = document.getElementById('contact-email').value;
        const message = document.getElementById('contact-message').value;
        const subject = encodeURIComponent(`[WAQĀR] Message de ${nom}`);
        const body    = encodeURIComponent(`Nom : ${nom}\nEmail : ${email}\n\nMessage :\n${message}\n\n---\nwaqar.fr`);
        window.location.href = `mailto:waqar.1447h@gmail.com?subject=${subject}&body=${body}`;
        setTimeout(() => {
            document.getElementById('contactForm').style.display = 'none';
            document.getElementById('contactSuccess').style.display = 'block';
        }, 800);
    });
}

renderCrossSell();
observeFadeIns();
