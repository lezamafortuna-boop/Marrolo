// ── Translations ─────────────────────────────────────
const translations = {
  en: {
    'skip.link': 'Skip to content',
    'nav.collections': 'Collections',
    'nav.designer': 'Designer',
    'nav.lookbook': 'Lookbook',
    'nav.merch': 'Merch',
    'nav.portfolio': 'Portfolio',
    'nav.contact': 'Contact',
    'hero.eyebrow': 'Original clothing design / visual identity',
    'hero.kicker': 'Contemporary fashion for people who dress with confidence, motion, and artistic intent.',
    'hero.cta.primary': 'Explore the Collection',
    'hero.cta.secondary': 'Our Story',
    'ticker.1': 'Made in Vancouver',
    'ticker.2': 'Street-luxury energy',
    'ticker.3': 'Amor por el Proceso',
    'ticker.4': 'Crafted on demand',
    'intro.statement': 'Marrolo builds clothes as visual statements — sharp enough for the editorial page, alive enough for the street — each piece crafted on demand from Vancouver.',
    'collections.eyebrow': 'Featured collections',
    'collections.heading': 'Bold silhouettes, clean discipline.',
    'collection.01.desc': 'Bold statement pieces for those who move on their own terms — raw finishes and sharp silhouettes built around urgency and edge.',
    'collection.02.desc': 'Technical streetwear with electric blue notes, utility rhythm, and soft architectural volume.',
    'collection.03.desc': 'Reflective evening pieces, asymmetric cuts, and luminous yellow-gold details for high-contrast styling.',
    'about.eyebrow': 'Designer story',
    'about.heading': 'A studio language built on love.',
    'about.p1': 'Marrolo started as a school project and quickly became my creative world.',
    'about.p2': 'What began as a place to share my designs and build a portfolio turned into something much bigger when people started connecting with my work. Through fashion, I found a way to express emotions, tell stories, and create pieces that make people feel confident and seen.',
    'about.p3': 'As Marrolo grew, I expanded from one-of-one designs into collections and merchandise, collaborating with magazines, artists, musicians, DJs, singers, and creatives who wanted something unique for their performances, projects, and everyday style.',
    'about.p4': 'Today, Marrolo moves between Mexico and Canada, blending designer fashion with street culture through seasonal collections, custom pieces, and limited-edition merch. Every collection reflects a different feeling, moment, or idea, while staying true to the brand\'s core: self-expression, creativity, and individuality.',
    'about.p5': 'For me, Marrolo has never been just about clothing. It\'s about creating pieces that people can make their own and building a community that isn\'t afraid to stand out.',
    'about.p6': 'And we\'re just getting started.',
    'about.link': 'Explore the visual direction',
    'amores.eyebrow': 'Marrolo Lovers',
    'amores.heading': 'Made with and for love.',
    'philosophy.eyebrow': 'The Amores',
    'philosophy.heading': 'Love is our design language.',
    'principle.01.desc': 'Each garment is a unique expression of identity, made with intention.',
    'principle.02.desc': 'A space for urban style, self-expression, and collective energy.',
    'principle.03.desc': 'Every piece is crafted on demand to minimize waste and maximize care.',
    'principle.04.desc': 'Inclusion and representation at the heart of every collection.',
    'principle.05.desc': 'Dedication in every step: from design sketch to final delivery.',
    'lookbook.eyebrow': 'Lookbook',
    'lookbook.heading': 'Visuals with pace, space, and attitude.',
    'look.01.caption': 'Shadow Coat / Red Signal',
    'look.02.caption': 'Blue Form / Utility Line',
    'look.03.caption': 'Chrome Drape / Heat Mark',
    'look.04.caption': 'Studio Set / Marrolo Forms',
    'store.eyebrow': 'On-demand production',
    'store.heading': 'Each Marrolo piece is created uniquely for you.',
    'store.cta': 'Join the list',
    'merch.eyebrow': 'Merchandise',
    'merch.heading': 'Wear Marrolo.',
    'merch.note': 'Small-run energy. Made to order in Vancouver.',
    'merch.category': 'Limited merchandise',
    'merch.product': 'Marrolo merch look',
    'merch.made': 'Made to order',
    'merch.available': 'Available',
    'merch.soldout': 'Sold out',
    'merch.footer': 'Every piece is made on demand to minimize waste.',
    'merch.cta': 'Request a Piece',
    'contact.eyebrow': 'Contact / social',
    'contact.heading': 'Bring the next Marrolo piece into focus.',
    'contact.desc': 'For styling requests, collection previews, editorial pulls, and collaboration inquiries.',
    'footer.tagline': 'Contemporary fashion design',
    'aria.theme': 'Toggle dark mode',
    'aria.menu.open': 'Open menu',
    'aria.menu.close': 'Close menu',
    'aria.lang': 'Switch to Spanish',
    'portfolio.sidebar.eyebrow': 'Portfolio',
    'portfolio.link.1': "I'm OK Runway",
    'portfolio.link.2': 'Ready to Love',
    'portfolio.link.3': 'Singer Collabs',
    'portfolio.link.4': 'Vancity Runway',
    'portfolio.hero.eyebrow': 'Creative portfolio',
    'portfolio.hero.h1': 'From the Studio',
    'portfolio.s1.eyebrow': 'Fashion Runway',
    'portfolio.s2.eyebrow': 'Fashion Runway',
    'portfolio.s3.eyebrow': 'Collaborations',
    'portfolio.s3.heading': 'Singer Collabs',
    'portfolio.s4.eyebrow': 'Vancouver Runway',
    'portfolio.s4.heading': 'Vancouver Runway',
  },
  es: {
    'skip.link': 'Ir al contenido',
    'nav.collections': 'Colecciones',
    'nav.designer': 'Diseñadora',
    'nav.lookbook': 'Lookbook',
    'nav.merch': 'Merch',
    'nav.portfolio': 'Portafolio',
    'nav.contact': 'Contacto',
    'hero.eyebrow': 'Diseño de ropa original / identidad visual',
    'hero.kicker': 'Moda contemporánea para personas que se visten con confianza, movimiento e intención artística.',
    'hero.cta.primary': 'Explorar la Colección',
    'hero.cta.secondary': 'Nuestra Historia',
    'ticker.1': 'Hecho en Vancouver',
    'ticker.2': 'Energía street-luxury',
    'ticker.3': 'Amor por el Proceso',
    'ticker.4': 'Elaborado a pedido',
    'intro.statement': 'Marrolo crea ropa como declaraciones visuales — suficientemente elegante para la página editorial, viva para la calle — cada pieza elaborada a pedido desde Vancouver.',
    'collections.eyebrow': 'Colecciones destacadas',
    'collections.heading': 'Siluetas audaces, disciplina limpia.',
    'collection.01.desc': 'Piezas de impacto para quienes se mueven en sus propios términos — acabados crudos y siluetas afiladas construidas alrededor de la urgencia y el filo.',
    'collection.02.desc': 'Streetwear técnico con notas de azul eléctrico, ritmo utilitario y volumen arquitectónico suave.',
    'collection.03.desc': 'Piezas de noche reflectantes, cortes asimétricos y detalles dorado-amarillo luminosos para un estilo de alto contraste.',
    'about.eyebrow': 'Historia de la diseñadora',
    'about.heading': 'Un lenguaje de estudio construido sobre el amor.',
    'about.p1': 'Marrolo comenzó como un proyecto escolar y rápidamente se convirtió en mi mundo creativo.',
    'about.p2': 'Lo que comenzó como un lugar para compartir mis diseños y construir un portafolio se convirtió en algo mucho más grande cuando las personas empezaron a conectar con mi trabajo. A través de la moda, encontré una manera de expresar emociones, contar historias y crear prendas que hacen que la gente se sienta segura y vista.',
    'about.p3': 'A medida que Marrolo creció, expandí desde diseños únicos hacia colecciones y mercancía, colaborando con revistas, artistas, músicos, DJs, cantantes y creativos que querían algo único para sus actuaciones, proyectos y estilo cotidiano.',
    'about.p4': 'Hoy, Marrolo se mueve entre México y Canadá, fusionando la moda de diseñador con la cultura urbana a través de colecciones de temporada, piezas personalizadas y merch de edición limitada. Cada colección refleja un sentimiento, momento o idea diferente, manteniéndose fiel al núcleo de la marca: autoexpresión, creatividad e individualidad.',
    'about.p5': 'Para mí, Marrolo nunca ha sido solo sobre ropa. Se trata de crear prendas que la gente pueda hacer suyas y construir una comunidad que no tiene miedo de destacar.',
    'about.p6': 'Y apenas estamos comenzando.',
    'about.link': 'Explorar la dirección visual',
    'amores.eyebrow': 'Marrolo Lovers',
    'amores.heading': 'Hecho con y para el amor.',
    'philosophy.eyebrow': 'Los Amores',
    'philosophy.heading': 'El amor es nuestro lenguaje de diseño.',
    'principle.01.desc': 'Cada prenda es una expresión única de identidad, hecha con intención.',
    'principle.02.desc': 'Un espacio para el estilo urbano, la autoexpresión y la energía colectiva.',
    'principle.03.desc': 'Cada pieza se elabora a pedido para minimizar el desperdicio y maximizar el cuidado.',
    'principle.04.desc': 'Inclusión y representación en el corazón de cada colección.',
    'principle.05.desc': 'Dedicación en cada paso: desde el boceto de diseño hasta la entrega final.',
    'lookbook.eyebrow': 'Lookbook',
    'lookbook.heading': 'Visuales con ritmo, espacio y actitud.',
    'look.01.caption': 'Abrigo Sombra / Señal Roja',
    'look.02.caption': 'Forma Azul / Línea Utilitaria',
    'look.03.caption': 'Drapeado Cromo / Marca de Calor',
    'look.04.caption': 'Set de Estudio / Formas Marrolo',
    'store.eyebrow': 'Producción a pedido',
    'store.heading': 'Cada pieza Marrolo es creada únicamente para ti.',
    'store.cta': 'Únete a la lista',
    'merch.eyebrow': 'Mercancía',
    'merch.heading': 'Viste Marrolo.',
    'merch.note': 'Energía de edición limitada. Hecho a pedido en Vancouver.',
    'merch.category': 'Mercancía de edición limitada',
    'merch.product': 'Estilo Marrolo',
    'merch.made': 'Hecho a pedido',
    'merch.available': 'Disponible',
    'merch.soldout': 'Agotado',
    'merch.footer': 'Cada pieza se produce a pedido para minimizar residuos.',
    'merch.cta': 'Solicitar una Pieza',
    'contact.eyebrow': 'Contacto / redes',
    'contact.heading': 'Pon el próximo Marrolo en el centro de atención.',
    'contact.desc': 'Para solicitudes de estilismo, avances de colección, préstamos editoriales y consultas de colaboración.',
    'footer.tagline': 'Diseño de moda contemporáneo',
    'aria.theme': 'Cambiar modo oscuro',
    'aria.menu.open': 'Abrir menú',
    'aria.menu.close': 'Cerrar menú',
    'aria.lang': 'Switch to English',
    'portfolio.sidebar.eyebrow': 'Portafolio',
    'portfolio.link.1': "Pasarela I'm OK",
    'portfolio.link.2': 'Ready to Love',
    'portfolio.link.3': 'Colaboraciones con Cantantes',
    'portfolio.link.4': 'Pasarela Vancity',
    'portfolio.hero.eyebrow': 'Portafolio creativo',
    'portfolio.hero.h1': 'Desde el Estudio',
    'portfolio.s1.eyebrow': 'Pasarela de Moda',
    'portfolio.s2.eyebrow': 'Pasarela de Moda',
    'portfolio.s3.eyebrow': 'Colaboraciones',
    'portfolio.s3.heading': 'Colaboraciones con Cantantes',
    'portfolio.s4.eyebrow': 'Pasarela de Vancouver',
    'portfolio.s4.heading': 'Pasarela de Vancouver',
  }
};

// ── CMS content (baked into the page at build time) ──
// The build injects <script type="application/json" id="marrolo-content">
// with translations and merch data from Sanity. Without it (e.g. opening the
// raw HTML locally) the defaults above are used unchanged.
const cmsContent = (() => {
  try {
    const el = document.getElementById('marrolo-content');
    return el ? JSON.parse(el.textContent) : null;
  } catch (err) {
    return null;
  }
})();

if (cmsContent && cmsContent.i18n) {
  Object.keys(translations).forEach((lang) => {
    Object.assign(translations[lang], cmsContent.i18n[lang] || {});
  });
}

let currentLang = localStorage.getItem('marrolo-lang') || 'en';

const t = (key) => (translations[currentLang] || translations.en)[key] || key;

const applyLanguage = () => {
  document.documentElement.lang = currentLang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const val = (translations[currentLang] || translations.en)[key];
    if (val !== undefined) el.textContent = val;
  });
  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.setAttribute('aria-label', t('aria.lang'));
  });
  document.querySelectorAll('.lang-opt').forEach((opt) => {
    opt.classList.toggle('is-active', opt.dataset.lang === currentLang);
  });
};

const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const themeToggle = document.querySelector("[data-theme-toggle]");
const langToggle = document.querySelector("[data-lang-toggle]");
const nav = document.querySelector(".nav-links");
const revealItems = document.querySelectorAll(".reveal");

// Dark mode — apply saved preference or OS default before first paint
const savedTheme = localStorage.getItem("marrolo-theme") ||
  (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
document.documentElement.setAttribute("data-theme", savedTheme);

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("marrolo-theme", next);
});

if (langToggle) {
  langToggle.addEventListener("click", () => {
    currentLang = currentLang === "en" ? "es" : "en";
    localStorage.setItem("marrolo-lang", currentLang);
    applyLanguage();
  });
}

const setHeaderState = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 16);
};

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? t("aria.menu.close") : t("aria.menu.open"));
});

nav.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", t("aria.menu.open"));
  }
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

// ── Carousels ──────────────────────────────────────────
document.querySelectorAll("[data-carousel]").forEach((carousel) => {
  const track = carousel.querySelector(".carousel-track");
  const slides = carousel.querySelectorAll(".carousel-slide");
  const prevBtn = carousel.querySelector(".carousel-prev");
  const nextBtn = carousel.querySelector(".carousel-next");
  const countEl = carousel.querySelector(".carousel-count");
  let index = 0;
  let timer;

  const update = () => {
    track.style.transform = `translateX(-${index * 100}%)`;
    if (countEl) countEl.textContent = `${index + 1} / ${slides.length}`;
  };

  const advance = () => {
    index = (index + 1) % slides.length;
    update();
  };

  const startTimer = () => {
    clearInterval(timer);
    timer = setInterval(advance, 2000);
  };

  prevBtn.addEventListener("click", () => {
    index = (index - 1 + slides.length) % slides.length;
    update();
    startTimer();
  });
  nextBtn.addEventListener("click", () => {
    index = (index + 1) % slides.length;
    update();
    startTimer();
  });

  carousel.addEventListener("mouseenter", () => clearInterval(timer));
  carousel.addEventListener("mouseleave", startTimer);

  update();
  startTimer();
});

// ── Randomized merch carousel ─────────────────────────
const merchImages = [
  "merch1.JPG", "merch2.JPG", "merch3.JPG", "merch4.JPG", "merch5.JPG",
  "merch6.JPG", "merch7.JPG", "merch8.JPG", "merch9.PNG", "merch10.PNG",
  "merch11.PNG", "merch12.PNG", "merch13.JPG", "merch14.JPG", "merch15.PNG",
  "merch16.PNG", "merch17.JPG", "merch18.PNG", "merch19.PNG", "merch20.PNG",
  "merch21.PNG", "merch22.PNG", "merch23.PNG", "merch24.PNG", "merch25.PNG",
  "merch26.JPG", "merch27.JPG",
].map((file) => ({ src: `assets/merch/${file}` }));

// CMS merch pieces replace the built-in list when present.
const merchItems = (cmsContent && Array.isArray(cmsContent.merch) && cmsContent.merch.length)
  ? cmsContent.merch
  : merchImages;

const pickLang = (value) => (value ? value[currentLang] || value.en : null);

const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);

const merchStatusLabel = (item) => {
  const status = item.availability === 'available'
    ? t("merch.available")
    : item.availability === 'sold_out' ? t("merch.soldout") : t("merch.made");
  if (typeof item.price !== "number") return status;
  let price;
  try {
    price = new Intl.NumberFormat(currentLang === "es" ? "es-MX" : "en-CA", {
      style: "currency", currency: item.currency || "CAD", currencyDisplay: "narrowSymbol",
    }).format(item.price);
  } catch (err) {
    price = String(item.price);
  }
  return `${status} · ${price} ${item.currency || "CAD"}`;
};

const merchGrid = document.querySelector("[data-merch-grid]");
const merchCarousel = document.querySelector("[data-merch-carousel]");

if (merchGrid && merchCarousel) {
  const merchCount = merchCarousel.querySelector("[data-merch-count]");
  const merchPrev = merchCarousel.querySelector("[data-merch-prev]");
  const merchNext = merchCarousel.querySelector("[data-merch-next]");
  const itemsPerPage = 3;
  // Featured pieces first (shuffled among themselves), then the rest shuffled.
  const shuffledImages = [
    ...shuffle(merchItems.filter((item) => item.featured)),
    ...shuffle(merchItems.filter((item) => !item.featured)),
  ];
  const pageCount = Math.ceil(shuffledImages.length / itemsPerPage);
  let page = 0;

  const renderMerchPage = () => {
    merchGrid.replaceChildren();

    shuffledImages
      .slice(page * itemsPerPage, (page + 1) * itemsPerPage)
      .forEach((item, slot) => {
        const imageNumber = page * itemsPerPage + slot + 1;
        const productName = pickLang(item.name) || t("merch.product");
        const card = document.createElement("article");
        card.className = "merch-card is-visible";

        const imageLink = document.createElement("a");
        imageLink.className = "merch-image";
        imageLink.href = "#contact";
        imageLink.setAttribute("aria-label", `${productName} ${imageNumber}`);

        const indexLabel = document.createElement("span");
        indexLabel.className = "merch-image-index";
        indexLabel.textContent = `${String(imageNumber).padStart(2, "0")} / ${shuffledImages.length}`;

        const image = document.createElement("img");
        image.src = item.src;
        if (item.srcset) {
          image.srcset = item.srcset;
          image.sizes = "(max-width: 860px) 100vw, 33vw";
        }
        if (item.position) image.style.objectPosition = item.position;
        image.alt = item.alt || `${productName} ${imageNumber}`;
        image.loading = "lazy";
        image.decoding = "async";

        const arrow = document.createElement("span");
        arrow.className = "merch-image-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "↗";
        imageLink.append(indexLabel, image, arrow);

        const meta = document.createElement("div");
        meta.className = "merch-product-meta";
        const details = document.createElement("div");
        const category = document.createElement("p");
        category.className = "merch-category";
        category.textContent = pickLang(item.category) || t("merch.category");
        const title = document.createElement("h3");
        title.textContent = productName;
        details.append(category, title);

        const madeToOrder = document.createElement("span");
        madeToOrder.className = "merch-made";
        madeToOrder.textContent = merchStatusLabel(item);
        meta.append(details, madeToOrder);
        card.append(imageLink, meta);
        merchGrid.append(card);
      });

    merchCount.textContent = `${page + 1} / ${pageCount}`;
  };

  merchPrev.addEventListener("click", () => {
    page = (page - 1 + pageCount) % pageCount;
    renderMerchPage();
  });
  merchNext.addEventListener("click", () => {
    page = (page + 1) % pageCount;
    renderMerchPage();
  });
  langToggle?.addEventListener("click", renderMerchPage);

  renderMerchPage();
}

// ── Portfolio sidebar scrollspy ────────────────────────
const sidebarLinks = document.querySelectorAll(".sidebar-link");
if (sidebarLinks.length > 0) {
  const sections = [...sidebarLinks].map((a) =>
    document.querySelector(a.getAttribute("href"))
  );

  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          sidebarLinks.forEach((a) =>
            a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`)
          );
        }
      });
    },
    { threshold: 0.35, rootMargin: "-10% 0px -55% 0px" }
  );

  sections.forEach((s) => s && spyObserver.observe(s));
}

// ── Custom cursor + dark-mode flashlight ──────────────
(function () {
  if (window.matchMedia("(pointer: coarse)").matches) return;

  const dot = document.createElement("div");
  const ring = document.createElement("div");
  const spotlight = document.createElement("div");
  dot.className = "cursor-dot";
  ring.className = "cursor-ring";
  spotlight.className = "cursor-spotlight";
  [dot, ring, spotlight].forEach((el) => el.setAttribute("aria-hidden", "true"));
  document.body.append(spotlight, dot, ring);
  document.documentElement.classList.add("custom-cursor");

  let mx = -400, my = -400;
  let rx = -400, ry = -400;
  let hovering = false;

  const updateSpotlight = () => {
    spotlight.style.background =
      `radial-gradient(circle 420px at ${mx}px ${my}px, transparent 0%, rgba(0,0,0,0.42) 100%)`;
  };

  document.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = `translate(calc(${mx}px - 50%), calc(${my}px - 50%))`;
    updateSpotlight();
  });

  document.addEventListener("mouseleave", () => {
    dot.style.opacity = "0";
    ring.style.opacity = "0";
  });
  document.addEventListener("mouseenter", () => {
    dot.style.opacity = "1";
    ring.style.opacity = "0.55";
  });

  document.querySelectorAll("a, button, [role='button'], label, input, textarea").forEach((el) => {
    el.addEventListener("mouseenter", () => { hovering = true; });
    el.addEventListener("mouseleave", () => { hovering = false; });
  });

  const tick = () => {
    rx += (mx - rx) * 0.1;
    ry += (my - ry) * 0.1;
    const scale = hovering ? 1.7 : 1;
    ring.style.transform = `translate(calc(${rx}px - 50%), calc(${ry}px - 50%)) scale(${scale})`;
    requestAnimationFrame(tick);
  };
  tick();
})();

// ── SVG Follower — interactive background ─────────────
(function initSVGFollower() {
  const REMOVE_DELAY = 400;
  const COLORS = ["#8c1828", "#e8729e", "#f5c800", "#1e3a8a", "#c9ced6"];

  class Follower {
    constructor(stage, color) {
      this.points = [];
      this.color = color;
      this.stage = stage;
      this.line = document.createElementNS("http://www.w3.org/2000/svg", "path");
      this.line.style.fill = color;
      this.line.style.stroke = color;
      this.line.style.strokeWidth = "1";
      this.line.style.opacity = "0.55";
      this.stage.appendChild(this.line);
    }

    getDrift() { return (Math.random() - 0.5) * 3; }

    add(position) {
      const direction = { x: 0, y: 0 };
      if (this.points[0]) {
        direction.x = (position.x - this.points[0].position.x) * 0.25;
        direction.y = (position.y - this.points[0].position.y) * 0.25;
      }
      const point = {
        position, time: Date.now(),
        drift: { x: this.getDrift() + direction.x / 2, y: this.getDrift() + direction.y / 2 },
        age: 0, direction,
      };
      const chance = 0.1;
      const roll = Math.random();
      if (roll < chance) this.makeCircle(point);
      else if (roll < chance * 2) this.makeSquare(point);
      else if (roll < chance * 3) this.makeTriangle(point);
      this.points.unshift(point);
    }

    createLine(points) {
      const path = [points.length ? "M" : ""];
      if (points.length > 0) {
        let forward = true, i = 0;
        while (i >= 0) {
          const pt = points[i];
          const offsetX = pt.direction.x * ((i - points.length) / points.length) * 0.6;
          const offsetY = pt.direction.y * ((i - points.length) / points.length) * 0.6;
          const x = pt.position.x + (forward ? offsetY : -offsetY);
          const y = pt.position.y + (forward ? offsetX : -offsetX);
          pt.age += 0.2;
          path.push(String(x + pt.drift.x * pt.age));
          path.push(String(y + pt.drift.y * pt.age));
          i += forward ? 1 : -1;
          if (i === points.length) { i--; forward = false; }
        }
      }
      return path.join(" ");
    }

    trim() {
      if (this.points.length > 0) {
        const last = this.points[this.points.length - 1];
        if (last.time < Date.now() - REMOVE_DELAY) this.points.pop();
      }
      this.line.setAttribute("d", this.createLine(this.points));
    }

    makeCircle(point) {
      const el = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      const r = (Math.abs(point.direction.x) + Math.abs(point.direction.y)) * 1;
      el.setAttribute("r", String(r)); el.setAttribute("cx", "0"); el.setAttribute("cy", "0");
      el.style.fill = this.color; el.style.opacity = "0.6";
      this.moveShape(el, point);
    }

    makeSquare(point) {
      const size = (Math.abs(point.direction.x) + Math.abs(point.direction.y)) * 1.5;
      const el = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      el.setAttribute("width", String(size)); el.setAttribute("height", String(size));
      el.style.fill = this.color; el.style.opacity = "0.6";
      this.moveShape(el, point);
    }

    makeTriangle(point) {
      const size = (Math.abs(point.direction.x) + Math.abs(point.direction.y)) * 1.5;
      const el = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
      el.setAttribute("points", `0,0 ${size},${size / 2} 0,${size}`);
      el.style.fill = this.color; el.style.opacity = "0.6";
      this.moveShape(el, point);
    }

    moveShape(shape, point) {
      this.stage.appendChild(shape);
      const driftX = point.position.x + point.direction.x * (Math.random() * 20) + point.drift.x * (Math.random() * 10);
      const driftY = point.position.y + point.direction.y * (Math.random() * 20) + point.drift.y * (Math.random() * 10);
      shape.style.transform = `translate(${point.position.x}px, ${point.position.y}px)`;
      shape.style.transition = "all 0.5s ease-out";
      setTimeout(() => {
        shape.style.transform = `translate(${driftX}px, ${driftY}px) scale(0) rotate(${Math.random() * 360}deg)`;
        setTimeout(() => { if (this.stage.contains(shape)) this.stage.removeChild(shape); }, 500);
      }, 10);
    }
  }

  document.querySelectorAll("[data-svg-follower]").forEach((container) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.classList.add("svg-follower-canvas");
    svg.setAttribute("aria-hidden", "true");
    container.prepend(svg);

    const followers = COLORS.map((c) => new Follower(svg, c));

    const getPos = (clientX, clientY) => {
      const rect = container.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    };

    container.addEventListener("mousemove", (e) => {
      const pos = getPos(e.clientX, e.clientY);
      followers.forEach((f) => f.add(pos));
    });

    container.addEventListener("touchmove", (e) => {
      e.preventDefault();
      const t = e.touches[0];
      const pos = getPos(t.clientX, t.clientY);
      followers.forEach((f) => f.add(pos));
    }, { passive: false });

    const tick = () => {
      followers.forEach((f) => f.trim());
      requestAnimationFrame(tick);
    };
    tick();

    const ro = new ResizeObserver(() => {
      const { width, height } = container.getBoundingClientRect();
      svg.setAttribute("width", String(width));
      svg.setAttribute("height", String(height));
    });
    ro.observe(container);
  });
})();

// ── Bouncing Balls — intro-band & contact backgrounds ─
(function initBouncingBalls() {
  const COLORS = ["#f5c800", "#e8729e", "#c9ced6", "#e8e8e8", "#ffa07a"];
  const NUM_BALLS = 150;
  const MIN_RADIUS = 0.4;
  const MAX_RADIUS = 2;
  const SPEED = 0.5;
  const BOUNCE_DAMPING = 1;
  const INTERACTION_RADIUS = 100;
  const INTERACTION_SCALE = 4;

  document.querySelectorAll("[data-bouncing-balls]").forEach((container) => {
    const canvas = document.createElement("canvas");
    canvas.classList.add("bouncing-balls-canvas");
    canvas.setAttribute("aria-hidden", "true");
    container.prepend(canvas);

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let W = (canvas.width = container.clientWidth);
    let H = (canvas.height = container.clientHeight);

    const mouse = { x: W / 2, y: H / 2 };

    const balls = Array.from({ length: NUM_BALLS }, () => {
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const radius = Math.random() * (MAX_RADIUS - MIN_RADIUS) + MIN_RADIUS;
      return {
        fillColor: color,
        radius,
        x: Math.random() * W,
        y: Math.random() * H,
        scaleX: 1,
        scaleY: 1,
        vx: (Math.random() * 2 - 1) * SPEED,
        vy: (Math.random() * 2 - 1) * SPEED,
      };
    });

    container.addEventListener("mousemove", (e) => {
      const rect = container.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    const update = (ball) => {
      ball.x += ball.vx;
      ball.y += ball.vy;
      if (ball.x + ball.radius > W) { ball.x = W - ball.radius; ball.vx *= -BOUNCE_DAMPING; }
      else if (ball.x - ball.radius < 0) { ball.x = ball.radius; ball.vx *= -BOUNCE_DAMPING; }
      if (ball.y + ball.radius > H) { ball.y = H - ball.radius; ball.vy *= -BOUNCE_DAMPING; }
      else if (ball.y - ball.radius < 0) { ball.y = ball.radius; ball.vy *= -BOUNCE_DAMPING; }
    };

    const enlarge = (ball) => {
      const dx = mouse.x - ball.x;
      const dy = mouse.y - ball.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < INTERACTION_RADIUS) {
        ball.scaleX = ball.scaleY = INTERACTION_SCALE;
      } else if (dist < INTERACTION_RADIUS * 1.5) {
        ball.scaleX = ball.scaleY = INTERACTION_SCALE * 0.6;
      } else {
        ball.scaleX = ball.scaleY = 1;
      }
    };

    const draw = (ball) => {
      ctx.save();
      ctx.translate(ball.x, ball.y);
      ctx.scale(ball.scaleX, ball.scaleY);
      ctx.fillStyle = ball.fillColor;
      ctx.beginPath();
      ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      balls.forEach((ball) => { enlarge(ball); update(ball); draw(ball); });
      requestAnimationFrame(tick);
    };
    tick();

    const ro = new ResizeObserver(() => {
      W = canvas.width = container.clientWidth;
      H = canvas.height = container.clientHeight;
    });
    ro.observe(container);
  });
})();

// ── Designer Story Stack ───────────────────────────────
(function initDesignerStack() {
  const stack = document.querySelector('.designer-stack');
  if (!stack) return;
  const imgs = [...stack.querySelectorAll('.designer-stack-img')];
  const n = imgs.length;
  let active = 0;
  let timer;

  const update = () => {
    imgs.forEach((img, i) => {
      const offset = (i - active + n) % n;
      if (offset === 0) {
        img.dataset.dsPos = 'center';
        img.style.zIndex = '3';
      } else if (offset === 1) {
        img.dataset.dsPos = 'right';
        img.style.zIndex = '2';
      } else if (offset === n - 1) {
        img.dataset.dsPos = 'left';
        img.style.zIndex = '2';
      } else {
        img.dataset.dsPos = 'hidden';
        img.style.zIndex = '1';
      }
    });
  };

  const startTimer = () => {
    clearInterval(timer);
    timer = setInterval(() => { active = (active + 1) % n; update(); }, 4500);
  };

  stack.querySelector('.designer-stack-prev').addEventListener('click', () => {
    active = (active - 1 + n) % n;
    update();
    startTimer();
  });
  stack.querySelector('.designer-stack-next').addEventListener('click', () => {
    active = (active + 1) % n;
    update();
    startTimer();
  });

  stack.addEventListener('mouseenter', () => clearInterval(timer));
  stack.addEventListener('mouseleave', startTimer);

  update();
  startTimer();
})();

// ── Apply language on load ─────────────────────────────
applyLanguage();
