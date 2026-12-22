
import OrdersClient from "@/components/admin/orders/OrdersClient";

export const metadata = {
  title: "Orders | Admin Panel",
  description: "Manage customer orders",
};

export default function OrdersPage() {
  return <OrdersClient />;
}
