/* commun.js — petites fonctions partagées par toutes les pages */

// Affiche un court message de confirmation en bas de l'écran
function lgvToast(message) {
    var toast = document.querySelector('.lgv-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'lgv-toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
        toast.classList.remove('is-visible');
    }, 2600);
}

// Année du copyright toujours à jour
document.querySelectorAll('.copyright').forEach(function (el) {
    el.innerHTML = el.innerHTML.replace(/©\s*20\d\d|&copy;\s*20\d\d/, '© ' + new Date().getFullYear());
});


// Filet de sécurité : si une image optimisée (.webp) manque sur le serveur,
// on affiche l'image d'origine à la place.
var LGV_REPLI = {
    "images/produit-polo-a1.webp": "images/A1.png",
    "images/produit-polo-a2.webp": "images/A2.png",
    "images/about.webp": "images/About.jpg",
    "images/produit-casquette-2.webp": "images/CASQUET 2.png",
    "images/produit-casquette.webp": "images/CASQUET.png",
    "images/cem2-meckhe.webp": "images/CEM2.jpg",
    "images/mains-unies.webp": "images/JUA.jpg",
    "images/membres.webp": "images/Membres.png",
    "images/missions.webp": "images/Missions.png",
    "images/projet1.webp": "images/Projet1.png",
    "images/set-settal-illustration.webp": "images/SEttalii.png",
    "images/set-aka-settalii.webp": "images/Set aka settalii.png",
    "images/produit-carte-1.webp": "images/carte 1.jpg",
    "images/produit-carte-2.webp": "images/carte 2.jpg",
    "images/demonstration.webp": "images/demonstration-4891275_1280.jpg",
    "images/expression.webp": "images/expression-4513446_1280.jpg",
    "images/hero-image.webp": "images/hero-image.jpg",
    "images/march-for-science.webp": "images/march-for-science-2252980_1280.jpg",
    "images/illustration-plage.webp": "images/openart-image_RATO-nbk_1746137033339_raw.jpg",
    "images/planting.webp": "images/planting-1898946_1280.jpg",
    "images/volunteer.webp": "images/volunteer-7788809_1280.jpg",
    "images/nature.webp": "images/nature-3294632_1280.jpg",
    "images/logo-clean-school.webp": "images/Logo Clean'School sans fond blanc.png",
    "images/logo-lagenes.webp": "images/aev.png",
    "images/favicon.png": "images/aev.png"
};
function lgvRepli(img) {
    var src = img.getAttribute('src');
    if (img.dataset.repli || !LGV_REPLI[src]) return;
    img.dataset.repli = '1';
    img.removeAttribute('srcset');
    img.src = LGV_REPLI[src];
}
document.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'IMG') lgvRepli(e.target);
}, true);
Array.prototype.forEach.call(document.images, function (img) {
    if (img.complete && img.naturalWidth === 0) lgvRepli(img);
});

// Même filet de sécurité pour les images de fond définies en CSS
(function () {
    var vus = {};
    Array.prototype.forEach.call(document.querySelectorAll('body *'), function (el) {
        var bg = getComputedStyle(el).backgroundImage;
        if (!bg || bg.indexOf('.webp') === -1) return;
        var m = bg.match(/images\/[^"')]+\.webp/);
        if (!m || !LGV_REPLI[m[0]]) return;
        var cle = m[0];
        (vus[cle] = vus[cle] || []).push({ el: el, bg: bg });
    });
    Object.keys(vus).forEach(function (cle) {
        var test = new Image();
        test.onerror = function () {
            vus[cle].forEach(function (o) {
                o.el.style.backgroundImage = o.bg.split(cle).join(LGV_REPLI[cle]);
            });
        };
        test.src = cle;
    });
})();

// =====================================================================
// Mesure d'audience (Google Analytics) : chargée UNIQUEMENT si le
// visiteur l'accepte. Choix conservé 6 mois, modifiable via le lien
// « Cookies » en bas de chaque page.
// =====================================================================
(function () {
    var GA_ID = 'G-474ZDVGR3M';
    var CLE = 'lgv-consentement';
    var SIX_MOIS = 1000 * 60 * 60 * 24 * 182;

    function lireChoix() {
        try {
            var c = JSON.parse(localStorage.getItem(CLE));
            if (c && (Date.now() - c.date) < SIX_MOIS) return c.choix;
        } catch (e) {}
        return null;
    }
    function enregistrer(choix) {
        try { localStorage.setItem(CLE, JSON.stringify({ choix: choix, date: Date.now() })); } catch (e) {}
    }
    function chargerGA() {
        if (window.__lgvGA) return;
        window.__lgvGA = true;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { dataLayer.push(arguments); };
        gtag('js', new Date());
        gtag('config', GA_ID);
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
        document.head.appendChild(s);
    }
    function effacerCookiesGA() {
        document.cookie.split(';').forEach(function (c) {
            var nom = c.split('=')[0].trim();
            if (nom.indexOf('_ga') === 0) {
                ['', '; domain=.lagenesverte.site', '; domain=lagenesverte.site'].forEach(function (d) {
                    document.cookie = nom + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
                });
            }
        });
    }
    function bandeau() {
        if (document.querySelector('.lgv-cookies')) return;
        var b = document.createElement('div');
        b.className = 'lgv-cookies';
        b.setAttribute('role', 'dialog');
        b.setAttribute('aria-label', 'Choix des cookies de mesure d\'audience');
        b.innerHTML =
            '<p>Nous aimerions compter les visites du site avec Google Analytics, pour savoir quelles pages vous intéressent. ' +
            'Acceptez-vous ces cookies de mesure d\'audience&nbsp;?</p>' +
            '<div class="lgv-cookies__actions">' +
            '<button type="button" class="lgv-cookies__non">Refuser</button>' +
            '<button type="button" class="lgv-cookies__oui">Accepter</button>' +
            '</div>';
        document.body.appendChild(b);
        b.querySelector('.lgv-cookies__oui').addEventListener('click', function () {
            enregistrer('oui'); b.remove(); chargerGA();
        });
        b.querySelector('.lgv-cookies__non').addEventListener('click', function () {
            enregistrer('non'); b.remove(); effacerCookiesGA();
        });
    }

    var choix = lireChoix();
    if (choix === 'oui') chargerGA();
    else if (choix === null) bandeau();

    // Lien « Cookies » dans le pied de page de chaque page
    var bas = document.querySelector('.pied__bas');
    if (bas) {
        var p = document.createElement('p');
        p.className = 'mb-0';
        p.innerHTML = '<button type="button" class="lgv-lien-cookies">Cookies</button>';
        bas.insertBefore(p, bas.lastElementChild);
        p.querySelector('button').addEventListener('click', bandeau);
    }
})();
