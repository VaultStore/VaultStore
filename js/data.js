/* ============================================================
   VAULT STORE — PRODUCT DATA
   This is the only file you need to touch for catalog edits.
   ============================================================ */

/* ─────────────────────────────────────────────────────────────
   1) WHATSAPP NUMBER
   EDIT THIS: replace the placeholder with your real WhatsApp
   number. Use the country code and digits only — no +, spaces
   or dashes. Example: 201012345678
   ───────────────────────────────────────────────────────────── */
const WHATSAPP_NUMBER = "+20 10 11760186";

/* ─────────────────────────────────────────────────────────────
   2) LISTINGS
   Prices are placeholder amounts in EGP — update them as needed.
   Category values must stay one of these four IDs:
     best-steam | steam-gift-cards | v-bucks-robux | best-playstation

   Standard item shape:
   {
     id, category, title, platform, format, price,
     blurb, note, theme, mark, kicker
   }

   Steam gift cards add: valueLabel
   V-Bucks / Robux add: valueLabel, unit, token
   PlayStation titles use accessTiers instead of price:
     accessTiers: {
       full:      { label: "Full Account",      price: 0000 },
       primary:   { label: "Primary Account",   price: 0000 },
       secondary: { label: "Secondary Account", price: 0000 }
     }

   Available theme classes: violet, ember, jade, gold, crimson,
   cyan, rose, arcade, steel, orchid.
   ───────────────────────────────────────────────────────────── */
const LISTINGS = [
  /* ── BEST-SELLING STEAM ── */
  {
    id: "gta-v-enhanced",
    category: "best-steam",
    title: "Grand Theft Auto V Enhanced",
    platform: "Steam",
    format: "PC game",
    price: 1450,
    blurb: "The enhanced edition of the open-world classic, built for PC.",
    note: "Region and delivery format confirmed on WhatsApp before payment.",
    theme: "violet",
    mark: "V",
    kicker: "Open world / PC"
  },
  {
    id: "ea-sports-fc-27-steam",
    category: "best-steam",
    title: "EA SPORTS FC 27",
    platform: "Steam",
    format: "PC game",
    price: 2950,
    blurb: "The next season of football, ready for your Steam library.",
    note: "Region and delivery format confirmed on WhatsApp before payment.",
    theme: "jade",
    mark: "27",
    kicker: "Football / Steam"
  },
  {
    id: "modern-warfare-4",
    category: "best-steam",
    title: "Call of Duty: Modern Warfare 4",
    platform: "Steam",
    format: "PC game",
    price: 3250,
    blurb: "Fast-paced combat and a new campaign, delivered for PC.",
    note: "Region and delivery format confirmed on WhatsApp before payment.",
    theme: "ember",
    mark: "MW4",
    kicker: "FPS / Steam"
  },
  {
    id: "red-dead-redemption-2",
    category: "best-steam",
    title: "Red Dead Redemption 2",
    platform: "Steam",
    format: "PC game",
    price: 1650,
    blurb: "Rockstar's sprawling western epic, made for PC.",
    note: "Region and delivery format confirmed on WhatsApp before payment.",
    theme: "gold",
    mark: "RDR",
    kicker: "Western / Steam"
  },
  {
    id: "resident-evil-requiem-steam",
    category: "best-steam",
    title: "Resident Evil Requiem",
    platform: "Steam",
    format: "PC game",
    price: 2750,
    blurb: "Survival horror's next chapter, ready for your Steam account.",
    note: "Region and delivery format confirmed on WhatsApp before payment.",
    theme: "crimson",
    mark: "RE",
    kicker: "Survival / Steam"
  },

  /* ── STEAM GIFT CARDS ── */
  {
    id: "steam-wallet-10",
    category: "steam-gift-cards",
    title: "Steam Wallet — $10",
    platform: "Steam Wallet",
    format: "Gift card",
    valueLabel: "$10",
    price: 640,
    blurb: "A $10 wallet top-up for games, DLC or in-game items.",
    note: "For USD wallet accounts. Region compatibility is confirmed before payment.",
    theme: "orchid"
  },
  {
    id: "steam-wallet-20",
    category: "steam-gift-cards",
    title: "Steam Wallet — $20",
    platform: "Steam Wallet",
    format: "Gift card",
    valueLabel: "$20",
    price: 1240,
    blurb: "A $20 wallet top-up to add to your Steam balance.",
    note: "For USD wallet accounts. Region compatibility is confirmed before payment.",
    theme: "steel"
  },
  {
    id: "steam-wallet-50",
    category: "steam-gift-cards",
    title: "Steam Wallet — $50",
    platform: "Steam Wallet",
    format: "Gift card",
    valueLabel: "$50",
    price: 3050,
    blurb: "A $50 wallet top-up for a larger game haul.",
    note: "For USD wallet accounts. Region compatibility is confirmed before payment.",
    theme: "arcade"
  },
  {
    id: "steam-wallet-100",
    category: "steam-gift-cards",
    title: "Steam Wallet — $100",
    platform: "Steam Wallet",
    format: "Gift card",
    valueLabel: "$100",
    price: 5950,
    blurb: "A $100 wallet top-up for the big releases on your list.",
    note: "For USD wallet accounts. Region compatibility is confirmed before payment.",
    theme: "violet"
  },

  /* ── V-BUCKS & ROBUX ── */
  {
    id: "v-bucks-1000",
    category: "v-bucks-robux",
    title: "1,000 V-Bucks",
    platform: "Fortnite",
    format: "Currency pack",
    valueLabel: "1,000",
    unit: "V-Bucks",
    token: "V",
    price: 420,
    blurb: "A 1,000 V-Bucks pack for the Fortnite item shop.",
    note: "Delivery method and region confirmed in chat before payment.",
    theme: "cyan"
  },
  {
    id: "v-bucks-2800",
    category: "v-bucks-robux",
    title: "2,800 V-Bucks",
    platform: "Fortnite",
    format: "Currency pack",
    valueLabel: "2,800",
    unit: "V-Bucks",
    token: "V",
    price: 1050,
    blurb: "A larger 2,800 V-Bucks pack for your next drop.",
    note: "Delivery method and region confirmed in chat before payment.",
    theme: "arcade"
  },
  {
    id: "v-bucks-5000",
    category: "v-bucks-robux",
    title: "5,000 V-Bucks",
    platform: "Fortnite",
    format: "Currency pack",
    valueLabel: "5,000",
    unit: "V-Bucks",
    token: "V",
    price: 1750,
    blurb: "The 5,000 V-Bucks pack for a bigger in-game spend.",
    note: "Delivery method and region confirmed in chat before payment.",
    theme: "orchid"
  },
  {
    id: "robux-800",
    category: "v-bucks-robux",
    title: "800 Robux",
    platform: "Roblox",
    format: "Robux pack",
    valueLabel: "800",
    unit: "Robux",
    token: "R",
    price: 480,
    blurb: "An 800 Robux pack for avatar items, passes and more.",
    note: "Delivery method and account region confirmed before payment.",
    theme: "jade"
  },
  {
    id: "robux-1700",
    category: "v-bucks-robux",
    title: "1,700 Robux",
    platform: "Roblox",
    format: "Robux pack",
    valueLabel: "1,700",
    unit: "Robux",
    token: "R",
    price: 950,
    blurb: "A 1,700 Robux pack for a bit more room to build.",
    note: "Delivery method and account region confirmed before payment.",
    theme: "violet"
  },
  {
    id: "robux-3600",
    category: "v-bucks-robux",
    title: "3,600 Robux",
    platform: "Roblox",
    format: "Robux pack",
    valueLabel: "3,600",
    unit: "Robux",
    token: "R",
    price: 1850,
    blurb: "The 3,600 Robux pack for a larger Roblox haul.",
    note: "Delivery method and account region confirmed before payment.",
    theme: "rose"
  },

  /* ── BEST-SELLING PLAYSTATION ──
     Each title needs all three access tiers. Change the prices
     and labels independently — the card updates automatically. */
  {
    id: "gta-vi-ps5",
    category: "best-playstation",
    title: "Grand Theft Auto VI",
    platform: "PlayStation 5",
    format: "PS5 title",
    blurb: "The next chapter of GTA, for PlayStation 5.",
    note: "Availability, region and account setup confirmed before payment.",
    theme: "rose",
    mark: "VI",
    kicker: "Open world / PS5",
    accessTiers: {
      full: { label: "Full Account", price: 3999 },
      primary: { label: "Primary Account", price: 2699 },
      secondary: { label: "Secondary Account", price: 1899 }
    }
  },
  {
    id: "ea-sports-fc-27-ps5",
    category: "best-playstation",
    title: "EA Sports FC 27",
    platform: "PlayStation 5",
    format: "PS5 title",
    blurb: "Football's new season, ready for your PlayStation 5.",
    note: "Availability, region and account setup confirmed before payment.",
    theme: "jade",
    mark: "27",
    kicker: "Football / PS5",
    accessTiers: {
      full: { label: "Full Account", price: 3499 },
      primary: { label: "Primary Account", price: 2299 },
      secondary: { label: "Secondary Account", price: 1599 }
    }
  },
  {
    id: "marvels-wolverine",
    category: "best-playstation",
    title: "Marvel's Wolverine",
    platform: "PlayStation 5",
    format: "PS5 title",
    blurb: "A standalone adventure with claws out, for PS5.",
    note: "Availability, region and account setup confirmed before payment.",
    theme: "gold",
    mark: "W",
    kicker: "Action / PS5",
    accessTiers: {
      full: { label: "Full Account", price: 3299 },
      primary: { label: "Primary Account", price: 2199 },
      secondary: { label: "Secondary Account", price: 1499 }
    }
  },
  {
    id: "ghost-of-yotei",
    category: "best-playstation",
    title: "Ghost of Yōtei",
    platform: "PlayStation 5",
    format: "PS5 title",
    blurb: "A new open-world journey across the landscapes of Japan.",
    note: "Availability, region and account setup confirmed before payment.",
    theme: "crimson",
    mark: "YŌ",
    kicker: "Open world / PS5",
    accessTiers: {
      full: { label: "Full Account", price: 3299 },
      primary: { label: "Primary Account", price: 2199 },
      secondary: { label: "Secondary Account", price: 1599 }
    }
  },
  {
    id: "resident-evil-requiem-ps5",
    category: "best-playstation",
    title: "Resident Evil Requiem",
    platform: "PlayStation 5",
    format: "PS5 title",
    blurb: "The next entry in survival horror, for PlayStation 5.",
    note: "Availability, region and account setup confirmed before payment.",
    theme: "ember",
    mark: "RE",
    kicker: "Survival / PS5",
    accessTiers: {
      full: { label: "Full Account", price: 3399 },
      primary: { label: "Primary Account", price: 2299 },
      secondary: { label: "Secondary Account", price: 1549 }
    }
  }
];
