import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ShopGate from "../../components/shop/ShopGate";
import ProductDetail from "./ProductDetail";
import { PRODUCTS, SHOP_NAME, getProduct } from "../shop-data";

type ProductPageProps = {
  params: Promise<{ productId: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ productId: product.id }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = getProduct((await params).productId);
  return {
    title: product ? `${product.name} | ${SHOP_NAME} | Computer Steps` : `${SHOP_NAME} | Computer Steps`,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { productId } = await params;
  if (!getProduct(productId)) notFound();
  return (
    <ShopGate>
      <ProductDetail productId={productId} />
    </ShopGate>
  );
}
