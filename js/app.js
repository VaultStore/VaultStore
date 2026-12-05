/* ============================================================
   VAULT STORE — INTERACTIONS
   Catalog filtering, WhatsApp checkout, reveals, parallax,
   navigation and FAQ. Edit products in js/data.js.
   ============================================================ */

(() => {
  "use strict";

  if (typeof LISTINGS === "undefined" || !Array.isArray(LISTINGS)) return;

  const DEFAULT_CATEGORY = "best-steam";
  const TIER_ORDER = ["full", "primary", "secondary"];
  const CATEGORY_LABELS = {
    "best-steam": "Best-Selling Steam",
    "steam-gift-cards": "Steam Gift Cards",
    "v-bucks-robux": "V-Bucks & Robux",
    "best-playstation": "Best-Selling PlayStation"
  };

  const WA_MESSAGES = {
    general: "Hi Vault Store! I'd like some help with an order.",
    help: "Hi Vault Store! I'd like help choosing an item.",
    confirm: "Hi Vault Store! I'd like to confirm my order and payment details.",
    faq: "Hi Vault Store! I have a question about an order."
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const priceFormatter = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
    useGrouping: true
  });

  const grid = document.getElementById("catalogGrid");
  const searchInput = document.getElementById("searchInput");
  const clearSearch = document.getElementById("clearSearch");
  const resetSearch = document.getElementById("resetSearch");
  const resultCount = document.getElementById("resultCount");
  const emptyState = document.getElementById("emptyState");
  const emptyCategory = document.getElementById("emptyCategory");
  const tabList = document.getElementById("categoryTabs");
  const tabs = Array.from(document.querySelectorAll(".tab[data-category]"));

  let activeCategory = DEFAULT_CATEGORY;
  let query = "";
  let hasRenderedCatalog = false;
  let searchTimer = 0;
  const selectedTiers = new Map();
  let revealObserver = null;

  /* ---------- Helpers ---------- */

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      };
      return entities[character];
    });
  }

  function safeToken(value, fallback = "violet") {
    const token = String(value || "").replace(/[^a-z0-9_-]/gi, "").toLowerCase();
    return token || fallback;
  }

  function formatPrice(price) {
    return priceFormatter.format(Number(price) || 0);
  }

  function normalize(value) {
    return String(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function whatsappBase() {
    const digits = String(WHATSAPP_NUMBER).replace(/\D/g, "");
    return `https://wa.me/${digits}`;
  }

  function whatsappLink(message) {
    return `${whatsappBase()}?text=${encodeURIComponent(message)}`;
  }

  function categoryLabel() {
    return CATEGORY_LABELS[activeCategory] || activeCategory;
  }

  function isPlayStation(listing) {
    return Boolean(listing.accessTiers);
  }

  function activeTierKey(listing) {
    const saved = selectedTiers.get(listing.id);
    return saved && listing.accessTiers && listing.accessTiers[saved] ? saved : "full";
  }

  function listingPrice(listing) {
    if (!isPlayStation(listing)) return Number(listing.price) || 0;
    return Number(listing.accessTiers[activeTierKey(listing)].price) || 0;
  }

  function orderMessage(listing, tierKey) {
    const lines = [
      "Hello Vault Store! I'd like to order:",
      "",
      `• Item: ${listing.title}`,
      `• Platform: ${listing.platform}`,
      `• Format: ${listing.format}`
    ];

    if (isPlayStation(listing) && tierKey && listing.accessTiers[tierKey]) {
      lines.push(`• Access tier: ${listing.accessTiers[tierKey].label}`);
    }

    lines.push(`• Listed price: EGP ${formatPrice(listingPrice(listing))}`);
    lines.push("");
    lines.push("Please confirm availability and the final total before I pay.");
    return lines.join("\n");
  }

  function hydrateStaticWhatsAppLinks() {
    document.querySelectorAll("[data-wa]").forEach((link) => {
      const key = link.getAttribute("data-wa");
      link.href = whatsappLink(WA_MESSAGES[key] || WA_MESSAGES.general);
    });
  }

  /* ---------- Card markup ---------- */

  function renderMedia(listing, index) {
    const category = listing.category;
    const theme = safeToken(listing.theme);
    const format = escapeHTML(listing.format || "Digital");
    const serial = `0${index + 1}`;
    const mark = escapeHTML(
      listing.mark ||
      String(listing.title)
        .split(/\s+/)
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
    );
    const kicker = escapeHTML(listing.kicker || listing.format || "Digital");

    let art = `
      <span class="media-mark">${mark}</span>
      <span class="media-kicker">${kicker}</span>
    `;
    let extraClass = "";

    if (category === "steam-gift-cards") {
      extraClass = " media-gift";
      art = `
        <div class="wallet-card">
          <span class="wallet-brand">Steam wallet</span>
          <span class="wallet-chip"></span>
          <span class="wallet-caption">Digital code</span>
          <span class="wallet-amount">${escapeHTML(listing.valueLabel || "")}</span>
        </div>
      `;
    } else if (category === "v-bucks-robux") {
      extraClass = " media-currency";
      const token = escapeHTML(listing.token || "V");
      art = `
        <div class="currency-visual">
          <span class="currency-token currency-token--back" aria-hidden="true">${token}</span>
          <span class="currency-token">${token}</span>
          <span class="currency-info">
            <span class="currency-value">${escapeHTML(listing.valueLabel || "")}</span>
            <span class="currency-unit">${escapeHTML(listing.unit || "")}</span>
          </span>
        </div>
      `;
    }

    return `
      <div class="product-media${extraClass} theme-${theme}" aria-hidden="true">
        <span class="media-shine"></span>
        <span class="media-orbit media-orbit--one"></span>
        <span class="media-orbit media-orbit--two"></span>
        ${art}
        <span class="media-badge">${format}</span>
        <span class="media-serial">#${serial}</span>
      </div>
    `;
  }

  function renderTierPicker(listing) {
    if (!isPlayStation(listing)) return "";

    const currentKey = activeTierKey(listing);
    const currentTier = listing.accessTiers[currentKey];
    const buttons = TIER_ORDER.map((tierKey) => {
      const tier = listing.accessTiers[tierKey];
      if (!tier) return "";
      const words = String(tier.label).split(" ");
      const suffix = words.length > 1 ? words.pop() : "";
      const main = words.join(" ");

      return `
        <button
          class="tier-btn"
          type="button"
          data-tier="${tierKey}"
          aria-pressed="${tierKey === currentKey}"
          aria-label="${escapeHTML(tier.label)} for ${escapeHTML(listing.title)}"
        >
          <span>${escapeHTML(main)}</span>
          <small>${escapeHTML(suffix)}</small>
        </button>
      `;
    }).join("");

    return `
      <div class="tier-picker">
        <div class="tier-picker-label">
          <span>Access tier</span>
          <span>Price updates</span>
        </div>
        <div class="tier-buttons" role="group" aria-label="Choose access tier for ${escapeHTML(listing.title)}">
          ${buttons}
        </div>
        <p class="tier-hint" data-tier-hint aria-live="polite">${escapeHTML(currentTier.label)} selected</p>
      </div>
    `;
  }

  function renderCard(listing, index) {
    const tierKey = isPlayStation(listing) ? activeTierKey(listing) : null;
    const price = listingPrice(listing);
    const orderUrl = whatsappLink(orderMessage(listing, tierKey));
    const platform = escapeHTML(listing.platform || "");
    const format = escapeHTML(listing.format || "");
    const note = escapeHTML(listing.note || "Details confirmed on WhatsApp before payment.");

    return `
      <article class="product-card reveal" data-listing-id="${escapeHTML(listing.id)}">
        ${renderMedia(listing, index)}
        <div class="product-body">
          <div class="product-platform">
            <i aria-hidden="true"></i>
            ${platform}
            <em>· ${format}</em>
          </div>
          <h3 class="product-title">${escapeHTML(listing.title)}</h3>
          <p class="product-desc">${escapeHTML(listing.blurb || "")}</p>
          ${renderTierPicker(listing)}
          <p class="product-note">
            <svg class="icon" aria-hidden="true"><use href="#i-clock"/></svg>
            ${note}
          </p>
          <div class="product-buy">
            <div class="price-block">
              <span class="price-label">Listed price</span>
              <span class="price">
                <span class="price-currency">EGP</span>
                <strong class="price-value" data-price>${formatPrice(price)}</strong>
              </span>
            </div>
            <a
              class="product-order"
              href="${escapeHTML(orderUrl)}"
              data-order-link
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Order ${escapeHTML(listing.title)} on WhatsApp"
            >
              Order
              <svg class="icon" aria-hidden="true"><use href="#i-arrow-right"/></svg>
            </a>
          </div>
        </div>
      </article>
    `;
  }

  /* ---------- Filtering and catalog state ---------- */

  function filteredListings() {
    const tokens = normalize(query).split(/\s+/).filter(Boolean);

    return LISTINGS.filter((listing) => {
      if (listing.category !== activeCategory) return false;
      if (!tokens.length) return true;

      const haystack = normalize([
        listing.title,
        listing.platform,
        listing.format,
        listing.blurb,
        listing.valueLabel,
        listing.unit
      ].filter(Boolean).join(" "));

      return tokens.every((token) => haystack.includes(token));
    });
  }

  function updateCounts() {
    tabs.forEach((tab) => {
      const category = tab.dataset.category;
      const count = LISTINGS.filter((listing) => listing.category === category).length;
      const countNode = tab.querySelector(".tab-count");
      if (countNode) countNode.textContent = String(count);
    });
  }

  function syncTabs() {
    tabs.forEach((tab) => {
      const isActive = tab.dataset.category === activeCategory;
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
      tab.classList.toggle("is-active", isActive);
    });

    if (grid) {
      grid.setAttribute("aria-labelledby", `tab-${activeCategory}`);
    }
  }

  function setResultStatus(total) {
    if (!resultCount) return;

    const term = query.trim();
    if (total === 0) {
      resultCount.textContent = term
        ? `No matches in ${categoryLabel()} for "${term}"`
        : `No items currently in ${categoryLabel()}`;
      return;
    }

    const itemWord = total === 1 ? "item" : "items";
    resultCount.textContent = term
      ? `Showing ${total} ${itemWord} in ${categoryLabel()} for "${term}"`
      : `Showing ${total} ${itemWord} in ${categoryLabel()}`;
  }

  function markCardsAsNew() {
    if (!grid || reduceMotion.matches) return;

    grid.querySelectorAll(".product-card").forEach((card, index) => {
      card.classList.add("is-visible", "card-enter");
      card.style.setProperty("--card-delay", `${Math.min(index, 8) * 42}ms`);

      card.addEventListener("animationend", function handleCardEnter(event) {
        if (event.animationName !== "card-enter") return;
        card.classList.remove("card-enter");
        card.style.removeProperty("--card-delay");
      }, { once: true });
    });
  }

  function renderCatalog({ initial = false } = {}) {
    if (!grid) return;

    const items = filteredListings();
    const category = categoryLabel();

    syncTabs();
    updateCounts();
    setResultStatus(items.length);

    if (emptyState) emptyState.hidden = items.length !== 0;
    if (emptyCategory) emptyCategory.textContent = category;
    grid.hidden = items.length === 0;
    grid.classList.remove("is-swapping");
    grid.innerHTML = items.map((listing, index) => renderCard(listing, index)).join("");

    hasRenderedCatalog = true;

    if (!initial) {
      markCardsAsNew();
    }
  }

  function requestCatalogUpdate({ initial = false } = {}) {
    window.clearTimeout(searchTimer);
    renderCatalog({ initial });
  }

  function updateSearchPlaceholder() {
    if (searchInput) {
      searchInput.placeholder = `Search ${categoryLabel().toLowerCase()}…`;
    }
  }

  function clearQuery({ focus = false } = {}) {
    query = "";
    if (searchInput) searchInput.value = "";
    if (clearSearch) clearSearch.hidden = true;
    if (focus && searchInput) searchInput.focus();
  }

  function selectCategory(category, { moveFocus = false } = {}) {
    if (!CATEGORY_LABELS[category]) return;

    activeCategory = category;
    clearQuery();
    updateSearchPlaceholder();
    syncTabs();
    requestCatalogUpdate();

    if (moveFocus) {
      const targetTab = tabs.find((tab) => tab.dataset.category === category);
      targetTab?.focus();
    }
  }

  function setupCatalogFilters() {
    if (!tabList) return;

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => selectCategory(tab.dataset.category));
    });

    tabList.addEventListener("keydown", (event) => {
      const currentIndex = tabs.indexOf(document.activeElement);
      if (currentIndex < 0) return;

      let nextIndex = null;
      if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
      if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabs.length - 1;
      if (nextIndex === null) return;

      event.preventDefault();
      const nextTab = tabs[nextIndex];
      if (nextTab) selectCategory(nextTab.dataset.category, { moveFocus: true });
    });

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        query = searchInput.value;
        if (clearSearch) clearSearch.hidden = query.length === 0;

        window.clearTimeout(searchTimer);
        searchTimer = window.setTimeout(() => requestCatalogUpdate(), 85);
      });

      searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && searchInput.value) {
          event.preventDefault();
          clearQuery({ focus: true });
          requestCatalogUpdate();
        }
      });
    }

    if (clearSearch) {
      clearSearch.addEventListener("click", () => {
        clearQuery({ focus: true });
        requestCatalogUpdate();
      });
    }

    if (resetSearch) {
      resetSearch.addEventListener("click", () => {
        clearQuery({ focus: true });
        requestCatalogUpdate();
      });
    }
  }

  function setupTierSelection() {
    if (!grid) return;

    grid.addEventListener("click", (event) => {
      const button = event.target.closest(".tier-btn[data-tier]");
      if (!button || !grid.contains(button)) return;

      const card = button.closest(".product-card");
      const listingId = card?.dataset.listingId;
      const listing = LISTINGS.find((item) => item.id === listingId);
      const tierKey = button.dataset.tier;

      if (!listing || !listing.accessTiers || !listing.accessTiers[tierKey]) return;

      selectedTiers.set(listing.id, tierKey);
      const tier = listing.accessTiers[tierKey];

      card.querySelectorAll(".tier-btn").forEach((tierButton) => {
        tierButton.setAttribute("aria-pressed", String(tierButton === button));
      });

      const priceNode = card.querySelector("[data-price]");
      if (priceNode) {
        priceNode.textContent = formatPrice(tier.price);
        priceNode.classList.remove("is-updating");
        void priceNode.offsetWidth;
        priceNode.classList.add("is-updating");
      }

      const hint = card.querySelector("[data-tier-hint]");
      if (hint) hint.textContent = `${tier.label} selected`;

      const orderLink = card.querySelector("[data-order-link]");
      if (orderLink) {
        orderLink.href = whatsappLink(orderMessage(listing, tierKey));
      }
    });
  }

  /* ---------- WhatsApp + utilities ---------- */

  function initUtilityLinks() {
    hydrateStaticWhatsAppLinks();

    const year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* ---------- Mobile navigation ---------- */

  function setupMobileNavigation() {
    const toggle = document.getElementById("menuToggle");
    const menu = document.getElementById("mobileMenu");
    if (!toggle || !menu) return;

    let isOpen = false;

    const setMenu = (open, { returnFocus = false } = {}) => {
      isOpen = open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      menu.inert = !open;

      if (!open && returnFocus) toggle.focus();
    };

    toggle.addEventListener("click", () => setMenu(!isOpen));

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("click", (event) => {
      if (!isOpen) return;
      const header = document.getElementById("siteHeader");
      if (header && !header.contains(event.target)) setMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen) {
        setMenu(false, { returnFocus: true });
      }
    });

    const desktopQuery = window.matchMedia("(min-width: 901px)");
    desktopQuery.addEventListener("change", (event) => {
      if (event.matches && isOpen) setMenu(false);
    });
  }

  /* ---------- Navbar state + active section ---------- */

  function setupHeader() {
    const header = document.getElementById("siteHeader");
    const navLinks = Array.from(document.querySelectorAll(".nav-link[data-section]"));
    if (!header) return;

    const navTargets = navLinks
      .map((link) => {
        const target = document.getElementById(link.dataset.section);
        return target ? { link, target } : null;
      })
      .filter(Boolean);

    let lastActive = null;

    const updateActiveLink = () => {
      const marker = window.scrollY + Math.min(window.innerHeight * 0.32, 250);
      let active = navTargets[0]?.link || null;

      navTargets.forEach(({ link, target }) => {
        const targetTop = target.getBoundingClientRect().top + window.scrollY;
        if (targetTop <= marker) active = link;
      });

      const atPageEnd =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;
      if (atPageEnd && navTargets.length) {
        active = navTargets[navTargets.length - 1].link;
      }

      if (active === lastActive) return;
      lastActive = active;

      navLinks.forEach((link) => {
        const isActive = link === active;
        link.classList.toggle("is-active", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    header.dataset.navReady = "true";
    updateActiveLink();

    return updateActiveLink;
  }

  /* ---------- Scroll effects: header, hero fade, ambient ---------- */

  function setupScrollEffects(updateActiveLink) {
    const header = document.getElementById("siteHeader");
    const hero = document.querySelector(".hero");
    const heroCopy = document.querySelector(".hero-copy");
    const stackCards = Array.from(document.querySelectorAll(".stack-card"));
    const deckHalo = document.querySelector(".deck-halo");
    const ambient = document.querySelector(".ambient");

    let ticking = false;
    let lastScrollState = null;

    const resetParallax = () => {
      stackCards.forEach((card) => {
        card.style.removeProperty("--parallax-x");
        card.style.removeProperty("--parallax-y");
        card.style.removeProperty("--scroll-fade");
        card.style.removeProperty("--glow");
      });
      if (heroCopy) {
        heroCopy.style.removeProperty("--hero-lift");
        heroCopy.style.removeProperty("--hero-opacity");
      }
      if (deckHalo) deckHalo.style.removeProperty("transform");
      if (ambient) {
        ambient.style.removeProperty("--ambient-shift");
        ambient.style.removeProperty("--ambient-fade");
      }
    };

    const update = () => {
      const scrollY = window.scrollY;
      const scrolled = scrollY > 24;

      if (header && scrolled !== lastScrollState) {
        header.classList.toggle("is-scrolled", scrolled);
        lastScrollState = scrolled;
      }

      if (updateActiveLink) updateActiveLink();

      if (reduceMotion.matches || !hero) {
        resetParallax();
        ticking = false;
        return;
      }

      const heroHeight = hero.offsetHeight || window.innerHeight;
      const progress = Math.min(1, Math.max(0, scrollY / Math.max(heroHeight * 0.62, 1)));
      // The centered copy clears the first viewport over the first 420px.
      const heroFade = Math.min(1, Math.max(0, scrollY / 420));
      const depths = [13, 24, 37];
      const fades = [0.018, 0.032, 0.05];

      if (heroCopy) {
        heroCopy.style.setProperty("--hero-lift", `${(-heroFade * 86).toFixed(2)}px`);
        heroCopy.style.setProperty("--hero-opacity", `${(1 - heroFade).toFixed(3)}`);
      }

      if (ambient) {
        ambient.style.setProperty("--ambient-shift", `${(heroFade * 24).toFixed(2)}px`);
        ambient.style.setProperty("--ambient-fade", `${(heroFade * 0.18).toFixed(3)}`);
      }

      stackCards.forEach((card, index) => {
        const drift = Math.sin(progress * Math.PI);
        const x = drift * (index - 1) * 4.5;
        const y = progress * (depths[index] || 30);
        const fade = progress * (fades[index] || 0.04);
        const glow = 0.07 + progress * 0.16;

        card.style.setProperty("--parallax-x", `${x.toFixed(2)}px`);
        card.style.setProperty("--parallax-y", `${y.toFixed(2)}px`);
        card.style.setProperty("--scroll-fade", fade.toFixed(3));
        card.style.setProperty("--glow", glow.toFixed(3));
      });

      if (deckHalo) {
        deckHalo.style.transform = `translate(-50%, calc(-50% + ${(progress * 18).toFixed(2)}px)) scale(${(1 + progress * 0.07).toFixed(3)})`;
      }

      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();

    reduceMotion.addEventListener("change", () => {
      if (reduceMotion.matches) resetParallax();
      onScroll();
    });

    return resetParallax;
  }

  /* ---------- IntersectionObserver reveals ---------- */

  function showAllReveals() {
    document.querySelectorAll(".reveal").forEach((element) => {
      element.classList.add("is-visible");
    });
  }

  function registerReveal(element) {
    if (!element) return;

    if (reduceMotion.matches || !revealObserver) {
      element.classList.add("is-visible");
      return;
    }

    if (element.classList.contains("is-visible")) return;
    element.classList.add("reveal-pending");
    revealObserver.observe(element);
  }

  function setupReveals() {
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      showAllReveals();
      return;
    }

    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, {
      rootMargin: "0px 0px -7% 0px",
      threshold: 0.12
    });

    document.querySelectorAll(".reveal").forEach(registerReveal);
  }

  /* ---------- FAQ accordion ---------- */

  function setupFAQ() {
    const items = Array.from(document.querySelectorAll(".faq-item"));
    if (!items.length) return;

    const syncItem = (item, open) => {
      const button = item.querySelector(".faq-question");
      const panel = item.querySelector(".faq-answer");
      if (!button || !panel) return;

      item.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", String(open));
      panel.inert = !open;
      panel.setAttribute("aria-hidden", String(!open));
    };

    items.forEach((item) => {
      const button = item.querySelector(".faq-question");
      if (!button) return;

      syncItem(item, button.getAttribute("aria-expanded") === "true");

      button.addEventListener("click", () => {
        const willOpen = button.getAttribute("aria-expanded") !== "true";

        items.forEach((otherItem) => {
          syncItem(otherItem, otherItem === item && willOpen);
        });
      });
    });
  }

  /* ---------- Init ---------- */

  function init() {
    initUtilityLinks();
    updateCounts();
    syncTabs();
    updateSearchPlaceholder();
    setupCatalogFilters();
    setupTierSelection();
    renderCatalog({ initial: true });

    // The observer is created after the first paint of the catalog, then
    // every reveal element is registered. With JS disabled, content stays
    // visible instead of being permanently hidden.
    setupReveals();

    const updateActiveLink = setupHeader();
    const resetParallax = setupScrollEffects(updateActiveLink);
    setupMobileNavigation();
    setupFAQ();

    reduceMotion.addEventListener("change", (event) => {
      if (event.matches) {
        revealObserver?.disconnect();
        showAllReveals();
        resetParallax?.();
      } else {
        setupReveals();
      }
    });
  }

  init();
})();
