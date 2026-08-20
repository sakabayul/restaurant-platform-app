export type ModifierGroup = {
  id: string;
  name: string;
  required: boolean;
  maxSelect: number;
  options: Array<{ id: string; name: string; price: number }>;
};

export type MenuProduct = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  price: number;
  image: string;
  accent: string;
  isAvailable: boolean;
  isBestseller: boolean;
  modifierGroups: ModifierGroup[];
};

export const categories = ["All dishes", "Signature bowls", "Small plates", "Drinks"];

const spiceLevel: ModifierGroup = {
  id: "spice-level",
  name: "Spice level",
  required: true,
  maxSelect: 1,
  options: [
    { id: "no-heat", name: "No heat", price: 0 },
    { id: "mellow", name: "Mellow", price: 0 },
    { id: "extra-hot", name: "Extra hot", price: 0 },
  ],
};

const addOns: ModifierGroup = {
  id: "add-ons",
  name: "Add-ons",
  required: false,
  maxSelect: 2,
  options: [
    { id: "extra-chicken", name: "Extra chicken", price: 18000 },
    { id: "onsen-egg", name: "Onsen egg", price: 10000 },
    { id: "avocado", name: "Avocado", price: 14000 },
  ],
};

export const products: MenuProduct[] = [
  {
    id: "product-citrus-chicken",
    slug: "citrus-chicken-bowl",
    name: "Citrus chicken bowl",
    category: "Signature bowls",
    description: "Grilled chicken, jasmine rice, pickled cucumber, citrus sambal",
    price: 68000,
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85",
    accent: "#dce8ce",
    isAvailable: true,
    isBestseller: true,
    modifierGroups: [spiceLevel, addOns],
  },
  {
    id: "product-miso-mushroom",
    slug: "miso-mushroom-bowl",
    name: "Miso mushroom bowl",
    category: "Signature bowls",
    description: "Roasted mushrooms, greens, sesame, and miso glaze",
    price: 62000,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=85",
    accent: "#e7dfc6",
    isAvailable: true,
    isBestseller: false,
    modifierGroups: [spiceLevel, addOns],
  },
  {
    id: "product-crispy-tofu",
    slug: "crispy-tofu-bites",
    name: "Crispy tofu bites",
    category: "Small plates",
    description: "Crisp tofu with tamarind chili dip",
    price: 42000,
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1000&q=85",
    accent: "#f0dfca",
    isAvailable: true,
    isBestseller: false,
    modifierGroups: [],
  },
  {
    id: "product-lemongrass-tea",
    slug: "lemongrass-iced-tea",
    name: "Lemongrass iced tea",
    category: "Drinks",
    description: "House-brewed tea, lemongrass, and lime",
    price: 24000,
    image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1000&q=85",
    accent: "#d8e8df",
    isAvailable: true,
    isBestseller: false,
    modifierGroups: [],
  },
];

export function findProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}
