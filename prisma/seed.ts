import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const restaurant = await prisma.restaurant.upsert({
    where: { slug: "nusa-table" },
    update: {
      name: "Nusa Table",
      description: "Bright Indonesian comfort food for everyday gatherings.",
      isActive: true,
    },
    create: {
      id: "restaurant-nusa-table",
      name: "Nusa Table",
      slug: "nusa-table",
      description: "Bright Indonesian comfort food for everyday gatherings.",
      phone: "+62 21 555 0188",
      email: "hello@nusatable.example",
      address: "Jl. Kemang Raya 18, Jakarta Selatan",
      isActive: true,
    },
  });

  const categories = [
    { id: "category-signature-bowls", name: "Signature bowls", slug: "signature-bowls", description: "Hearty rice bowls and house sauces", sortOrder: 1 },
    { id: "category-small-plates", name: "Small plates", slug: "small-plates", description: "Shareable starters for the table", sortOrder: 2 },
    { id: "category-drinks", name: "Drinks", slug: "drinks", description: "Cold brews, tea, and fresh blends", sortOrder: 3 },
  ];

  const categoryIds = new Map<string, string>();
  for (const category of categories) {
    const savedCategory = await prisma.category.upsert({
      where: { restaurantId_slug: { restaurantId: restaurant.id, slug: category.slug } },
      update: { name: category.name, description: category.description, sortOrder: category.sortOrder, isActive: true },
      create: { ...category, restaurantId: restaurant.id, isActive: true },
    });
    categoryIds.set(category.slug, savedCategory.id);
  }

  const spiceLevel = await prisma.modifierGroup.upsert({
    where: { id: "modifier-group-spice-level" },
    update: { restaurantId: restaurant.id, name: "Spice level", minSelect: 1, maxSelect: 1, isRequired: true },
    create: { id: "modifier-group-spice-level", restaurantId: restaurant.id, name: "Spice level", minSelect: 1, maxSelect: 1, isRequired: true },
  });
  const addOns = await prisma.modifierGroup.upsert({
    where: { id: "modifier-group-add-ons" },
    update: { restaurantId: restaurant.id, name: "Add-ons", minSelect: 0, maxSelect: 2, isRequired: false },
    create: { id: "modifier-group-add-ons", restaurantId: restaurant.id, name: "Add-ons", minSelect: 0, maxSelect: 2, isRequired: false },
  });

  const modifierOptions = [
    { id: "modifier-no-heat", groupId: spiceLevel.id, name: "No heat", price: "0" },
    { id: "modifier-mellow", groupId: spiceLevel.id, name: "Mellow", price: "0" },
    { id: "modifier-extra-hot", groupId: spiceLevel.id, name: "Extra hot", price: "0" },
    { id: "modifier-extra-chicken", groupId: addOns.id, name: "Extra chicken", price: "18000" },
    { id: "modifier-onsen-egg", groupId: addOns.id, name: "Onsen egg", price: "10000" },
    { id: "modifier-avocado", groupId: addOns.id, name: "Avocado", price: "14000" },
  ];

  for (const option of modifierOptions) {
    await prisma.modifierOption.upsert({
      where: { id: option.id },
      update: { name: option.name, price: option.price, isAvailable: true, modifierGroupId: option.groupId, restaurantId: restaurant.id },
      create: { id: option.id, restaurantId: restaurant.id, modifierGroupId: option.groupId, name: option.name, price: option.price, isAvailable: true },
    });
  }

  const products = [
    { id: "product-citrus-chicken", categorySlug: "signature-bowls", name: "Citrus chicken bowl", slug: "citrus-chicken-bowl", description: "Grilled chicken, jasmine rice, pickled cucumber, citrus sambal", price: "68000", isFeatured: true, isBestseller: true, groups: [spiceLevel.id, addOns.id] },
    { id: "product-miso-mushroom", categorySlug: "signature-bowls", name: "Miso mushroom bowl", slug: "miso-mushroom-bowl", description: "Roasted mushrooms, greens, sesame, and miso glaze", price: "62000", isFeatured: true, isBestseller: false, groups: [spiceLevel.id, addOns.id] },
    { id: "product-crispy-tofu", categorySlug: "small-plates", name: "Crispy tofu bites", slug: "crispy-tofu-bites", description: "Crisp tofu with tamarind chili dip", price: "42000", isFeatured: false, isBestseller: false, groups: [spiceLevel.id] },
    { id: "product-lemongrass-tea", categorySlug: "drinks", name: "Lemongrass iced tea", slug: "lemongrass-iced-tea", description: "House-brewed tea, lemongrass, and lime", price: "24000", isFeatured: false, isBestseller: false, groups: [] },
  ];

  for (const product of products) {
    const categoryId = categoryIds.get(product.categorySlug);
    if (!categoryId) throw new Error(`Missing category ${product.categorySlug}`);
    const savedProduct = await prisma.product.upsert({
      where: { restaurantId_slug: { restaurantId: restaurant.id, slug: product.slug } },
      update: { name: product.name, description: product.description, price: product.price, categoryId, isAvailable: true, isFeatured: product.isFeatured, isBestseller: product.isBestseller },
      create: { id: product.id, restaurantId: restaurant.id, categoryId, name: product.name, slug: product.slug, description: product.description, price: product.price, isAvailable: true, isFeatured: product.isFeatured, isBestseller: product.isBestseller },
    });

    for (const [sortOrder, modifierGroupId] of product.groups.entries()) {
      await prisma.productModifierGroup.upsert({
        where: { productId_modifierGroupId: { productId: savedProduct.id, modifierGroupId } },
        update: { restaurantId: restaurant.id, sortOrder },
        create: { restaurantId: restaurant.id, productId: savedProduct.id, modifierGroupId, sortOrder },
      });
    }
  }

  console.log(`Seeded ${restaurant.name}: ${categories.length} categories, ${products.length} products, ${modifierOptions.length} modifier options.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
