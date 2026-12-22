/* Fox's Shop — catalog
   Prices are final prices in EGP (same as the store's price list). */
window.SHOP = {
  brand: "FOX'S SHOP",
  brandAr: "فوكس شوب",
  tagline: "شحن ألعاب واشتراكات رقمية",
  whatsapp: "201006846277",
  whatsappText: "201006846277",
  transferNumber: "01006846277",
  payMethods: ["فودافون كاش", "أورانج كاش", "اتصالات كاش", "إنستا باي"],

  items: [
    /* ---------------- Games ---------------- */
    {
      id: "freefire", name: "Free Fire", ar: "فري فاير", cat: "game", img: "freefire.jpg",
      tagline: "جواهر وعضويات وبويا باس", tags: ["موبايل", "باتل رويال"], popular: true,
      idLabel: "ايدي اللاعب (ID)", idHint: "رقم من ٨ لـ ١٢ رقم من داخل اللعبة", server: false,
      packages: [
        { label: "110 جوهرة", price: 40 },
        { label: "560 جوهرة", price: 200 },
        { label: "1120 جوهرة", price: 400 },
        { label: "5600 جوهرة", price: 1900 },
        { label: "العضوية الأسبوعية", price: 70 },
        { label: "العضوية الشهرية", price: 300 },
        { label: "بويا باس جديد", price: 50 }
      ]
    },
    {
      id: "pubgmobile", name: "PUBG Mobile", ar: "ببجي موبايل", cat: "game", img: "pubgmobile.jpg",
      tagline: "شدات UC لكل الباقات", tags: ["موبايل", "باتل رويال"], popular: true,
      idLabel: "ايدي اللاعب (ID)", idHint: "رقم من ٨ لـ ١٢ رقم من بروفايل اللعبة", server: false,
      packages: [
        { label: "60 شدة", price: 35 },
        { label: "325 شدة", price: 170 },
        { label: "660 شدة", price: 320 },
        { label: "1800 شدة", price: 780 },
        { label: "3500 شدة", price: 1500 }
      ]
    },
    {
      id: "efootball", name: "eFootball", ar: "إي فوتبول", cat: "game", img: "efootball.jpg",
      tagline: "كوينز ولاعبين", tags: ["موبايل", "رياضة"], popular: true,
      idLabel: "ايدي الحساب (Konami ID)", idHint: "الايدي الظاهر في إعدادات الحساب", server: false,
      packages: [
        { label: "500 كوينز", price: 100 },
        { label: "1000 كوينز", price: 200 },
        { label: "2150 كوينز", price: 400 },
        { label: "4500 كوينز", price: 800 }
      ]
    },
    {
      id: "valorant", name: "VALORANT", ar: "فالورانت", cat: "game", img: "valorant.jpg",
      tagline: "VP لشحن السلاح والمظاهر", tags: ["كمبيوتر", "شوتر"], popular: false,
      idLabel: "Riot ID", idHint: "مثال: PlayerName#1234", server: true,
      packages: [
        { label: "475 VP", price: 135 },
        { label: "1000 VP", price: 260 },
        { label: "2050 VP", price: 520 }
      ]
    },
    {
      id: "callofdutymobile", name: "Call of Duty Mobile", ar: "كول أوف ديوتي موبايل", cat: "game", img: "callofdutymobile.jpg",
      tagline: "CP للسلاح والباس", tags: ["موبايل", "شوتر"], popular: false,
      idLabel: "ايدي اللاعب (UID)", idHint: "من صفحة البروفايل داخل اللعبة", server: false,
      packages: [
        { label: "80 CP", price: 26 },
        { label: "420 CP", price: 120 },
        { label: "880 CP", price: 230 }
      ]
    },
    {
      id: "genshinimpact", name: "Genshin Impact", ar: "جينشين إمباكت", cat: "game", img: "genshinimpact.jpg",
      tagline: "كريستالز وويلكن", tags: ["موبايل", "كمبيوتر", "مغامرات"], popular: false,
      idLabel: "UID", idHint: "رقم يبدأ بـ ٨ أو ٩ أرقام", server: true,
      packages: [
        { label: "60 كريستال", price: 34 },
        { label: "330 كريستال", price: 165 },
        { label: "1090 كريستال", price: 515 }
      ]
    },
    {
      id: "fortnite", name: "Fortnite", ar: "فورتنايت", cat: "game", img: "fortnite.jpg",
      tagline: "V-Bucks لكل الباقات", tags: ["كمبيوتر", "شوتر"], popular: false,
      idLabel: "اسم الحساب (Epic ID)", idHint: "الايدي بالكامل من إعدادات Epic", server: false,
      packages: [
        { label: "1000 V-Bucks", price: 210 },
        { label: "2800 V-Bucks", price: 570 },
        { label: "5000 V-Bucks", price: 950 },
        { label: "13500 V-Bucks", price: 1930 }
      ]
    },
    {
      id: "roblox", name: "Roblox", ar: "روبلوكس", cat: "game", img: "roblox.jpg",
      tagline: "روباكس وPremium", tags: ["موبايل", "كمبيوتر"], popular: false,
      idLabel: "اسم المستخدم (Username)", idHint: "اكتب اسم الحساب بالظبط زي ما هو", server: false,
      packages: [
        { label: "400 روباكس", price: 120 },
        { label: "800 روباكس", price: 230 },
        { label: "1700 روباكس", price: 480 }
      ]
    },
    {
      id: "mobilelegends", name: "Mobile Legends", ar: "موبايل ليجندز", cat: "game", img: "mobilelegends.jpg",
      tagline: "دايموندز فورية", tags: ["موبايل"], popular: false,
      idLabel: "ايدي اللاعب + السيرفر", idHint: "مثال: 123456789 (1234)", server: true,
      packages: [
        { label: "86 دايموند", price: 45 },
        { label: "172 دايموند", price: 90 },
        { label: "257 دايموند", price: 140 }
      ]
    },
    {
      id: "clashofclans", name: "Clash of Clans", ar: "كلاش أوف كلانس", cat: "game", img: "clashofclans.jpg",
      tagline: "جواهر وGold Pass", tags: ["موبايل", "استراتيجية"], popular: false,
      idLabel: "Player Tag", idHint: "مثال: #8YQ2L9PR", server: false,
      packages: [
        { label: "80 جوهرة", price: 35 },
        { label: "500 جوهرة", price: 160 },
        { label: "1200 جوهرة", price: 330 }
      ]
    },
    {
      id: "clashroyale", name: "Clash Royale", ar: "كلاش رويال", cat: "game", img: "clashroyale.jpg",
      tagline: "جواهر وتمرير الموسم", tags: ["موبايل", "استراتيجية"], popular: false,
      idLabel: "Player Tag", idHint: "مثال: #9PY0LQ8V", server: false,
      packages: [
        { label: "80 جوهرة", price: 35 },
        { label: "500 جوهرة", price: 160 },
        { label: "1200 جوهرة", price: 330 }
      ]
    },
    {
      id: "wildrift", name: "League of Legends: Wild Rift", ar: "وايلد ريفت", cat: "game", img: "wildrift.jpg",
      tagline: "Wild Cores فورية", tags: ["موبايل"], popular: false,
      idLabel: "Riot ID", idHint: "مثال: PlayerName#1234", server: true,
      packages: [
        { label: "400 Wild Cores", price: 130 },
        { label: "1000 Wild Cores", price: 300 }
      ]
    },
    {
      id: "eafcmobile", name: "EA FC Mobile", ar: "إي إيه إف سي موبايل", cat: "game", img: "eafcmobile.jpg",
      tagline: "FC Points", tags: ["موبايل", "رياضة"], popular: false,
      idLabel: "ايدي الحساب", idHint: "من إعدادات الحساب داخل اللعبة", server: false,
      packages: [
        { label: "500 FC Points", price: 150 },
        { label: "1050 FC Points", price: 290 }
      ]
    },
    {
      id: "brawlstars", name: "Brawl Stars", ar: "براول ستارز", cat: "game", img: "brawlstars.jpg",
      tagline: "جواهر وBrawl Pass", tags: ["موبايل"], popular: false,
      idLabel: "Player Tag", idHint: "مثال: #2PP0Y8Q", server: false,
      packages: [
        { label: "80 جوهرة", price: 35 },
        { label: "170 جوهرة", price: 70 },
        { label: "360 جوهرة", price: 145 }
      ]
    },

    /* ---------------- Subscriptions ---------------- */
    {
      id: "netflix", name: "Netflix", ar: "نتفليكس", cat: "service", img: "netflix.jpg",
      tagline: "باقات HD و 4K", tags: ["أفلام ومسلسلات"], popular: true,
      idLabel: "ايميل الحساب", idHint: "الايميل اللي هيتشحن عليه الاشتراك", server: false,
      packages: [
        { label: "Basic HD — شهر", price: 170 },
        { label: "Standard 4K — شهر", price: 260 }
      ]
    },
    {
      id: "tiktokcoins", name: "TikTok Coins", ar: "تيك توك كوينز", cat: "service", img: "tiktokcoins.jpg",
      tagline: "شحن عملات تيك توك", tags: ["تواصل اجتماعي"], popular: true,
      idLabel: "اسم المستخدم", idHint: "اليوزر نيم بدون @", server: false,
      packages: [
        { label: "70 كوين", price: 45 },
        { label: "350 كوين", price: 210 }
      ]
    },
    {
      id: "shahidvip", name: "Shahid VIP", ar: "شاهد VIP", cat: "service", img: "shahidvip.jpg",
      tagline: "باقات شهرية وسنوية", tags: ["أفلام ومسلسلات"], popular: true,
      idLabel: "ايميل الحساب", idHint: "الايميل المسجل في شاهد", server: false,
      packages: [
        { label: "شهري", price: 180 },
        { label: "سنوي", price: 1700 }
      ]
    },
    {
      id: "chatgptplus", name: "ChatGPT Plus", ar: "شات جي بي تي بلس", cat: "service", img: "chatgptplus.jpg",
      tagline: "اشتراك شهري", tags: ["ذكاء اصطناعي"], popular: true,
      idLabel: "ايميل الحساب", idHint: "الايميل اللي عليه الحساب", server: false,
      packages: [{ label: "شهري", price: 950 }]
    },
    {
      id: "spotifypremium", name: "Spotify Premium", ar: "سبوتيفاي بريميوم", cat: "service", img: "spotifypremium.jpg",
      tagline: "فردي أو عائلي", tags: ["موسيقى"], popular: false,
      idLabel: "ايميل الحساب", idHint: "ايميل حساب سبوتيفاي", server: false,
      packages: [
        { label: "فردي — شهري", price: 120 },
        { label: "عائلي — شهري", price: 190 }
      ]
    },
    {
      id: "youtubepremium", name: "YouTube Premium", ar: "يوتيوب بريميوم", cat: "service", img: "youtubepremium.jpg",
      tagline: "بدون إعلانات + Music", tags: ["موسيقى", "أفلام ومسلسلات"], popular: false,
      idLabel: "ايميل الحساب", idHint: "ايميل حساب جوجل", server: false,
      packages: [{ label: "شهري", price: 180 }]
    },
    {
      id: "discordnitro", name: "Discord Nitro", ar: "ديسكورد نيترو", cat: "service", img: "discordnitro.jpg",
      tagline: "Nitro و Nitro Basic", tags: ["تواصل اجتماعي"], popular: false,
      idLabel: "اسم المستخدم", idHint: "اليوزر نيم أو ايميل الحساب", server: false,
      packages: [
        { label: "Nitro Basic — شهري", price: 130 },
        { label: "Nitro — شهري", price: 260 }
      ]
    },
    {
      id: "microsoft365", name: "Microsoft 365", ar: "مايكروسوفت ٣٦٥", cat: "service", img: "microsoft365.jpg",
      tagline: "شخصي أو عائلي", tags: ["برامج"], popular: false,
      idLabel: "ايميل الحساب", idHint: "ايميل مايكروسوفت", server: false,
      packages: [
        { label: "شخصي — سنوي", price: 900 },
        { label: "عائلي — سنوي", price: 1300 }
      ]
    },
    {
      id: "vpn", name: "VPN مميز", ar: "في بي إن", cat: "service", img: "vpn.jpg",
      tagline: "خطط شهرية وسنوية", tags: ["برامج"], popular: false,
      idLabel: "ايميل الحساب", idHint: "الايميل اللي هيتسجل عليه", server: false,
      packages: [
        { label: "شهري", price: 120 },
        { label: "سنوي", price: 900 }
      ]
    },
    {
      id: "osnplus", name: "OSN+", ar: "أو إس إن بلس", cat: "service", img: "osnplus.jpg",
      tagline: "أفلام ومسلسلات OSN+", tags: ["أفلام ومسلسلات"], popular: false,
      idLabel: "ايميل الحساب", idHint: "ايميل حساب OSN", server: false,
      packages: [{ label: "شهري", price: 220 }]
    },
    {
      id: "anghamiplus", name: "Anghami Plus", ar: "أنغامي بلس", cat: "service", img: "anghamiplus.jpg",
      tagline: "فردي أو عائلي", tags: ["موسيقى"], popular: false,
      idLabel: "ايميل الحساب", idHint: "ايميل حساب أنغامي", server: false,
      packages: [
        { label: "فردي — شهري", price: 90 },
        { label: "عائلي — شهري", price: 150 }
      ]
    },
    {
      id: "applemusic", name: "Apple Music", ar: "أبل ميوزك", cat: "service", img: "applemusic.jpg",
      tagline: "فردي أو طلاب", tags: ["موسيقى"], popular: false,
      idLabel: "Apple ID", idHint: "ايميل الـ Apple ID", server: false,
      packages: [
        { label: "طلاب — شهري", price: 65 },
        { label: "فردي — شهري", price: 110 }
      ]
    },
    {
      id: "disneyplus", name: "Disney+", ar: "ديزني بلس", cat: "service", img: "disneyplus.jpg",
      tagline: "محتوى ديزني وبيكسار", tags: ["أفلام ومسلسلات"], popular: false,
      idLabel: "ايميل الحساب", idHint: "ايميل حساب ديزني", server: false,
      packages: [{ label: "شهري", price: 200 }]
    },
    {
      id: "midjourney", name: "Midjourney", ar: "ميدجورني", cat: "service", img: "midjourney.jpg",
      tagline: "اشتراك توليد الصور", tags: ["ذكاء اصطناعي"], popular: false,
      idLabel: "ايميل الحساب", idHint: "ايميل حساب ديسكورد/ميدجورني", server: false,
      packages: [{ label: "Basic — شهري", price: 450 }]
    }
  ]
};
