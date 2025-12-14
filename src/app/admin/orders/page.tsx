import { OrdersClient } from "@/components/admin/orders/OrdersClient";

export default function OrdersPage() {
  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold font-headline">Order</h1>
          <p className="text-muted-foreground">28 orders found</p>
        </div>
      </div>
      <OrdersClient />
    </div>
  );
}
