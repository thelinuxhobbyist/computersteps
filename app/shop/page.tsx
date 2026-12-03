import type { Metadata } from "next";
import ShopGate from "../components/shop/ShopGate";
import ShopCatalog from "./ShopCatalog";
import { SHOP_NAME } from "./shop-data";

export const metadata: Metadata = {
  title: `${SHOP_NAME} | Computer Steps`,
  description: "Practise online shopping safely: search for items, fill a basket and check out with a pretend bank card.",
};

export default function ShopPage() {
  return (
    <ShopGate>
      <ShopCatalog />
    </ShopGate>
  );
}
