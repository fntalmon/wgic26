export interface SponsorLogo {
  href?: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  className: string;
  // Tamaño de la caja en la home (reemplaza al fijo del tier para logos que necesitan más espacio).
  homeBoxClassName?: string;
  // Tamaño de la caja en las tarjetas de /sponsors (reemplaza al del tier para logos muy anchos).
  cardBoxClassName?: string;
  // Completar a medida que marketing consiga el material de cada sponsor.
  description?: string;
  stand?: string;
  // Los logos añadidos tras el congreso no actualizan cifras pendientes de validación.
  excludeFromStatistics?: boolean;
}

export interface SponsorTier {
  key: string;
  titleKey: string;
  // Etiqueta opcional bajo el título: los logos del tier se muestran unidos como un solo grupo.
  subtitleKey?: string;
  logos: SponsorLogo[];
  // Logos del tier que no forman parte del grupo de co-partners (se muestran debajo, sin separadores).
  soloLogos?: SponsorLogo[];
}

// Contenedores de tamaño fijo por tier: evita que la resolución/ratio de cada logo desbalancee el tamaño visual.
// Escala descendente con salto marcado entre tiers, según su nivel/importancia. Los usan la home y /exhibitors.
export const sponsorTierBox = {
  organizedBy: "h-24 w-48 md:h-28 md:w-56",
  platinumPartners: "h-[5.5rem] w-44 md:h-[6.5rem] md:w-52",
  elitePartners: "h-20 w-40 md:h-24 md:w-48",
  goldPartners: "h-20 w-44 md:h-24 md:w-56",
  gardenBigExhibitors: "h-16 w-32 md:h-20 md:w-40",
  gardenMediumExhibitors: "h-12 w-24 md:h-16 md:w-32",
  flowerExhibitors: "h-11 w-36 md:h-14 md:w-44",
  mediaPartners: "h-9 w-20 md:h-12 md:w-24",
} as const;

// Logos de la sección de sponsors (home, /sponsors y /exhibitors).
export const sponsorTiers: SponsorTier[] = [
  {
    key: "organizedBy",
    titleKey: "organizedBy",
    logos: [
      {
        href: "https://worldgreeninfrastructurenetwork.org/",
        src: "/img/logos-color/WGIN-logo.png",
        alt: "WGI Network",
        width: 300,
        height: 220,
        className: "h-20 md:h-24 w-auto object-contain",
      },
      {
        href: "http://udl.cat",
        src: "/img/logos-color/Logo-de-la-Universitat-de-Lleida.png",
        alt: "Universitat de Lleida",
        width: 300,
        height: 220,
        className: "h-20 md:h-24 w-auto object-contain",
      },
      {
        href: "https://cinea.ec.europa.eu/",
        src: "/img/logos-color/logo-life.jpg",
        alt: "LIFE - European Climate, Infrastructure and Environment Executive Agency",
        width: 300,
        height: 220,
        className: "h-20 md:h-24 w-auto object-contain",
      },
      {
        href: "https://it4s.cat/",
        src: "/img/logos-color/it4s.png",
        alt: "it4s – Innovative Technologies for Sustainability",
        width: 300,
        height: 220,
        className: "h-20 md:h-24 w-auto object-contain",
      },
      {
        href: "http://big4life.eu",
        src: "/img/logos-color/Footer_logo_BIG4LIFE_144.png",
        alt: "BIG4LIFE",
        width: 300,
        height: 220,
        className: "h-20 md:h-24 w-auto object-contain",
      },
    ],
  },
  {
    key: "elitePartners",
    titleKey: "elitePartners",
    logos: [
      {
        href: "https://www.sempergreen.com",
        src: "/img/logos-color/sempergreen_urban-grey_green_22112023164728.jpg",
        alt: "Semper Green",
        width: 400,
        height: 300,
        className: "h-20 md:h-24 w-auto object-contain",
      },
            {
        href: "https://www.soprema.es/soluciones/cubiertas-verdes",
        src: "/img/logos/Soprema.png",
        alt: "Soprema",
        width: 400,
        height: 300,
        className: "h-20 md:h-24 w-auto object-contain",
      },
    ],
  },
  {
    key: "platinumPartners",
    titleKey: "platinumPartners",
    logos: [
      {
        href: "https://zoldfeluletitanusitvany.hu/",
        src: "/img/logos/MKA_GSC_logo.png",
        alt: "Magyar Kertörökség Alapítvány",
        width: 400,
        height: 300,
        className: "h-24 md:h-28 w-auto object-contain",
      },
      {
        href: "https://www.liko-s.com/en",
        src: "/img/logos/likos.png",
        alt: "LIKO-S",
        width: 621,
        height: 196,
        className: "h-16 md:h-20 w-auto object-contain",
        homeBoxClassName: "h-[5.5rem] w-40 md:h-[6.5rem] md:w-44",
      },
      {
        href: "http://www.amb.cat/",
        src: "/img/logos/amb logo.webp",
        alt: "Àrea Metropolitana de Barcelona (AMB)",
        width: 960,
        height: 140,
        className: "h-16 md:h-20 w-auto object-contain",
        homeBoxClassName: "h-[5.5rem] w-48 md:h-[6.5rem] md:w-60",
        cardBoxClassName: "h-[5.5rem] w-full",
      },
    ],
  },
  {
    key: "goldPartners",
    titleKey: "goldPartners",
    subtitleKey: "coPartners",
    // Co-partners: deben mostrarse siempre juntos y en orden alfabético.
    logos: [
      {
        href: "https://www.holcim.com/",
        src: "/img/logos/HOLCIM_Logo_2025_Premium_Blue_CMYK_IsoCV2.png",
        alt: "Holcim",
        width: 2048,
        height: 473,
        className: "h-12 md:h-14 w-auto object-contain",
      },
      {
        href: "https://iucn.org/",
        src: "/img/logos/iucn.png",
        alt: "IUCN",
        width: 1055,
        height: 1011,
        className: "h-12 md:h-14 w-auto object-contain",
        homeBoxClassName: "h-14 w-14 md:h-[4.5rem] md:w-[4.5rem]",
      },
    ],
    // Verdtical pasó de Garden Medium a Gold Partner (pedido de Marina, 13-14/10/2026).
    soloLogos: [
      {
        href: "https://verdtical.com/",
        src: "/img/logos/verdtical.webp",
        alt: "Verdtical",
        width: 151,
        height: 200,
        className: "h-12 md:h-14 w-auto object-contain",
      },
    ],
  },
  {
    key: "gardenBigExhibitors",
    titleKey: "gardenBigExhibitors",
    logos: [
      {
        href: "https://eixverd.com/",
        src: "/img/logos/eixverd.svg",
        alt: "Eixverd",
        width: 550,
        height: 195,
        className: "h-12 md:h-14 w-auto object-contain",
      },
      {
        href: "https://zinco-cubiertas-ecologicas.es/",
        src: "/img/logos/zinco.svg",
        alt: "Zinco",
        width: 400,
        height: 300,
        className: "h-16 md:h-18 w-auto object-contain",
      },
    ],
  },
  {
    key: "gardenMediumExhibitors",
    titleKey: "gardenMediumExhibitors",
    logos: [
      {
        href: "https://www.hunterirrigation.com/",
        src: "/img/logos/Hunter.svg",
        alt: "Hunter",
        width: 300,
        height: 200,
        className: "h-12 md:h-14 w-auto object-contain",
      },
      {
        href: "https://www.projar.es/",
        src: "/img/logos/projar.jpg",
        alt: "Projar",
        width: 854,
        height: 293,
        className: "h-10 md:h-12 w-auto object-contain",
        homeBoxClassName: "h-14 w-32 md:h-[4.5rem] md:w-40",
      },
      {
        href: "https://leprieure1840.com/",
        src: "/img/logos/LePrieure.jpg",
        alt: "Le Prieuré",
        width: 1747,
        height: 1778,
        className: "h-16 md:h-20 w-auto object-contain",
        homeBoxClassName: "h-16 w-20 md:h-20 md:w-24",
      },
    ],
  },
  {
    key: "flowerExhibitors",
    titleKey: "flowerExhibitors",
    logos: [
      {
        // Centre de Ciència i Tecnologia Forestal de Catalunya (CTFC). Pedido de Marina Deusedas.
        href: "https://www.ctfc.cat/en/",
        src: "/img/logos/CTFC_logo_color.png",
        alt: "Centre de Ciència i Tecnologia Forestal de Catalunya (CTFC)",
        width: 2948,
        height: 815,
        className: "h-12 md:h-14 w-auto object-contain",
      },
    ],
  },
  {
    key: "mediaPartners",
    titleKey: "mediaPartners",
    logos: [
      {
        href: "https://greenroofs.com",
        src: "/img/logos/greenroofsnuevo.png",
        alt: "Greenroofs.com",
        width: 280,
        height: 200,
        className: "h-12 md:h-14 w-auto object-contain",
      },
      {
        href: "https://scalae.net",
        src: "/img/logos/SCALAE_LOGO.png",
        alt: "Scalae",
        width: 280,
        height: 200,
        className: "h-12 md:h-14 w-auto object-contain",
      },
            {
        href: "https://construnews.com/",
        src: "/img/logos/construnews.jpg",
        alt: "Construnews",
        width: 280,
        height: 200,
        className: "h-12 md:h-14 w-auto object-contain",
      },
          {
        href: "https://www.facebook.com/groups/arqui.terra/",
        src: "/img/logos/arquiterra.jpg",
        alt: "Arquiterra",
        width: 280,
        height: 200,
        className: "h-12 md:h-14 w-auto object-contain",
      },
      {
        href: "https://www.revistaarquitectura.com",
        src: "/img/logos/Arquitectura.jpeg",
        alt: "Arquitectura - El Futuro Madrid",
        width: 725,
        height: 133,
        className: "h-12 md:h-14 w-auto object-contain",
      },
      {
        src: "/img/logos/FARM.jpg",
        alt: "FarmCom Conservation CBO",
        width: 1024,
        height: 772,
        className: "h-12 md:h-14 w-auto object-contain",
        excludeFromStatistics: true,
      },
    ],
  },
];
