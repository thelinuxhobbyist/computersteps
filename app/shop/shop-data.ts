/** Learner-facing name. New shops and services use Westford plus the kind of organisation. */
export const SHOP_NAME = "Westford Foods";

export type ProductCategory = "groceries" | "household" | "health" | "baby" | "toys" | "clothing" | "home" | "technology";

export type Product = {
  id: string;
  name: string;
  pricePence: number;
  category: ProductCategory;
  /** Extra words a learner might type, such as "television" for a TV. */
  keywords?: string[];
  image: string;
  imageAlt: string;
};

export const DEPARTMENTS: { id: ProductCategory; label: string }[] = [
  { id: "groceries", label: "Groceries" },
  { id: "household", label: "Household" },
  { id: "health", label: "Health & Beauty" },
  { id: "baby", label: "Baby" },
  { id: "toys", label: "Toys" },
  { id: "clothing", label: "Clothing" },
  { id: "home", label: "Home" },
  { id: "technology", label: "Technology" },
];

export function categoryLabel(category: ProductCategory): string {
  return DEPARTMENTS.find((department) => department.id === category)?.label ?? category;
}

export const PRODUCTS: Product[] = [
  { id: "wholemeal-bread", name: "Loaf of Wholemeal Bread", pricePence: 120, category: "groceries", image: "/shop/products/wholemeal-bread.jpg", imageAlt: "A brown wholemeal loaf on a wooden board" },
  { id: "tea-bags", name: "Box of 80 Tea Bags", pricePence: 250, category: "groceries", image: "/shop/products/tea-bags.jpg", imageAlt: "Three tea bags standing side by side" },
  { id: "fresh-milk", name: "Pint of Fresh Milk", pricePence: 90, category: "groceries", image: "/shop/products/fresh-milk.jpg", imageAlt: "A glass of fresh milk on a wooden table" },
  { id: "toilet-rolls", name: "Pack of 4 Toilet Rolls", pricePence: 220, category: "household", image: "/shop/products/toilet-rolls.jpg", imageAlt: "A stack of white toilet rolls" },
  { id: "washing-up-liquid", name: "Washing Up Liquid (500ml)", pricePence: 150, category: "household", image: "/shop/products/washing-up-liquid.jpg", imageAlt: "A green bottle of washing up liquid" },
  { id: "chocolate-biscuits", name: "Box of Chocolate Biscuits", pricePence: 180, category: "groceries", image: "/shop/products/chocolate-biscuits.jpg", imageAlt: "A chocolate digestive biscuit" },
  { id: "instant-coffee", name: "Instant Coffee (100g)", pricePence: 350, category: "groceries", image: "/shop/products/instant-coffee.jpg", imageAlt: "A pile of instant coffee granules" },
  { id: "olive-oil", name: "Olive Oil (500ml)", pricePence: 450, category: "groceries", image: "/shop/products/olive-oil.jpg", imageAlt: "A glass bottle of golden olive oil with a cork" },
  { id: "kitchen-roll", name: "Kitchen Roll (2 Pack)", pricePence: 200, category: "household", image: "/shop/products/kitchen-roll.jpg", imageAlt: "A white roll of kitchen paper" },
  { id: "laundry-detergent", name: "Laundry Detergent (1.5L)", pricePence: 650, category: "household", image: "/shop/products/laundry-detergent.jpg", imageAlt: "Bottles of liquid laundry detergent on a shop shelf" },
  { id: "carrots", name: "Carrots (1kg)", pricePence: 75, category: "groceries", image: "/shop/products/carrots.jpg", imageAlt: "A pile of fresh orange carrots" },
  { id: "bananas", name: "Bananas (Pack of 5)", pricePence: 95, category: "groceries", image: "/shop/products/bananas.jpg", imageAlt: "Bunches of yellow bananas" },
  { id: "apples", name: "Red Apples (Pack of 6)", pricePence: 160, category: "groceries", image: "/shop/products/apples.jpg", imageAlt: "A shiny red apple" },
  { id: "eggs", name: "Free Range Eggs (6 Pack)", pricePence: 195, category: "groceries", image: "/shop/products/eggs.jpg", imageAlt: "Six eggs in a cardboard egg box" },
  { id: "potatoes", name: "Red Potatoes (2kg)", pricePence: 180, category: "groceries", image: "/shop/products/potatoes.jpg", imageAlt: "Red potatoes on a dark background" },
  { id: "cheddar-cheese", name: "Cheddar Cheese (400g)", pricePence: 375, category: "groceries", image: "/shop/products/cheddar-cheese.jpg", imageAlt: "A block of cheddar cheese with crackers" },
  { id: "butter", name: "Butter (250g)", pricePence: 210, category: "groceries", image: "/shop/products/butter.jpg", imageAlt: "A block of butter in a butter dish" },
  { id: "orange-juice", name: "Orange Juice (1L)", pricePence: 165, category: "groceries", image: "/shop/products/orange-juice.jpg", imageAlt: "Orange juice being poured into a glass" },
  { id: "spaghetti", name: "Spaghetti (500g)", pricePence: 85, category: "groceries", image: "/shop/products/spaghetti.jpg", imageAlt: "Dry spaghetti spread out in a fan" },
  { id: "baked-beans", name: "Baked Beans (415g)", pricePence: 95, category: "groceries", image: "/shop/products/baked-beans.jpg", imageAlt: "A tin of baked beans" },
  { id: "bin-bags", name: "Bin Bags (Roll of 20)", pricePence: 240, category: "household", image: "/shop/products/bin-bags.jpg", imageAlt: "A roll of black bin bags" },
  { id: "hand-soap", name: "Hand Soap (250ml)", pricePence: 125, category: "household", image: "/shop/products/hand-soap.jpg", imageAlt: "A white pump bottle of hand soap" },
  { id: "toothpaste", name: "Toothpaste (75ml)", pricePence: 160, category: "household", image: "/shop/products/toothpaste.jpg", imageAlt: "A tube of toothpaste" },
  { id: "sponges", name: "Cleaning Sponges (Pack of 3)", pricePence: 100, category: "household", image: "/shop/products/sponges.jpg", imageAlt: "A yellow cleaning sponge" },
  { id: "shampoo", name: "Shampoo", pricePence: 250, category: "health", keywords: ["hair"], image: "/shop/products/shampoo.jpg", imageAlt: "Bottles of shampoo" },
  { id: "plasters", name: "Fabric Plasters", pricePence: 175, category: "health", keywords: ["first aid", "plaster", "bandage"], image: "/shop/products/plasters.jpg", imageAlt: "Fabric plasters in several shapes" },
  { id: "deodorant", name: "Deodorant", pricePence: 225, category: "health", image: "/shop/products/deodorant.jpg", imageAlt: "Bottles and cans of deodorant" },
  { id: "nappies", name: "Disposable Nappies", pricePence: 899, category: "baby", keywords: ["nappy", "diaper"], image: "/shop/products/nappies.jpg", imageAlt: "A white disposable nappy" },
  { id: "baby-wipes", name: "Baby Wipes", pricePence: 149, category: "baby", keywords: ["wipe"], image: "/shop/products/baby-wipes.jpg", imageAlt: "An open pack of baby wipes" },
  { id: "teddy-bear", name: "Teddy Bear", pricePence: 1200, category: "toys", keywords: ["toy", "children", "child"], image: "/shop/products/teddy-bear.jpg", imageAlt: "A white teddy bear with a pink ribbon" },
  { id: "building-blocks", name: "Wooden Alphabet Blocks", pricePence: 1500, category: "toys", keywords: ["toy", "children", "child"], image: "/shop/products/building-blocks.jpg", imageAlt: "A pile of wooden alphabet blocks" },
  { id: "colouring-set", name: "Children's Colouring Crayons", pricePence: 450, category: "toys", keywords: ["toy", "crayon"], image: "/shop/products/colouring-set.jpg", imageAlt: "A row of coloured wax crayons" },
  { id: "jigsaw-puzzle", name: "Jigsaw Puzzle", pricePence: 800, category: "toys", keywords: ["toy", "puzzle"], image: "/shop/products/jigsaw-puzzle.jpg", imageAlt: "A jigsaw puzzle being put together on a table" },
  { id: "ride-on-silver", name: "Silver Ride-on Toy Car", pricePence: 2499, category: "toys", keywords: ["toy", "children", "child"], image: "/shop/products/ride-on-silver.jpg", imageAlt: "A silver ride-on toy car" },
  { id: "ride-on-yellow", name: "Yellow Ride-on Toy Car", pricePence: 2299, category: "toys", keywords: ["toy", "children", "child"], image: "/shop/products/ride-on-yellow.jpg", imageAlt: "A yellow ride-on toy car" },
  { id: "doll", name: "Soft Doll", pricePence: 1400, category: "toys", keywords: ["toy", "children", "child"], image: "/shop/products/doll.jpg", imageAlt: "A handmade cloth doll in a green top and a colourful skirt" },
  { id: "raincoat", name: "Yellow Rain Cape", pricePence: 1200, category: "clothing", keywords: ["clothes", "coat", "raincoat", "poncho"], image: "/shop/products/raincoat.jpg", imageAlt: "A yellow rain cape hanging on a hanger" },
  { id: "slippers", name: "Pair of Slippers", pricePence: 1000, category: "clothing", keywords: ["clothes", "shoes"], image: "/shop/products/slippers.jpg", imageAlt: "A pair of dark blue slippers" },
  { id: "kettle", name: "Electric Kettle", pricePence: 1800, category: "home", keywords: ["kitchen"], image: "/shop/products/kettle.jpg", imageAlt: "A white electric kettle with its plug" },
  { id: "bath-towel", name: "Striped Bath Towel", pricePence: 800, category: "home", keywords: ["bathroom", "towel"], image: "/shop/products/bath-towel.jpg", imageAlt: "A towel with blue, purple and green stripes" },
  { id: "table-lamp", name: "Desk Lamp", pricePence: 1400, category: "home", keywords: ["light", "lighting", "lamp"], image: "/shop/products/table-lamp.jpg", imageAlt: "A brass desk lamp with a green glass shade" },
  { id: "cushion", name: "Striped Cushion", pricePence: 700, category: "home", keywords: ["sofa", "pillow"], image: "/shop/products/cushion.jpg", imageAlt: "A pink and red striped cushion" },
  { id: "smart-tv-32", name: "32 Inch Smart TV", pricePence: 19900, category: "technology", keywords: ["television", "telly"], image: "/shop/products/smart-tv-32.jpg", imageAlt: "A flat screen television in a wooden cabinet" },
  { id: "smart-tv-43", name: "43 Inch Smart TV", pricePence: 27900, category: "technology", keywords: ["television", "telly"], image: "/shop/products/smart-tv-43.jpg", imageAlt: "A large black flat screen television" },
  { id: "laptop-15", name: "15 Inch Laptop", pricePence: 34900, category: "technology", keywords: ["computer", "notebook"], image: "/shop/products/laptop-15.jpg", imageAlt: "An open laptop computer" },
  { id: "tablet", name: "10 Inch Tablet", pricePence: 12900, category: "technology", keywords: ["computer"], image: "/shop/products/tablet.jpg", imageAlt: "A tablet computer with a blue keyboard cover and a pen" },
  { id: "headphones", name: "Headphones", pricePence: 2499, category: "technology", keywords: ["earphones"], image: "/shop/products/headphones.jpg", imageAlt: "Black and silver headphones" },
];

export type PhotoCredit = {
  productId: string;
  title: string;
  author: string;
  license: string;
  licenseUrl?: string;
  sourceUrl: string;
};

export const PHOTO_CREDITS: PhotoCredit[] = [
  { productId: "wholemeal-bread", title: "Wholemeal tin loaf", author: "muffinn from Worcester, UK", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Wholemeal_tin_loaf_(8370566283).jpg" },
  { productId: "tea-bags", title: "Tea bags", author: "André Karwath aka Aka", license: "CC BY-SA 2.5", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.5", sourceUrl: "https://commons.wikimedia.org/wiki/File:Tea_bags.jpg" },
  { productId: "fresh-milk", title: "Glass of milk", author: "Santeri Viinamäki", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Glass_of_milk.jpg" },
  { productId: "toilet-rolls", title: "Toilet paper rolls and paper towel rolls", author: "Ser Amantio di Nicolao", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Toilet_paper_rolls_and_paper_towel_rolls_stacked_in_the_corner_of_an_orange_bathroom.jpg" },
  { productId: "washing-up-liquid", title: "Dish-soap", author: "Eladkrauz", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Dish-soap.jpg" },
  { productId: "chocolate-biscuits", title: "McVitie's chocolate digestive biscuit", author: "Jolly Janner", license: "Public domain", sourceUrl: "https://commons.wikimedia.org/wiki/File:McVitie%27s_chocolate_digestive_biscuit.jpg" },
  { productId: "instant-coffee", title: "Instant coffee", author: "Editor at Large", license: "CC BY-SA 2.5", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.5", sourceUrl: "https://commons.wikimedia.org/wiki/File:Instant_coffee.jpg" },
  { productId: "olive-oil", title: "Bottle of olive oil", author: "margenauer from Pixabay", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:Bottle_of_olive_oil.jpg" },
  { productId: "kitchen-roll", title: "Paper towel", author: "Mets501", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Paper_towel.png" },
  { productId: "laundry-detergent", title: "Labour brand liquid detergent, Shau Kei Wan", author: "HAiEEMGAU MINGA", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:HK_SKW_%E7%AD%B2%E7%AE%95%E7%81%A3_Shau_Kei_Wan_%E6%9C%9B%E9%9A%86%E8%A1%97_Mong_Lung_Street_shop_%E5%A4%A9%E5%8A%9B%E8%97%A5%E6%88%BF_Tien_Lu_Dispensary_%E5%8B%9E%E5%B7%A5%E7%89%8C%E6%B4%97%E6%BD%94%E7%B2%BE_Labour_brand_liquid_detergent_December_2021_Px3.jpg" },
  { productId: "carrots", title: "Carrots at Ljubljana Central Market", author: "domdomegg", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Carrots_at_Ljubljana_Central_Market.JPG" },
  { productId: "bananas", title: "Bunch of bananas on sale", author: "Wilfredor", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:Bunch_of_bananas_on_sale.jpg" },
  { productId: "apples", title: "Red Apple", author: "Abhijit Tembhekar from Mumbai, India", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Red_Apple.jpg" },
  { productId: "eggs", title: "6-Pack-Chicken-Eggs", author: "Evan-Amos", license: "Public domain", sourceUrl: "https://commons.wikimedia.org/wiki/File:6-Pack-Chicken-Eggs.jpg" },
  { productId: "potatoes", title: "Solanum tuberosum Red Scarlett", author: "Bff", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Solanum_tuberosum_Red_Scarlett20170523_7825.jpg" },
  { productId: "cheddar-cheese", title: "White cheddar cheese", author: "Jon Sullivan", license: "Public domain", sourceUrl: "https://commons.wikimedia.org/wiki/File:White_cheddar_cheese.jpg" },
  { productId: "butter", title: "Block of butter in butter dish", author: "Qwertyxp2000", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Block_of_butter_in_butter_dish.jpg" },
  { productId: "orange-juice", title: "Orange juice", author: "U.S. Department of Agriculture", license: "Public domain", sourceUrl: "https://commons.wikimedia.org/wiki/File:Orange_juice_1_edit1.jpg" },
  { productId: "spaghetti", title: "Spaghetti spiral, 2008", author: "Paolo Piscolla", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Spaghetti_spiral,_2008.jpg" },
  { productId: "baked-beans", title: "Heinz \"Beanz\" Baked Beans", author: "AhmedMX", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:Heinz_%22Beanz%22_Baked_Beans_In_a_rich_tomato_sauce.jpg" },
  { productId: "bin-bags", title: "Black garbage bag", author: "Wiki Farazi", license: "Public domain", sourceUrl: "https://commons.wikimedia.org/wiki/File:Black_garbage_bag.jpg" },
  { productId: "hand-soap", title: "250ml HDPE pump plastic bottle", author: "Plasticbottlesupplier", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:250ml_HDPE_pump_plastic_bottle.jpg" },
  { productId: "toothpaste", title: "Vitis Dentaid toothpaste tube, Rotterdam (2021)", author: "Donald Trung Quoc Don", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Vitis_Dentaid_toothpaste_tube,_Hillegersberg,_Rotterdam_(2021)_03.jpg" },
  { productId: "sponges", title: "Sponge-viscose", author: "Johan", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:Sponge-viscose.jpg" },
  { productId: "shampoo", title: "Shampoo", author: "Unknown author", license: "Public domain", sourceUrl: "https://commons.wikimedia.org/wiki/File:Shampoo.jpg" },
  { productId: "plasters", title: "Adhesive bandages", author: "Jonn Leffmann", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Plåster_-_Adhesive_bandage_-_2025.jpg" },
  { productId: "deodorant", title: "Deodorant", author: "Th145", license: "CC BY-SA 2.0 de", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/de/", sourceUrl: "https://commons.wikimedia.org/wiki/File:Deodorant.jpg" },
  { productId: "nappies", title: "Disposable nappy", author: "Ip19216811", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Couche_culotte_Couche-culotte_Jetable_Diaper_Nappy_Disposable_Windel_Einweg_Pañal_Desechables_bébé_baby_bebé_01.jpg" },
  { productId: "baby-wipes", title: "Baby wipes", author: "Headlock0225", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Baby_wipes.jpg" },
  { productId: "teddy-bear", title: "Handmade teddy bear", author: "Clément Bucco-Lechat", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Handmade_teddy_bear.jpg" },
  { productId: "building-blocks", title: "A pile of alphabet wooden blocks", author: "Bobjgalindo", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:A_pile_of_alphabet_wooden_blocks.jpg" },
  { productId: "colouring-set", title: "Crayons with colors", author: "Ks.mini", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Crayons_with_colors.JPG" },
  { productId: "jigsaw-puzzle", title: "Jigsaw puzzle 01 by Scouten", author: "Scouten", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Jigsaw_puzzle_01_by_Scouten.jpg" },
  { productId: "ride-on-silver", title: "Grey toy car", author: "Jebulon", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:Grey_toy_car.jpg" },
  { productId: "ride-on-yellow", title: "Yellow toy car", author: "Jebulon", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:Yellow_toy_car.jpg" },
  { productId: "doll", title: "Mexican rag doll from Chiapas (muñeca chiapaneca)", author: "Mapache027", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Mexican_rag_doll_from_Chiapas_(muñeca_chiapaneca).jpg" },
  { productId: "raincoat", title: "Raincoat", author: "B. Kroll", license: "Public domain", sourceUrl: "https://commons.wikimedia.org/wiki/File:Raincoat.jpg" },
  { productId: "slippers", title: "Slippers", author: "PiccoloNamek", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Slippers.jpg" },
  { productId: "kettle", title: "Electric kettle", author: "Petr.adamek", license: "Public domain", sourceUrl: "https://commons.wikimedia.org/wiki/File:Electric_kettle.jpg" },
  { productId: "bath-towel", title: "Towel", author: "More paper", license: "Public domain", sourceUrl: "https://commons.wikimedia.org/wiki/File:Towel.jpg" },
  { productId: "table-lamp", title: "Desk lamp", author: "hunterdt", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Desk_lamp.jpg" },
  { productId: "cushion", title: "Cushion", author: "Unknown author", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Cushion.jpg" },
  { productId: "smart-tv-32", title: "A flat-screen television", author: "EvanProdromou", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:A_flat-screen_television.jpg" },
  { productId: "smart-tv-43", title: "Techwood flat screen television from 2010", author: "Percivalor", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Techwood_flat_screen_television_from_2010.jpg" },
  { productId: "laptop-15", title: "Schenker VIA14 laptop", author: "A.Savin", license: "FAL", licenseUrl: "https://artlibre.org/licence/lal/en", sourceUrl: "https://commons.wikimedia.org/wiki/File:Schenker_VIA14_Laptop_asv2021-01.jpg" },
  { productId: "tablet", title: "Tablet computer", author: "KK IN HK", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Tablet_computer.jpg" },
  { productId: "headphones", title: "Headphones", author: "Atorero (Alexander Kozlov)", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Headphones.jpg" },
];

export function getPhotoCredit(productId: string): PhotoCredit | undefined {
  return PHOTO_CREDITS.find((credit) => credit.productId === productId);
}

export const FREE_DELIVERY_THRESHOLD_PENCE = 3500;
export const STANDARD_DELIVERY_PENCE = 399;
export const UNDER_FIVE_LIMIT_PENCE = 500;
export const MAX_QUANTITY_PER_ITEM = 20;

export type CategoryFilter = "all" | ProductCategory | "under-5";
export type SortOrder = "featured" | "price-asc" | "price-desc";

export const CATEGORY_FILTERS: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "All Items" },
  ...DEPARTMENTS,
  { id: "under-5", label: "Under £5" },
];

export const SORT_OPTIONS: { id: SortOrder; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
];

export function formatPrice(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

function matchesQuery(product: Product, keyword: string): boolean {
  const text = [product.name, ...(product.keywords ?? [])].join(" ").toLowerCase();
  if (text.includes(keyword)) return true;
  const words = categoryLabel(product.category).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  return words.some((word) => word === keyword || word === `${keyword}s`);
}

export function filterProducts(
  products: Product[],
  { query = "", category = "all", sort = "featured" }: { query?: string; category?: CategoryFilter; sort?: SortOrder },
): Product[] {
  const keyword = query.trim().toLowerCase();

  const matches = products.filter((product) => {
    if (keyword && !matchesQuery(product, keyword)) return false;
    if (category === "under-5") return product.pricePence < UNDER_FIVE_LIMIT_PENCE;
    if (category !== "all") return product.category === category;
    return true;
  });

  if (sort === "price-asc") return [...matches].sort((a, b) => a.pricePence - b.pricePence);
  if (sort === "price-desc") return [...matches].sort((a, b) => b.pricePence - a.pricePence);
  return matches;
}

export type BasketLines = Record<string, number>;

export type BasketItem = {
  product: Product;
  quantity: number;
  lineTotalPence: number;
};

export function getBasketItems(lines: BasketLines): BasketItem[] {
  return PRODUCTS.filter((product) => (lines[product.id] ?? 0) > 0).map((product) => {
    const quantity = lines[product.id];
    return { product, quantity, lineTotalPence: product.pricePence * quantity };
  });
}

export function countBasketItems(lines: BasketLines): number {
  return getBasketItems(lines).reduce((total, item) => total + item.quantity, 0);
}

export function formatItemCount(count: number): string {
  return `${count} ${count === 1 ? "item" : "items"}`;
}

export type OrderTotals = {
  subtotalPence: number;
  deliveryPence: number;
  totalPence: number;
  qualifiesForFreeDelivery: boolean;
  remainingForFreeDeliveryPence: number;
  freeDeliveryProgressPercent: number;
};

export function calculateTotals(lines: BasketLines): OrderTotals {
  const subtotalPence = getBasketItems(lines).reduce((total, item) => total + item.lineTotalPence, 0);
  const qualifiesForFreeDelivery = subtotalPence >= FREE_DELIVERY_THRESHOLD_PENCE;
  const deliveryPence = subtotalPence === 0 || qualifiesForFreeDelivery ? 0 : STANDARD_DELIVERY_PENCE;

  return {
    subtotalPence,
    deliveryPence,
    totalPence: subtotalPence + deliveryPence,
    qualifiesForFreeDelivery,
    remainingForFreeDeliveryPence: Math.max(0, FREE_DELIVERY_THRESHOLD_PENCE - subtotalPence),
    freeDeliveryProgressPercent: Math.min(100, (subtotalPence / FREE_DELIVERY_THRESHOLD_PENCE) * 100),
  };
}

export const PRACTICE_CARD = {
  bankName: "Library Bank",
  cardholderName: "SAM TAYLOR",
  cardNumber: "4532 0123 4567 8901",
  sortCode: "00-00-00",
  accountNumber: "12093653",
  expiry: "12/35",
  cvv: "321",
} as const;

export type DeliveryDetails = {
  fullName: string;
  addressLine1: string;
  addressLine2: string;
  townOrCity: string;
  postcode: string;
};

export type CardDetails = {
  nameOnCard: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
};

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export function validateDeliveryDetails(details: DeliveryDetails): FieldErrors<DeliveryDetails> {
  const errors: FieldErrors<DeliveryDetails> = {};
  if (!details.fullName.trim()) errors.fullName = "Please type your full name.";
  if (!details.addressLine1.trim()) errors.addressLine1 = "Please type the first line of your address.";
  if (!details.townOrCity.trim()) errors.townOrCity = "Please type your town or city.";
  if (!details.postcode.trim()) errors.postcode = "Please type your postcode.";
  return errors;
}

const digitsOnly = (value: string) => value.replace(/\s+/g, "");

export function formatCardNumberInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

// The slash is only added while typing forwards, so Backspace can still remove it.
export function formatExpiryInput(value: string, previous = ""): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length > 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  if (digits.length === 2 && value.length > previous.length) return `${digits}/`;
  return digits;
}

export function formatCvvInput(value: string): string {
  return value.replace(/\D/g, "").slice(0, 3);
}

/** Checks the details look like a card, without checking which card it is. */
export function validateCardFormat(details: CardDetails): FieldErrors<CardDetails> {
  const errors: FieldErrors<CardDetails> = {};

  if (!details.nameOnCard.trim()) errors.nameOnCard = "Please type the name shown on the card.";

  const cardNumber = digitsOnly(details.cardNumber);
  if (!cardNumber) {
    errors.cardNumber = "Please type the 16-digit card number.";
  } else if (!/^\d{16}$/.test(cardNumber)) {
    errors.cardNumber = "A card number has 16 digits. Only type numbers (spaces are fine).";
  }

  const expiry = details.expiry.replace(/\s+/g, "");
  if (!expiry) {
    errors.expiry = `Please type the expiry date, like ${PRACTICE_CARD.expiry}.`;
  } else if (!/^\d{2}\/?\d{2}$/.test(expiry)) {
    errors.expiry = `Type the expiry date as month and year, like ${PRACTICE_CARD.expiry}.`;
  }

  const cvv = details.cvv.trim();
  if (!cvv) {
    errors.cvv = "Please type the 3-digit security code.";
  } else if (!/^\d{3}$/.test(cvv)) {
    errors.cvv = "The security code is 3 numbers.";
  }

  return errors;
}

export function isPracticeCardNumber(cardNumber: string): boolean {
  return digitsOnly(cardNumber) === digitsOnly(PRACTICE_CARD.cardNumber);
}

/** Checks the details against the Sam Taylor practice card. Westford Bank cards are checked by the bank instead. */
export function validateCardDetails(details: CardDetails): FieldErrors<CardDetails> {
  const errors = validateCardFormat(details);

  const name = details.nameOnCard.trim().replace(/\s+/g, " ").toUpperCase();
  if (!errors.nameOnCard && name !== PRACTICE_CARD.cardholderName) {
    errors.nameOnCard = "The name does not match the card. Check the spelling against your card.";
  }
  if (!errors.cardNumber && !isPracticeCardNumber(details.cardNumber)) {
    errors.cardNumber = "Your card number is incorrect. Check each group of 4 numbers against your card.";
  }
  if (!errors.expiry && details.expiry.replace(/[\s/]/g, "") !== PRACTICE_CARD.expiry.replace("/", "")) {
    errors.expiry = "Your expiry date is incorrect. Check the date on your card.";
  }
  if (!errors.cvv && details.cvv.trim() !== PRACTICE_CARD.cvv) {
    errors.cvv = "Your security code is incorrect. It is the 3 numbers on the back of your card.";
  }

  return errors;
}
