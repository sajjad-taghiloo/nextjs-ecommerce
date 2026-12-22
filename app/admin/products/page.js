
import ProductsClient from "@/components/admin/products/ProductsClient";

export const metadata = {
  title: "Products | Admin Panel",
  description: "Manage store products",
};

export default function AdminProductsPage() {
  return <ProductsClient />;
}
