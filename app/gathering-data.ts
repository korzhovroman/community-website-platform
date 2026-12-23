const community = { src: "/images/community.jpg", alt: "Wspólny posiłek członków i gości zboru" };
const interior = { src: "/images/church-interior.jpg", alt: "Chrzest w Domu Modlitwy" };
const banner = { src: "/images/church-banner.jpg", alt: "Dom Modlitwy w mieście demonstracyjnym" };

// Existing community photos are temporary until each group supplies its own gallery.
export const gatheringSeeds = [
  { slug: "grupy-biblijne", title: "Grupy Biblijne", description: "Spotykamy się w różnych miejscach w mieście demonstracyjnym w różne dni tygodnia, by wspólnie czytać Biblię i rozmawiać na jej temat.", photos: [interior, community] },
  { slug: "spotkania-modlitewne", title: "Spotkania Modlitewne", description: "Modlimy się o siebie nawzajem w zależności od potrzeb i naszych możliwości czasowych.", photos: [interior, banner] },
  { slug: "spotkania-mlodziezowe", title: "Spotkania Młodzieżowe", description: "Zapraszamy młodzież w wieku 14–18 lat. Spotykamy się co 2 tygodnie.", photos: [community, interior] },
  { slug: "spotkania-studenckie", title: "Spotkania Studenckie", description: "Zapraszamy starszą młodzież oraz studentów od 18 lat. Spotykamy się co dwa tygodnie.", photos: [community, banner] },
  { slug: "klub-dla-dzieci-i-mlodziezy", title: "Klub dla dzieci i młodzieży", description: "Nocowanki, spotkania tematyczne i klub co miesiąc dla każdego dziecka w wieku 6–14 lat.", photos: [community, interior] },
  { slug: "planszowki", title: "Planszówki", description: "Dla każdego, kto lubi gry planszowe w dobrej i przyjaznej atmosferze. Spotykamy się w każdą ostatnią sobotę miesiąca.", photos: [community, banner] },
] as const;


export type GatheringId = typeof gatheringSeeds[number]["slug"];
export const gallerySlots = Array.from({ length: 8 }, (_, index) => `photo${index + 1}`);

export type CustomGatheringId = `gathering-${string}`;
export function isGatheringId(value: unknown): value is GatheringId | CustomGatheringId {
  return typeof value === "string" && (gatheringSeeds.some(item => item.slug === value) || /^gathering-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 80);
}
