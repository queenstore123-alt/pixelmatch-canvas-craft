import { commerceFr, type CommerceDict } from "./commerce.fr";
import type { CategorySlug, ColorKey, ProductCondition } from "@/types/product";

export interface Dictionary {
  commerce: CommerceDict;
  langName: string;
  common: {
    currency: string;
    seeAll: string;
    backHome: string;
    comingSoon: string;
    notProvided: string;
    explore: string;
    close: string;
    home: string;
    units: { gb: string; tb: string };
  };
  brand: { tagline: string; announcement: string };
  nav: {
    home: string;
    shop: string;
    brands: string;
    categories: string;
    about: string;
    contact: string;
    wishlist: string;
    cart: string;
    account: string;
    login: string;
    search: string;
    searchPlaceholder: string;
    menu: string;
    language: string;
  };
  backend: {
    badge: string;
    auth: string;
    orders: string;
    newsletter: string;
    contact: string;
    reviews: string;
    whatsapp: string;
  };
  empty: {
    inventoryTitle: string;
    inventoryText: string;
    sectionText: string;
  };
  home: {
    hero: {
      eyebrow: string;
      title: string;
      titleAccent: string;
      subtitle: string;
      ctaShop: string;
      ctaBrands: string;
      badges: string[];
    };
    featured: { eyebrow: string; title: string };
    newArrivals: { eyebrow: string; title: string };
    bestSellers: { eyebrow: string; title: string };
    offers: { eyebrow: string; title: string; text: string; cta: string };
    brands: { eyebrow: string; title: string };
    categories: { eyebrow: string; title: string };
    why: { eyebrow: string; title: string; items: { title: string; text: string }[] };
    delivery: {
      eyebrow: string;
      title: string;
      text: string;
      steps: { title: string; text: string }[];
      note: string;
      cta: string;
    };
    testimonials: { eyebrow: string; title: string; emptyTitle: string; emptyText: string };
    whatsapp: { eyebrow: string; title: string; text: string; cta: string };
    newsletter: { eyebrow: string; title: string; text: string; placeholder: string; cta: string };
  };
  product: {
    conditions: Record<ProductCondition, string>;
    inStock: string;
    lowStock: (n: number) => string;
    outOfStock: string;
    addToCart: string;
    addedToCart: string;
    addToWishlist: string;
    inWishlist: string;
    addedToWishlist: string;
    removedFromWishlist: string;
    whatsappInquiry: string;
    whatsappMessage: (name: string) => string;
    quantity: string;
    storage: string;
    color: string;
    brand: string;
    condition: string;
    availability: string;
    specs: string;
    noSpecs: string;
    description: string;
    reviews: string;
    noReviewsTitle: string;
    noReviewsText: string;
    off: string;
    oldPrice: string;
    notFoundTitle: string;
    notFoundText: string;
    view: string;
    writeReview: string;
    reviewEligibility: string;
    reviewSignIn: string;
    ratingLabel: string;
    commentLabel: string;
    submitReview: string;
    reviewSubmitted: string;
    reviewError: string;
  };
  shop: {
    eyebrow: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filters: string;
    brand: string;
    category: string;
    price: string;
    min: string;
    max: string;
    storage: string;
    color: string;
    allBrands: string;
    allCategories: string;
    sort: string;
    sortOptions: { newest: string; priceAsc: string; priceDesc: string; popular: string };
    reset: string;
    results: (n: number) => string;
    noMatchTitle: string;
    noMatchText: string;
    loadMore: string;
    showResults: string;
  };
  categories: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: Record<CategorySlug, { name: string; text: string }>;
  };
  brandsPage: { eyebrow: string; title: string; subtitle: string; explore: string };
  colors: Record<ColorKey, string>;
  wishlist: { title: string; subtitle: string; emptyTitle: string; emptyText: string; remove: string };
  cart: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyText: string;
    summary: string;
    subtotal: string;
    delivery: string;
    deliveryTbd: string;
    total: string;
    checkout: string;
    remove: string;
    continue: string;
    items: (n: number) => string;
  };
  checkout: {
    title: string;
    subtitle: string;
    contact: string;
    shipping: string;
    payment: string;
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    governorate: string;
    postalCode: string;
    notes: string;
    paymentPending: string;
    placeOrder: string;
    emptyCart: string;
  };
  auth: {
    email: string;
    password: string;
    confirmPassword: string;
    fullName: string;
    phone: string;
    optional: string;
    passwordHint: string;
    or: string;
    google: string;
    wait: string;
    login: { title: string; subtitle: string; submit: string; noAccount: string; register: string; forgot: string };
    register: {
      title: string;
      subtitle: string;
      submit: string;
      hasAccount: string;
      login: string;
      checkEmailTitle: string;
      checkEmailText: (email: string) => string;
    };
    forgot: { title: string; subtitle: string; submit: string; back: string; sentTitle: string; sentText: string };
    reset: {
      title: string;
      subtitle: string;
      submit: string;
      success: string;
      checking: string;
      invalidTitle: string;
      invalidText: string;
      requestNew: string;
    };
    errors: {
      required: string;
      invalidEmail: string;
      nameTooShort: string;
      passwordTooShort: string;
      passwordMismatch: string;
      invalidCredentials: string;
      emailNotConfirmed: string;
      emailTaken: string;
      weakPassword: string;
      rateLimited: string;
      generic: string;
    };
  };
  account: {
    title: string;
    subtitle: string;
    signedOutTitle: string;
    signedOutText: string;
    login: string;
    sections: { title: string; text: string }[];
    hello: (name: string) => string;
    loading: string;
    loadError: string;
    profileTitle: string;
    profileSaved: string;
    save: string;
    ordersTitle: string;
    ordersEmptyTitle: string;
    ordersEmptyText: string;
    orderNumber: string;
    orderDate: string;
    orderTotal: string;
    orderStatus: Record<"pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded", string>;
    firstPasswordTitle: string;
    firstPasswordHint: string;
    passwordTitle: string;
    currentPassword: string;
    newPassword: string;
    passwordUpdated: string;
    wrongCurrentPassword: string;
    signOut: string;
    adminLink: string;
  };
  admin: {
    title: string;
    subtitle: string;
    note: string;
    stats: { products: string; orders: string; customers: string; messages: string };
    recentMessages: string;
    noMessages: string;
    notifications: string;
    noNotifications: string;
    ordersChart: string;
    last14Days: string;
    revenueChart: string;
    revenueHint: string;
    markRead: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    phone: string;
    email: string;
    whatsapp: string;
    address: string;
    hours: string;
    formTitle: string;
    name: string;
    message: string;
    submit: string;
    sending: string;
    sentTitle: string;
    sentText: string;
    sendAnother: string;
    errors: { rateLimited: string; invalid: string; generic: string };
  };
  about: {
    eyebrow: string;
    title: string;
    subtitle: string;
    paragraphs: string[];
    values: { title: string; text: string }[];
    cta: string;
  };
  legal: {
    pendingTitle: string;
    pendingText: string;
    topicsTitle: string;
    privacy: { title: string; subtitle: string; topics: string[] };
    terms: { title: string; subtitle: string; topics: string[] };
    delivery: { title: string; subtitle: string; topics: string[] };
  };
  footer: {
    about: string;
    shop: string;
    help: string;
    contact: string;
    rights: string;
    follow: string;
  };
  notFound: { title: string; text: string };
}

export const fr: Dictionary = {
  commerce: commerceFr,
  langName: "Français",
  common: {
    currency: "DT",
    seeAll: "Tout voir",
    backHome: "Retour à l'accueil",
    comingSoon: "Bientôt disponible",
    notProvided: "Information bientôt disponible",
    explore: "Découvrir",
    close: "Fermer",
    home: "Accueil",
    units: { gb: "Go", tb: "To" },
  },
  brand: {
    tagline: "Smartphones reconditionnés & d'occasion",
    announcement: "Smartphones reconditionnés et d'occasion — sélectionnés avec exigence",
  },
  nav: {
    home: "Accueil",
    shop: "Boutique",
    brands: "Marques",
    categories: "Catégories",
    about: "À propos",
    contact: "Contact",
    wishlist: "Favoris",
    cart: "Panier",
    account: "Mon compte",
    login: "Connexion",
    search: "Rechercher",
    searchPlaceholder: "Rechercher un smartphone…",
    menu: "Menu",
    language: "Langue",
  },
  backend: {
    badge: "Bientôt disponible",
    auth: "Les comptes clients seront activés très prochainement. La connexion et l'inscription ne sont pas encore disponibles.",
    orders: "Les commandes en ligne ne sont pas encore ouvertes. Elles seront activées très prochainement.",
    newsletter: "L'inscription à la newsletter sera ouverte prochainement.",
    contact: "Le formulaire de contact sera activé prochainement.",
    reviews: "Les avis clients seront ouverts dès l'activation des commandes.",
    whatsapp: "Le numéro WhatsApp de la boutique sera communiqué prochainement.",
  },
  empty: {
    inventoryTitle: "Notre collection arrive bientôt",
    inventoryText: "Nous préparons une sélection de smartphones contrôlés. Les produits apparaîtront ici dès leur mise en ligne.",
    sectionText: "Les produits apparaîtront ici dès leur mise en ligne.",
  },
  home: {
    hero: {
      eyebrow: "Queen Store · Tunisie",
      title: "Le smartphone premium,",
      titleAccent: "à sa juste valeur.",
      subtitle:
        "Des smartphones reconditionnés et d'occasion, sélectionnés avec soin pour offrir une expérience haut de gamme à un prix raisonné.",
      ctaShop: "Explorer la boutique",
      ctaBrands: "Voir les marques",
      badges: ["Reconditionnés", "Occasion", "Comme neufs"],
    },
    featured: { eyebrow: "Sélection", title: "Smartphones à la une" },
    newArrivals: { eyebrow: "Nouveautés", title: "Derniers arrivages" },
    bestSellers: { eyebrow: "Populaires", title: "Meilleures ventes" },
    offers: {
      eyebrow: "Offres spéciales",
      title: "Des prix d'exception, en édition limitée.",
      text: "Les offres du moment seront publiées ici. Revenez bientôt pour découvrir nos meilleures affaires.",
      cta: "Voir la boutique",
    },
    brands: { eyebrow: "Marques", title: "Marques populaires" },
    categories: { eyebrow: "Catégories", title: "Trouvez l'appareil qui vous ressemble" },
    why: {
      eyebrow: "Pourquoi Queen Store",
      title: "L'exigence d'une boutique premium",
      items: [
        { title: "Appareils sélectionnés", text: "Chaque smartphone est choisi avec attention avant d'être proposé." },
        { title: "État transparent", text: "L'état de chaque appareil est clairement indiqué sur sa fiche produit." },
        { title: "Conseil personnalisé", text: "Une équipe à votre écoute pour vous aider à choisir le bon modèle." },
        { title: "Prix en dinars", text: "Des prix affichés clairement en dinar tunisien, sans surprise." },
      ],
    },
    delivery: {
      eyebrow: "Livraison",
      title: "De notre boutique jusqu'à vous",
      text: "Un parcours simple, de la commande à la réception de votre smartphone.",
      steps: [
        { title: "Commande", text: "Choisissez votre smartphone et validez votre commande." },
        { title: "Préparation", text: "Votre appareil est vérifié et soigneusement emballé." },
        { title: "Réception", text: "Votre commande vous est livrée à l'adresse indiquée." },
      ],
      note: "Les zones, délais et frais de livraison seront précisés prochainement.",
      cta: "Politique de livraison",
    },
    testimonials: {
      eyebrow: "Avis clients",
      title: "Ils nous font confiance",
      emptyTitle: "Aucun avis pour le moment",
      emptyText: "Les avis vérifiés de nos clients apparaîtront ici après leurs premières commandes.",
    },
    whatsapp: {
      eyebrow: "WhatsApp",
      title: "Une question ? Parlons-en.",
      text: "Disponibilité, état d'un appareil, conseils : échangez directement avec notre équipe sur WhatsApp.",
      cta: "Écrire sur WhatsApp",
    },
    newsletter: {
      eyebrow: "Newsletter",
      title: "Soyez les premiers informés",
      text: "Nouveaux arrivages et offres exclusives, directement dans votre boîte mail.",
      placeholder: "Votre adresse e-mail",
      cta: "S'inscrire",
    },
  },
  product: {
    conditions: {
      like_new: "Comme neuf",
      excellent: "Excellent état",
      good: "Bon état",
      fair: "État correct",
    },
    inStock: "En stock",
    lowStock: (n) => `Plus que ${n} en stock`,
    outOfStock: "Rupture de stock",
    addToCart: "Ajouter au panier",
    addedToCart: "Ajouté au panier",
    addToWishlist: "Ajouter aux favoris",
    inWishlist: "Dans vos favoris",
    addedToWishlist: "Ajouté aux favoris",
    removedFromWishlist: "Retiré des favoris",
    whatsappInquiry: "Demander sur WhatsApp",
    whatsappMessage: (name) => `Bonjour Queen Store, je suis intéressé(e) par : ${name}`,
    quantity: "Quantité",
    storage: "Stockage",
    color: "Couleur",
    brand: "Marque",
    condition: "État",
    availability: "Disponibilité",
    specs: "Caractéristiques",
    noSpecs: "Les caractéristiques détaillées seront ajoutées prochainement.",
    description: "Description",
    reviews: "Avis clients",
    noReviewsTitle: "Aucun avis pour ce produit",
    noReviewsText: "Les avis seront ouverts aux clients ayant acheté ce produit.",
    off: "de remise",
    oldPrice: "Ancien prix",
    notFoundTitle: "Produit introuvable",
    notFoundText: "Ce produit n'existe pas ou n'est plus disponible. Découvrez le reste de notre boutique.",
    view: "Voir le produit",
    writeReview: "Donner votre avis",
    reviewEligibility: "Seuls les clients ayant reçu ce produit peuvent laisser un avis.",
    reviewSignIn: "Connectez-vous pour donner votre avis sur un produit reçu.",
    ratingLabel: "Votre note",
    commentLabel: "Votre commentaire",
    submitReview: "Publier mon avis",
    reviewSubmitted: "Merci ! Votre avis sera visible après validation.",
    reviewError: "Votre avis n'a pas pu être envoyé. Réessayez plus tard.",
  },
  shop: {
    eyebrow: "Boutique",
    title: "Tous nos smartphones",
    subtitle: "Reconditionnés, d'occasion ou comme neufs — trouvez le modèle idéal.",
    searchPlaceholder: "Rechercher un modèle, une marque…",
    filters: "Filtres",
    brand: "Marque",
    category: "Catégorie",
    price: "Prix (DT)",
    min: "Min",
    max: "Max",
    storage: "Stockage",
    color: "Couleur",
    allBrands: "Toutes les marques",
    allCategories: "Toutes les catégories",
    sort: "Trier par",
    sortOptions: {
      newest: "Nouveautés",
      priceAsc: "Prix croissant",
      priceDesc: "Prix décroissant",
      popular: "Meilleures ventes",
    },
    reset: "Réinitialiser",
    results: (n) => (n > 1 ? `${n} produits` : `${n} produit`),
    noMatchTitle: "Aucun produit ne correspond",
    noMatchText: "Essayez d'ajuster vos filtres ou votre recherche.",
    loadMore: "Afficher plus",
    showResults: "Voir les résultats",
  },
  categories: {
    eyebrow: "Catégories",
    title: "Parcourir par catégorie",
    subtitle: "Choisissez selon l'état de l'appareil ou votre budget.",
    items: {
      refurbished: { name: "Reconditionnés", text: "Remis en état et contrôlés." },
      used: { name: "Occasion", text: "Appareils de seconde main." },
      "like-new": { name: "Comme neufs", text: "Quasiment aucune trace d'usage." },
      premium: { name: "Haut de gamme", text: "Les modèles phares des marques." },
      budget: { name: "Petit budget", text: "Le meilleur rapport qualité-prix." },
    },
  },
  brandsPage: {
    eyebrow: "Marques",
    title: "Nos marques",
    subtitle: "Parcourez notre sélection par marque.",
    explore: "Voir les modèles",
  },
  colors: {
    black: "Noir",
    white: "Blanc",
    silver: "Argent",
    gold: "Or",
    blue: "Bleu",
    green: "Vert",
    purple: "Violet",
    red: "Rouge",
    pink: "Rose",
    titanium: "Titane",
  },
  wishlist: {
    title: "Mes favoris",
    subtitle: "Les smartphones que vous avez mis de côté.",
    emptyTitle: "Votre liste de favoris est vide",
    emptyText: "Ajoutez des smartphones à vos favoris pour les retrouver facilement.",
    remove: "Retirer",
  },
  cart: {
    title: "Mon panier",
    subtitle: "Vérifiez vos articles avant de passer commande.",
    emptyTitle: "Votre panier est vide",
    emptyText: "Parcourez la boutique et ajoutez le smartphone de vos rêves.",
    summary: "Récapitulatif",
    subtotal: "Sous-total",
    delivery: "Livraison",
    deliveryTbd: "Calculée à la commande",
    total: "Total",
    checkout: "Passer commande",
    remove: "Retirer",
    continue: "Continuer mes achats",
    items: (n) => (n > 1 ? `${n} articles` : `${n} article`),
  },
  checkout: {
    title: "Commande",
    subtitle: "Renseignez vos informations de livraison.",
    contact: "Coordonnées",
    shipping: "Adresse de livraison",
    payment: "Paiement",
    firstName: "Prénom",
    lastName: "Nom",
    phone: "Téléphone",
    email: "E-mail",
    address: "Adresse",
    city: "Ville",
    governorate: "Gouvernorat",
    postalCode: "Code postal",
    notes: "Instructions (optionnel)",
    paymentPending: "Les modes de paiement seront annoncés à l'ouverture des commandes.",
    placeOrder: "Confirmer la commande",
    emptyCart: "Votre panier est vide. Ajoutez un produit avant de passer commande.",
  },
  auth: {
    email: "E-mail",
    password: "Mot de passe",
    confirmPassword: "Confirmer le mot de passe",
    fullName: "Nom complet",
    phone: "Téléphone",
    optional: "facultatif",
    passwordHint: "8 caractères minimum.",
    or: "ou",
    google: "Continuer avec Google",
    wait: "Veuillez patienter…",
    login: {
      title: "Bon retour parmi nous",
      subtitle: "Connectez-vous à votre compte Queen Store.",
      submit: "Se connecter",
      noAccount: "Pas encore de compte ?",
      register: "Créer un compte",
      forgot: "Mot de passe oublié ?",
    },
    register: {
      title: "Créer un compte",
      subtitle: "Suivez vos commandes et retrouvez vos favoris.",
      submit: "Créer mon compte",
      hasAccount: "Déjà un compte ?",
      login: "Se connecter",
      checkEmailTitle: "Vérifiez votre boîte e-mail",
      checkEmailText: (email) =>
        `Nous avons envoyé un lien de confirmation à ${email}. Cliquez dessus pour activer votre compte, puis connectez-vous.`,
    },
    forgot: {
      title: "Mot de passe oublié",
      subtitle: "Recevez un lien pour réinitialiser votre mot de passe.",
      submit: "Envoyer le lien",
      back: "Retour à la connexion",
      sentTitle: "Lien envoyé",
      sentText: "Si un compte existe pour cette adresse, vous recevrez un e-mail avec un lien pour choisir un nouveau mot de passe.",
    },
    reset: {
      title: "Nouveau mot de passe",
      subtitle: "Choisissez un nouveau mot de passe pour votre compte.",
      submit: "Enregistrer le mot de passe",
      success: "Votre mot de passe a été modifié.",
      checking: "Vérification du lien…",
      invalidTitle: "Lien invalide ou expiré",
      invalidText: "Ce lien de réinitialisation n'est plus valable. Demandez-en un nouveau.",
      requestNew: "Demander un nouveau lien",
    },
    errors: {
      required: "Ce champ est obligatoire.",
      invalidEmail: "Adresse e-mail invalide.",
      nameTooShort: "Indiquez votre nom (2 caractères minimum).",
      passwordTooShort: "Le mot de passe doit contenir au moins 8 caractères.",
      passwordMismatch: "Les mots de passe ne correspondent pas.",
      invalidCredentials: "E-mail ou mot de passe incorrect.",
      emailNotConfirmed: "Confirmez d'abord votre adresse e-mail grâce au lien reçu.",
      emailTaken: "Un compte existe déjà avec cette adresse e-mail.",
      weakPassword: "Ce mot de passe est trop faible. Choisissez-en un plus long ou moins courant.",
      rateLimited: "Trop de tentatives. Patientez quelques minutes avant de réessayer.",
      generic: "Une erreur est survenue. Réessayez dans un instant.",
    },
  },
  account: {
    title: "Mon compte",
    subtitle: "Votre espace personnel Queen Store.",
    signedOutTitle: "Vous n'êtes pas connecté",
    signedOutText: "Connectez-vous pour accéder à vos commandes, adresses et informations personnelles.",
    login: "Se connecter",
    sections: [
      { title: "Mes commandes", text: "Suivi et historique de vos achats." },
      { title: "Mes adresses", text: "Vos adresses de livraison enregistrées." },
      { title: "Mon profil", text: "Vos informations personnelles." },
    ],
    hello: (name) => `Bonjour ${name}`,
    loading: "Chargement…",
    loadError: "Impossible de charger ces informations pour le moment.",
    profileTitle: "Mon profil",
    profileSaved: "Profil enregistré.",
    save: "Enregistrer",
    ordersTitle: "Mes commandes",
    ordersEmptyTitle: "Aucune commande pour l'instant",
    ordersEmptyText: "Vos commandes apparaîtront ici dès leur création.",
    orderNumber: "Commande",
    orderDate: "Date",
    orderTotal: "Total",
    orderStatus: {
      pending: "En attente",
      confirmed: "Confirmée",
      processing: "En préparation",
      shipped: "Expédiée",
      delivered: "Livrée",
      cancelled: "Annulée",
      refunded: "Remboursée",
    },
    firstPasswordTitle: "Définir un mot de passe",
    firstPasswordHint: "Votre compte n’a pas encore de mot de passe. Choisissez-en un pour vous connecter avec votre e-mail.",
    passwordTitle: "Changer de mot de passe",
    currentPassword: "Mot de passe actuel",
    newPassword: "Nouveau mot de passe",
    passwordUpdated: "Mot de passe modifié.",
    wrongCurrentPassword: "Le mot de passe actuel est incorrect.",
    signOut: "Se déconnecter",
    adminLink: "Espace administrateur",
  },
  admin: {
    title: "Espace administrateur",
    subtitle: "Vue d'ensemble de la boutique.",
    note: "Les outils d’administration sont accessibles depuis le menu : catalogue, commandes, stock et réglages.",
    stats: { products: "Produits", orders: "Commandes", customers: "Clients", messages: "Messages" },
    recentMessages: "Derniers messages",
    noMessages: "Aucun message reçu pour l'instant.",
    notifications: "Notifications",
    noNotifications: "Aucune notification.",
    ordersChart: "Commandes par jour",
    last14Days: "14 derniers jours · hors commandes annulées",
    revenueChart: "Valeur des commandes",
    revenueHint: "Montant brut des commandes non annulées, pas une confirmation des paiements encaissés.",
    markRead: "Marquer comme lu",
  },
  contact: {
    eyebrow: "Contact",
    title: "Parlons de votre prochain smartphone",
    subtitle: "Notre équipe vous répondra avec plaisir.",
    phone: "Téléphone",
    email: "E-mail",
    whatsapp: "WhatsApp",
    address: "Adresse",
    hours: "Horaires",
    formTitle: "Envoyer un message",
    name: "Nom",
    message: "Votre message",
    submit: "Envoyer",
    sending: "Envoi…",
    sentTitle: "Message envoyé",
    sentText: "Merci ! Notre équipe vous répondra dès que possible.",
    sendAnother: "Envoyer un autre message",
    errors: {
      rateLimited: "Vous avez envoyé plusieurs messages récemment. Réessayez dans une heure.",
      invalid: "Vérifiez les champs : nom, e-mail valide et message de 10 caractères minimum.",
      generic: "Le message n'a pas pu être envoyé. Réessayez dans un instant.",
    },
  },
  about: {
    eyebrow: "À propos",
    title: "Queen Store, l'élégance du smartphone accessible",
    subtitle: "Une boutique tunisienne dédiée aux smartphones reconditionnés et d'occasion.",
    paragraphs: [
      "Queen Store est née d'une conviction simple : un smartphone haut de gamme ne devrait pas être un luxe inaccessible.",
      "Nous sélectionnons des appareils reconditionnés et d'occasion, et nous indiquons clairement l'état de chacun, pour que vous puissiez acheter en toute confiance.",
    ],
    values: [
      { title: "Transparence", text: "Un état décrit honnêtement, un prix clair." },
      { title: "Exigence", text: "Une sélection soignée de chaque appareil." },
      { title: "Proximité", text: "Un service humain, à votre écoute." },
    ],
    cta: "Découvrir la boutique",
  },
  legal: {
    pendingTitle: "Document en cours de préparation",
    pendingText: "La version officielle de ce document sera publiée par Queen Store avant l'ouverture des commandes.",
    topicsTitle: "Ce document couvrira",
    privacy: {
      title: "Politique de confidentialité",
      subtitle: "Comment Queen Store protège vos données personnelles.",
      topics: [
        "Données collectées",
        "Utilisation des données",
        "Conservation et sécurité",
        "Cookies",
        "Vos droits",
        "Contact",
      ],
    },
    terms: {
      title: "Conditions générales",
      subtitle: "Les règles qui encadrent l'utilisation du site et vos achats.",
      topics: [
        "Objet",
        "Commandes",
        "Prix et paiement",
        "Livraison",
        "Garantie et retours",
        "Responsabilité",
        "Droit applicable",
      ],
    },
    delivery: {
      title: "Politique de livraison",
      subtitle: "Zones, délais et frais de livraison en Tunisie.",
      topics: [
        "Zones desservies",
        "Délais de livraison",
        "Frais de livraison",
        "Suivi de commande",
        "Réception et vérification",
      ],
    },
  },
  footer: {
    about: "Smartphones reconditionnés et d'occasion, sélectionnés avec exigence en Tunisie.",
    shop: "Boutique",
    help: "Informations",
    contact: "Contact",
    rights: "Tous droits réservés.",
    follow: "Suivez-nous",
  },
  notFound: {
    title: "Page introuvable",
    text: "La page que vous cherchez n'existe pas ou a été déplacée.",
  },
};
