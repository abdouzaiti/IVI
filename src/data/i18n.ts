import type { ClothingRailHeroLabels } from "../components/ClothingRailHero";
import type { CatalogGarment } from "./garments";

export type Locale = "fr" | "ar";

export interface LocalizedGarmentText {
  name: string;
  description: string;
  fabricOrigin: string;
  details: string[];
}

export interface SiteCopy {
  metaTitle: string;
  navAria: string;
  navCampaign: string;
  navRail: string;
  navCollection: string;
  navClub: string;
  langSwitchAria: string;
  bagButton: string;
  campaignEyebrow: string;
  campaignLine1: string;
  campaignLine2: string;
  campaignSubtitle: string;
  campaignCtaPrimary: string;
  campaignCtaSecondary: string;
  heroEyebrow: string;
  heroHeading: string;
  heroCaption: string;
  heroCta: string;
  railControlsAria: string;
  railBrandLine: string;
  railSubLine: string;
  autoplayActive: string;
  autoplayPaused: string;
  daylight: string;
  evening: string;
  collectionEyebrow: string;
  collectionHeading: string;
  filterAria: string;
  categoryAll: string;
  categories: Record<CatalogGarment["category"], string>;
  viewBack: string;
  viewFront: string;
  viewAuto: string;
  quickView: string;
  sizeAriaPrefix: string;
  addToBag: string;
  addedToBag: string;
  favoriteAdd: string;
  favoriteAdded: string;
  favoritesAria: string;
  footerTagline: string;
  footerCopyright: string;
  backToRail: string;
  openBag: string;
  replayIntro: string;
  introSkip: string;
  introSubtitle: string;
  introTagline: string;
  railLabels: ClothingRailHeroLabels;
  currencySuffix: string;
  pdp: {
    dialogAria: string;
    closeAria: string;
    zoomAria: string;
    zoomActive: string;
    prevAria: string;
    nextAria: string;
    angleFront: string;
    angleBack: string;
    angleSide: string;
    angleSpin: string;
    spinHint: string;
    colorwaysLabel: string;
    selectSize: string;
    sizeGuide: string;
    sizeGuideTitle: string;
    sizeCol: string;
    chestCol: string;
    lengthCol: string;
    deliveryTitle: string;
    deliverySub: string;
    promoNote: string;
    specsTitle: string;
  };
  bag: {
    dialogAria: string;
    title: string;
    piecesUnit: string;
    closeAria: string;
    orderLabel: string;
    confirmedTitle: string;
    confirmedBodyNamed: (name: string, city: string) => string;
    confirmedBodyAnon: (city: string) => string;
    returnToRail: string;
    emptyTitle: string;
    emptyBody: string;
    sizeLabel: string;
    decQtyAria: string;
    incQtyAria: string;
    removeAria: string;
    subtotal: string;
    shipping: string;
    shippingFree: string;
    total: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    phonePlaceholder: string;
    cityPlaceholder: string;
    submitPrefix: string;
    submitting: string;
    stockLimitError: (name: string, available: number) => string;
    checkoutError: string;
    discountLabel: string;
    sectionEyebrow: string;
    backToShop: string;
    itemsHeading: string;
    deliveryHeading: string;
    deliverySubtitle: string;
    summaryHeading: string;
    fullNameLabel: string;
    phoneLabel: string;
    wilayaLabel: string;
    wilayaPlaceholder: string;
    communeLabel: string;
    communePlaceholder: string;
    selectWilayaFirst: string;
    freeShippingHint: string;
    freeShippingUnlocked: string;
    phoneError: string;
    locationError: string;
    orderCountLabel: (count: number) => string;
    codNote: string;
    confirmedPhoneLabel: string;
    confirmedLocationLabel: string;
    confirmedNameLabel: string;
    deliveryTypeLabel: string;
    deliveryHome: string;
    deliveryHomeSub: string;
    deliveryOffice: string;
    deliveryOfficeSub: string;
    plusDeliverySuffix: string;
    shippingOnDeliveryNote: string;
    confirmedDeliveryTypeLabel: string;
  };
  stock: {
    outOfStock: string;
    lowStock: (count: number) => string;
    inStock: (count: number) => string;
    soldOutShort: string;
  };
  admin: {
    loginTitle: string;
    loginSub: string;
    selectProfile: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    submitLogin: string;
    loggingIn: string;
    wrongPassword: string;
    tooManyAttempts: string;
    loginError: string;
    cancel: string;
    title: string;
    subtitle: string;
    connectedAs: string;
    synced: string;
    refresh: string;
    logout: string;
    close: string;
    tabProducts: string;
    tabOrders: string;
    kpiRevenue: string;
    kpiProfit: string;
    kpiOrders: string;
    kpiOrdersPending: (n: number) => string;
    kpiStock: string;
    kpiStockAlerts: (out: number, low: number) => string;
    buyingPrice: string;
    sellingPrice: string;
    discountPercent: string;
    finalPrice: string;
    marginUnit: string;
    quantity: string;
    basePrice: string;
    reductionApplied: string;
    noReduction: string;
    stockAlertOut: string;
    stockAlertLow: string;
    stockHealthy: string;
    save: string;
    saving: string;
    saved: string;
    saveError: string;
    noOrders: string;
    noOrdersSub: string;
    orderRef: string;
    customer: string;
    items: string;
    total: string;
    profit: string;
    status: string;
    statusPending: string;
    statusConfirmed: string;
    statusShipped: string;
    statusDelivered: string;
    statusCancelled: string;
    deleteOrder: string;
    confirmDelete: string;
    cancelAction: string;
    stockRestoreError: string;
    shippingLabel: string;
    freeLabel: string;
    pcsUnit: string;
    loadError: string;
    updatedBy: string;
    deliveryHome: string;
    deliveryOffice: string;
    plusDelivery: string;
  };
  garments: Record<string, LocalizedGarmentText>;
}

export const SITE_COPY: Record<Locale, SiteCopy> = {
  fr: {
    metaTitle: "IVI — Mode Sport & Course Outdoor",
    navAria: "Navigation principale",
    navCampaign: "Campagne",
    navRail: "Le Rail",
    navCollection: "Collection",
    navClub: "Run Club",
    langSwitchAria: "Changer la langue",
    bagButton: "Panier",
    campaignEyebrow: "IVI Outdoor Sports · Drop 2026",
    campaignLine1: "TON ARMURE POUR",
    campaignLine2: "DOMINER LE TERRAIN",
    campaignSubtitle:
      "Coupes athlétiques, matières respirantes et protection coupe-vent pensées pour la route et le trail.",
    campaignCtaPrimary: "Découvrir le drop",
    campaignCtaSecondary: "Voir le rail 3D",
    heroEyebrow: "IVI Outdoor Sports · Course & Trail",
    heroHeading: "La Collection sur le Rail",
    heroCaption:
      "Survolez le rail pour faire pivoter chaque pièce, glissez le long de la barre ou cliquez pour une inspection complète.",
    heroCta: "Explorer le lookbook",
    railControlsAria: "Contrôles de présentation du rail",
    railBrandLine: "IVI Outdoor Sports",
    railSubLine: "Équipement Mosta Run Club & Trail",
    autoplayActive: "Défilement actif",
    autoplayPaused: "Défilement en pause",
    daylight: "Mode jour",
    evening: "Mode nuit",
    collectionEyebrow: "Lookbook · Course & Trail",
    collectionHeading: "Toute la Sélection Run Club",
    filterAria: "Filtrer la collection par catégorie",
    categoryAll: "Tout",
    categories: {
      "Run Tees": "T-shirts Course",
      Outerwear: "Coupe-vent",
    },
    viewBack: "Vue dos",
    viewFront: "Vue face",
    viewAuto: "Rotation",
    quickView: "Aperçu",
    sizeAriaPrefix: "Taille pour",
    addToBag: "Ajouter au panier",
    addedToBag: "Ajouté au panier",
    favoriteAdd: "Ajouter aux favoris",
    favoriteAdded: "Dans vos favoris",
    favoritesAria: "Favoris",
    footerTagline: "Outdoor Sports & Run Club",
    footerCopyright: "© 2026 IVI Outdoor Sports. Tous droits réservés.",
    backToRail: "Retour au rail",
    openBag: "Ouvrir le panier",
    replayIntro: "Revoir l’intro",
    introSkip: "Passer l’intro",
    introSubtitle: "Outdoor Sports",
    introTagline: "Édition Officielle · Mosta Run Club",
    railLabels: {
      front: "Face",
      back: "Dos",
      close: "Fermer",
      show: "Afficher",
    },
    currencySuffix: "DA",
    pdp: {
      dialogAria: "Fiche produit",
      closeAria: "Fermer la fiche produit",
      zoomAria: "Activer le zoom studio",
      zoomActive: "Zoom actif — déplacez le curseur",
      prevAria: "Angle précédent",
      nextAria: "Angle suivant",
      angleFront: "Face",
      angleBack: "Dos",
      angleSide: "Profil",
      angleSpin: "360°",
      spinHint: "Glissez pour faire tourner",
      colorwaysLabel: "Coloris disponibles",
      selectSize: "Sélectionner la taille",
      sizeGuide: "Guide des tailles",
      sizeGuideTitle: "Guide des tailles IVI (cm)",
      sizeCol: "Taille",
      chestCol: "Poitrine",
      lengthCol: "Longueur",
      deliveryTitle: "Livraison rapide & Retrait club",
      deliverySub: "Livraison à domicile ou au bureau · Échange sous 14 jours",
      promoNote: "Prix unique édition Run Club — 2000 DA.",
      specsTitle: "Détails techniques",
    },
    bag: {
      dialogAria: "Panier",
      title: "Panier IVI",
      piecesUnit: "pcs",
      closeAria: "Fermer le panier",
      orderLabel: "Commande",
      confirmedTitle: "Confirmée — Préparation en cours",
      confirmedBodyNamed: (name, city) =>
        `${name}, votre commande IVI Outdoor Sports est bien enregistrée${city ? ` pour ${city}` : ""}. Chaque pièce est vérifiée et soigneusement emballée.`,
      confirmedBodyAnon: (city) =>
        `Votre commande IVI Outdoor Sports est bien enregistrée${city ? ` pour ${city}` : ""}. Chaque pièce est vérifiée et soigneusement emballée.`,
      returnToRail: "Retour au rail",
      emptyTitle: "Votre panier est vide",
      emptyBody:
        "Inspectez les pièces directement sur le rail ou choisissez un modèle dans le lookbook.",
      sizeLabel: "Taille",
      decQtyAria: "Diminuer la quantité de",
      incQtyAria: "Augmenter la quantité de",
      removeAria: "Retirer",
      subtotal: "Sous-total",
      shipping: "Livraison",
      shippingFree: "Offerte",
      total: "Total",
      namePlaceholder: "Nom complet",
      emailPlaceholder: "E-mail",
      phonePlaceholder: "05XX XX XX XX",
      cityPlaceholder: "Wilaya / Ville",
      submitPrefix: "Valider la commande",
      submitting: "Enregistrement…",
      stockLimitError: (name, available) =>
        available <= 0
          ? `« ${name} » est en rupture de stock. Retirez-le du panier pour continuer.`
          : `Stock insuffisant pour « ${name} » (${available} disponible${available > 1 ? "s" : ""}).`,
      checkoutError: "Impossible d’enregistrer la commande. Vérifiez vos informations et réessayez.",
      discountLabel: "Réduction",
      sectionEyebrow: "Commande · IVI Outdoor Sports",
      backToShop: "Continuer vos achats",
      itemsHeading: "Votre sélection",
      deliveryHeading: "Informations de livraison",
      deliverySubtitle: "Sélectionnez votre wilaya et votre baladia dans la liste.",
      summaryHeading: "Récapitulatif",
      fullNameLabel: "Nom complet",
      phoneLabel: "Téléphone",
      wilayaLabel: "Wilaya",
      wilayaPlaceholder: "Choisissez votre wilaya",
      communeLabel: "Baladia / Commune",
      communePlaceholder: "Choisissez votre baladia",
      selectWilayaFirst: "Sélectionnez d’abord une wilaya",
      freeShippingHint: "Livraison offerte dès 6 000 DA d’achat.",
      freeShippingUnlocked: "Vous bénéficiez de la livraison offerte.",
      phoneError: "Veuillez saisir un numéro de téléphone valide (8 à 15 chiffres).",
      locationError: "Veuillez sélectionner votre wilaya et votre baladia.",
      orderCountLabel: (count) => `${count} article${count > 1 ? "s" : ""}`,
      codNote: "Paiement à la livraison · Échange sous 14 jours",
      confirmedPhoneLabel: "Téléphone",
      confirmedLocationLabel: "Livraison",
      confirmedNameLabel: "Client",
      deliveryTypeLabel: "Mode de livraison",
      deliveryHome: "À domicile",
      deliveryHomeSub: "Livré chez vous",
      deliveryOffice: "Au bureau",
      deliveryOfficeSub: "Stop desk / Agence",
      plusDeliverySuffix: "+ la livraison",
      shippingOnDeliveryNote: "Calculée selon la wilaya et le mode choisi.",
      confirmedDeliveryTypeLabel: "Mode",
    },
    stock: {
      outOfStock: "Rupture de stock",
      lowStock: (count) => `Plus que ${count} en stock`,
      inStock: (count) => `${count} en stock`,
      soldOutShort: "Épuisé",
    },
    admin: {
      loginTitle: "Accès Administrateur",
      loginSub: "Choisissez votre profil et saisissez le mot de passe.",
      selectProfile: "Profil administrateur",
      passwordLabel: "Mot de passe",
      passwordPlaceholder: "Entrez le mot de passe",
      submitLogin: "Ouvrir le tableau de bord",
      loggingIn: "Vérification…",
      wrongPassword: "Mot de passe incorrect.",
      tooManyAttempts: "Trop de tentatives. Patientez une minute.",
      loginError: "Connexion impossible. Réessayez.",
      cancel: "Fermer",
      title: "Admin IVI",
      subtitle: "Gestion du stock, des prix, des réductions et des commandes",
      connectedAs: "Connecté :",
      synced: "Synchronisé en direct avec la boutique",
      refresh: "Actualiser",
      logout: "Déconnexion",
      close: "Fermer",
      tabProducts: "Articles & Stock",
      tabOrders: "Commandes",
      kpiRevenue: "Chiffre d’affaires",
      kpiProfit: "Bénéfice net estimé",
      kpiOrders: "Commandes reçues",
      kpiOrdersPending: (n) => `${n} en attente`,
      kpiStock: "Unités en stock",
      kpiStockAlerts: (out, low) => `${out} épuisé · ${low} faible`,
      buyingPrice: "Prix d’achat (DA)",
      sellingPrice: "Prix de vente (DA)",
      discountPercent: "Réduction (%)",
      finalPrice: "Prix affiché boutique",
      marginUnit: "Marge / pièce",
      quantity: "Quantité",
      basePrice: "Prix de base",
      reductionApplied: "Réduction active",
      noReduction: "Aucune réduction",
      stockAlertOut: "Rupture",
      stockAlertLow: "Stock bas",
      stockHealthy: "En stock",
      save: "Enregistrer",
      saving: "Sauvegarde…",
      saved: "Enregistré",
      saveError: "Erreur lors de la sauvegarde.",
      noOrders: "Aucune commande reçue",
      noOrdersSub: "Les nouvelles commandes validées depuis la boutique apparaîtront ici automatiquement.",
      orderRef: "Réf",
      customer: "Client",
      items: "Articles",
      total: "Total",
      profit: "Bénéfice",
      status: "Statut",
      statusPending: "En attente",
      statusConfirmed: "Confirmée",
      statusShipped: "Expédiée",
      statusDelivered: "Livrée",
      statusCancelled: "Annulée",
      deleteOrder: "Supprimer",
      confirmDelete: "Confirmer",
      cancelAction: "Annuler",
      stockRestoreError: "Stock insuffisant pour réouvrir cette commande annulée.",
      shippingLabel: "Livraison",
      freeLabel: "Offerte",
      pcsUnit: "pcs",
      loadError: "Impossible de charger les données admin.",
      updatedBy: "Modifié par",
      deliveryHome: "À domicile",
      deliveryOffice: "Au bureau",
      plusDelivery: "+ la livraison",
    },
    garments: {
      "mosta-run-club-tee-white": {
        name: "T-shirt Mosta Run Club — Blanc",
        description:
          "T-shirt de course blanc en coton biologique épais, blason poitrine et grand motif Mosta Run Club au dos.",
        fabricOrigin: "Entraînement Club",
        details: [
          "Coton biologique 290 gsm",
          "Sérigraphie face et dos",
          "Coupe athlétique ample",
          "IVI Outdoor Sports",
        ],
      },
      "mosta-run-club-tee-black": {
        name: "T-shirt Mosta Run Club — Noir",
        description:
          "T-shirt de course noir profond en coton biologique, emblème bleu électrique devant et signature Mosta Run Club au dos.",
        fabricOrigin: "Entraînement Club",
        details: [
          "Coton biologique 290 gsm",
          "Sérigraphie face et dos",
          "Coupe athlétique ample",
          "IVI Outdoor Sports",
        ],
      },
      "mosta-run-club-tee-white-pink": {
        name: "T-shirt Mosta Run Club — Blanc / Rose",
        description:
          "T-shirt blanc en coton biologique épais rehaussé du blason rose néon devant et de l’imprimé Mosta Run Club au dos.",
        fabricOrigin: "Entraînement Club",
        details: [
          "Coton biologique 290 gsm",
          "Imprimé rose face et dos",
          "Coupe athlétique ample",
          "IVI Outdoor Sports",
        ],
      },
      "mosta-run-club-tee-red": {
        name: "T-shirt Mosta Run Club — Rouge Marathon",
        description:
          "Maillot technique rouge carmin dédié au Marathon de Mostaganem, blason blanc net et typographie dorsale affirmée.",
        fabricOrigin: "Jour de Course",
        details: [
          "Jersey technique séchage rapide",
          "Blason Marathon de Mostaganem",
          "Maille respirante anti-humidité",
          "Coupe athlétique",
        ],
      },
      "mosta-run-club-tee-yellow": {
        name: "T-shirt Mosta Run Club — Jaune Montpellier",
        description:
          "T-shirt technique jaune haute visibilité avec écusson Montpellier Run sur la poitrine et imprimé Mosta Run Club patiné au dos.",
        fabricOrigin: "Route Haute Visibilité",
        details: [
          "Jersey technique séchage rapide",
          "Écusson Montpellier Run",
          "Teinte haute visibilité",
          "Coupe athlétique",
        ],
      },
      "mosta-run-club-windbreaker-lime": {
        name: "Veste Coupe-vent Running — Volt",
        description:
          "Coupe-vent à capuche ultraléger et déperlant avec poignets élastiqués, écusson Montpellier Run et imprimé Mosta Run Club au dos.",
        fabricOrigin: "Trail Toutes Saisons",
        details: [
          "Nylon ripstop coupe-vent",
          "Capuche tempête compacte",
          "Zip intégral",
          "Poignets élastiqués",
        ],
      },
    },
  },
  ar: {
    metaTitle: "IVI — أزياء الرياضة والجري في الهواء الطلق",
    navAria: "التنقل الرئيسي",
    navCampaign: "الحملة",
    navRail: "العارضة",
    navCollection: "التشكيلة",
    navClub: "نادي الجري",
    langSwitchAria: "تغيير اللغة",
    bagButton: "السلة",
    campaignEyebrow: "IVI للرياضات الخارجية · إصدار 2026",
    campaignLine1: "درعك الرياضي",
    campaignLine2: "للسيطرة على الميدان",
    campaignSubtitle:
      "قصات رياضية، أقمشة مسامية وحماية من الرياح مصممة للجري على الطرقات والتريل.",
    campaignCtaPrimary: "اكتشف الإصدار",
    campaignCtaSecondary: "شاهد العارضة 3D",
    heroEyebrow: "IVI للرياضات الخارجية · الجري والتريل",
    heroHeading: "التشكيلة على العارضة",
    heroCaption:
      "مرّر فوق العارضة لاستدارة كل قطعة، اسحبها على طول القضيب، أو انقر لمعاينة كاملة.",
    heroCta: "استكشف التشكيلة",
    railControlsAria: "أدوات عرض العارضة",
    railBrandLine: "IVI للرياضات الخارجية",
    railSubLine: "أزياء نادي Mosta Run Club والتريل",
    autoplayActive: "التدوير التلقائي مفعل",
    autoplayPaused: "التدوير التلقائي متوقف",
    daylight: "الوضع النهاري",
    evening: "الوضع الليلي",
    collectionEyebrow: "عرض خاص · الجري والتريل",
    collectionHeading: "تشكيلة نادي الجري الكاملة",
    filterAria: "تصفية التشكيلة حسب الفئة",
    categoryAll: "الكل",
    categories: {
      "Run Tees": "تيشرتات الجري",
      Outerwear: "سترات خفيفة",
    },
    viewBack: "عرض الخلف",
    viewFront: "عرض الأمام",
    viewAuto: "تدوير تلقائي",
    quickView: "معاينة",
    sizeAriaPrefix: "المقاس لـ",
    addToBag: "أضف للسلة",
    addedToBag: "تمت الإضافة",
    favoriteAdd: "أضف للمفضلة",
    favoriteAdded: "في المفضلة",
    favoritesAria: "المفضلة",
    footerTagline: "الرياضات الخارجية ونادي الجري",
    footerCopyright: "© 2026 IVI للرياضات الخارجية. جميع الحقوق محفوظة.",
    backToRail: "العودة للعارضة",
    openBag: "فتح السلة",
    replayIntro: "إعادة المقدمة",
    introSkip: "تخطي المقدمة",
    introSubtitle: "الرياضات الخارجية",
    introTagline: "الإصدار الرسمي · نادي Mosta Run Club",
    railLabels: {
      front: "الأمام",
      back: "الخلف",
      close: "إغلاق",
      show: "عرض",
    },
    currencySuffix: "دج",
    pdp: {
      dialogAria: "تفاصيل المنتج",
      closeAria: "إغلاق تفاصيل المنتج",
      zoomAria: "تفعيل التكبير",
      zoomActive: "التكبير مفعل — حرك المؤشر",
      prevAria: "الزاوية السابقة",
      nextAria: "الزاوية التالية",
      angleFront: "الأمام",
      angleBack: "الخلف",
      angleSide: "الجانب",
      angleSpin: "360°",
      spinHint: "اسحب للتدوير",
      colorwaysLabel: "الألوان المتوفرة",
      selectSize: "اختر المقاس",
      sizeGuide: "دليل المقاسات",
      sizeGuideTitle: "دليل مقاسات IVI (سم)",
      sizeCol: "المقاس",
      chestCol: "الصدر",
      lengthCol: "الطول",
      deliveryTitle: "توصيل سريع واستلام من النادي",
      deliverySub: "توصيل إلى المنزل أو المكتب · استبدال خلال 14 يوماً",
      promoNote: "سعر موحد لإصدار نادي الجري — 2000 دج.",
      specsTitle: "التفاصيل التقنية",
    },
    bag: {
      dialogAria: "سلة التسوق",
      title: "سلة IVI",
      piecesUnit: "قطع",
      closeAria: "إغلاق السلة",
      orderLabel: "طلب رقم",
      confirmedTitle: "تم التأكيد — جاري التجهيز",
      confirmedBodyNamed: (name, city) =>
        `${name}، تم تسجيل طلبك من IVI للرياضات الخارجية${city ? ` إلى ${city}` : ""}. يتم فحص كل قطعة وتغليفها بعناية قبل الشحن.`,
      confirmedBodyAnon: (city) =>
        `تم تسجيل طلبك من IVI للرياضات الخارجية${city ? ` إلى ${city}` : ""}. يتم فحص كل قطعة وتغليفها بعناية قبل الشحن.`,
      returnToRail: "العودة للعارضة",
      emptyTitle: "سلتك فارغة حالياً",
      emptyBody: "استعرض القطع مباشرة على العارضة أو اختر مقاسك من التشكيلة بالأسفل.",
      sizeLabel: "المقاس",
      decQtyAria: "تقليل الكمية لـ",
      incQtyAria: "زيادة الكمية لـ",
      removeAria: "حذف",
      subtotal: "المجموع الفرعي",
      shipping: "التوصيل",
      shippingFree: "مجاني",
      total: "المجموع الكلي",
      namePlaceholder: "الاسم الكامل",
      emailPlaceholder: "البريد الإلكتروني",
      phonePlaceholder: "05XX XX XX XX",
      cityPlaceholder: "الولاية / المدينة",
      submitPrefix: "تأكيد الطلب",
      submitting: "جاري التسجيل…",
      stockLimitError: (name, available) =>
        available <= 0
          ? `نفذ المخزون لـ « ${name} ». يرجى حذفه من السلة للمتابعة.`
          : `الكمية غير متوفرة لـ « ${name} » (المتبقي: ${available}).`,
      checkoutError: "تعذر تسجيل الطلب. تحقق من البيانات وحاول مرة أخرى.",
      discountLabel: "تخفيض",
      sectionEyebrow: "الطلب · IVI للرياضات الخارجية",
      backToShop: "متابعة التسوق",
      itemsHeading: "المنتجات المختارة",
      deliveryHeading: "معلومات التوصيل",
      deliverySubtitle: "اختر ولايتك وبلديتك من القائمة.",
      summaryHeading: "ملخص الطلب",
      fullNameLabel: "الاسم الكامل",
      phoneLabel: "رقم الهاتف",
      wilayaLabel: "الولاية",
      wilayaPlaceholder: "اختر ولايتك",
      communeLabel: "البلدية",
      communePlaceholder: "اختر بلديتك",
      selectWilayaFirst: "اختر الولاية أولاً",
      freeShippingHint: "توصيل مجاني ابتداءً من 6000 دج.",
      freeShippingUnlocked: "أنت مؤهل للتوصيل المجاني.",
      phoneError: "يرجى إدخال رقم هاتف صحيح (من 8 إلى 15 رقماً).",
      locationError: "يرجى اختيار الولاية والبلدية.",
      orderCountLabel: (count) => `${count} ${count > 1 ? "قطع" : "قطعة"}`,
      codNote: "الدفع عند الاستلام · استبدال خلال 14 يوماً",
      confirmedPhoneLabel: "الهاتف",
      confirmedLocationLabel: "التوصيل إلى",
      confirmedNameLabel: "الزبون",
      deliveryTypeLabel: "طريقة التوصيل",
      deliveryHome: "إلى المنزل",
      deliveryHomeSub: "توصيل حتى باب المنزل",
      deliveryOffice: "إلى المكتب",
      deliveryOfficeSub: "استلام من المكتب / الوكالة",
      plusDeliverySuffix: "+ التوصيل",
      shippingOnDeliveryNote: "يتم تحديد سعر التوصيل حسب الولاية والطريقة المختارة.",
      confirmedDeliveryTypeLabel: "الطريقة",
    },
    stock: {
      outOfStock: "نفذ المخزون",
      lowStock: (count) => `بقي ${count} فقط في المخزون`,
      inStock: (count) => `متوفر (${count})`,
      soldOutShort: "نفذ",
    },
    admin: {
      loginTitle: "دخول الإدارة",
      loginSub: "اختر الحساب وأدخل كلمة المرور للمتابعة.",
      selectProfile: "حساب المشرف",
      passwordLabel: "كلمة المرور",
      passwordPlaceholder: "أدخل كلمة المرور",
      submitLogin: "دخول لوحة التحكم",
      loggingIn: "جاري التحقق…",
      wrongPassword: "كلمة المرور غير صحيحة.",
      tooManyAttempts: "محاولات كثيرة. انتظر دقيقة ثم حاول مجدداً.",
      loginError: "تعذر تسجيل الدخول. حاول مرة أخرى.",
      cancel: "إغلاق",
      title: "إدارة IVI",
      subtitle: "إدارة المخزون، الأسعار، التخفيضات والطلبات المستلمة",
      connectedAs: "الحساب:",
      synced: "متزامن مباشرة مع المتجر",
      refresh: "تحديث",
      logout: "خروج",
      close: "إغلاق",
      tabProducts: "المنتجات والمخزون",
      tabOrders: "الطلبات",
      kpiRevenue: "رقم الأعمال",
      kpiProfit: "صافي الربح المقدر",
      kpiOrders: "الطلبات المستلمة",
      kpiOrdersPending: (n) => `${n} قيد الانتظار`,
      kpiStock: "القطع المتوفرة",
      kpiStockAlerts: (out, low) => `${out} نفذ · ${low} منخفض`,
      buyingPrice: "سعر الشراء (دج)",
      sellingPrice: "سعر البيع (دج)",
      discountPercent: "التخفيض (%)",
      finalPrice: "السعر في المتجر",
      marginUnit: "الربح / قطعة",
      quantity: "الكمية",
      basePrice: "السعر الأصلي",
      reductionApplied: "تخفيض مفعل",
      noReduction: "بدون تخفيض",
      stockAlertOut: "نفذ",
      stockAlertLow: "مخزون منخفض",
      stockHealthy: "متوفر",
      save: "حفظ",
      saving: "جاري الحفظ…",
      saved: "تم الحفظ",
      saveError: "حدث خطأ أثناء الحفظ.",
      noOrders: "لا توجد طلبات مستلمة بعد",
      noOrdersSub: "الطلبات المؤكدة من المتجر ستظهر هنا تلقائياً.",
      orderRef: "المرجع",
      customer: "الزبون",
      items: "المنتجات",
      total: "المجموع",
      profit: "الربح",
      status: "الحالة",
      statusPending: "قيد الانتظار",
      statusConfirmed: "مؤكد",
      statusShipped: "تم الشحن",
      statusDelivered: "تم التسليم",
      statusCancelled: "ملغى",
      deleteOrder: "حذف",
      confirmDelete: "تأكيد",
      cancelAction: "إلغاء",
      stockRestoreError: "المخزون غير كافٍ لإعادة فتح هذا الطلب الملغى.",
      shippingLabel: "التوصيل",
      freeLabel: "مجاني",
      pcsUnit: "قطع",
      loadError: "تعذر تحميل بيانات لوحة التحكم.",
      updatedBy: "آخر تعديل بواسطة",
      deliveryHome: "إلى المنزل",
      deliveryOffice: "إلى المكتب",
      plusDelivery: "+ التوصيل",
    },
    garments: {
      "mosta-run-club-tee-white": {
        name: "تيشرت Mosta Run Club — أبيض",
        description:
          "تيشرت جري أبيض من القطن العضوي الثقيل، بشعار على الصدر وطباعة بارزة لـ Mosta Run Club في الخلف.",
        fabricOrigin: "تدريبات النادي",
        details: [
          "قطن عضوي 290 gsm",
          "طباعة أمامية وخلفية",
          "قصة رياضية مريحة",
          "IVI للرياضات الخارجية",
        ],
      },
      "mosta-run-club-tee-black": {
        name: "تيشرت Mosta Run Club — أسود",
        description:
          "تيشرت جري أسود داكن من القطن العضوي، بشعار أزرق لامع في الأمام وتوقيع Mosta Run Club في الخلف.",
        fabricOrigin: "تدريبات النادي",
        details: [
          "قطن عضوي 290 gsm",
          "طباعة أمامية وخلفية",
          "قصة رياضية مريحة",
          "IVI للرياضات الخارجية",
        ],
      },
      "mosta-run-club-tee-white-pink": {
        name: "تيشرت Mosta Run Club — أبيض / وردي",
        description:
          "تيشرت أبيض من القطن العضوي الثقيل مزين بشعار وردي ساطع في الأمام وطباعة Mosta Run Club في الخلف.",
        fabricOrigin: "تدريبات النادي",
        details: [
          "قطن عضوي 290 gsm",
          "طباعة وردية أمامية وخلفية",
          "قصة رياضية مريحة",
          "IVI للرياضات الخارجية",
        ],
      },
      "mosta-run-club-tee-red": {
        name: "تيشرت Mosta Run Club — أحمر ماراثون",
        description:
          "تيشرت تقني باللون الأحمر القرمزي خاص بماراثون مستغانم، بشعار أبيض أنيق وطباعة خلفية جريئة.",
        fabricOrigin: "يوم السباق",
        details: [
          "نسيج تقني سريع الجفاف",
          "شعار ماراثون مستغانم",
          "تهوية ومقاومة للرطوبة",
          "قصة رياضية",
        ],
      },
      "mosta-run-club-tee-yellow": {
        name: "تيشرت Mosta Run Club — أصفر مونبلييه",
        description:
          "تيشرت تقني أصفر عالي الوضوح مع شعار Montpellier Run على الصدر وطباعة Mosta Run Club في الخلف.",
        fabricOrigin: "جري عالي الوضوح",
        details: [
          "نسيج تقني سريع الجفاف",
          "شعار Montpellier Run",
          "لون عالي الوضوح",
          "قصة رياضية",
        ],
      },
      "mosta-run-club-windbreaker-lime": {
        name: "سترة الجري الواقية من الرياح — فولت",
        description:
          "سترة خفيفة جداً ومقاومة للماء بغطاء رأس وأساور مطاطية، مع شعار Montpellier Run وطباعة Mosta Run Club.",
        fabricOrigin: "تريل لجميع الفصول",
        details: [
          "نايلون ريبستوب مقاوم للرياح",
          "غطاء رأس عملي",
          "سحاب أمامي كامل",
          "أساور مطاطية",
        ],
      },
    },
  },
};

export function formatLocalizedPrice(price: number, currency: "USD" | "DA" = "DA", locale: Locale = "fr"): string {
  if (currency === "DA") {
    return locale === "ar" ? `${price} دج` : `${price} DA`;
  }
  return `$${price.toLocaleString()}`;
}
