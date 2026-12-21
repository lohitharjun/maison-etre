import { check } from "../utils/dbError.js";
import { LOW_STOCK_THRESHOLD } from "../config/constants.js";

export async function getDashboard(db) {
  const { data, error } = await db.rpc("admin_dashboard", { p_low_stock: LOW_STOCK_THRESHOLD });
  check(error);
  return {
    ordersTotal: data.orders_total,
    ordersToday: data.orders_today,
    ordersByStatus: data.orders_by_status,
    revenueBooked: Number(data.revenue_booked),
    revenueCollected: Number(data.revenue_collected),
    revenue30d: Number(data.revenue_30d),
    productsActive: data.products_active,
    lowStock: data.low_stock,
    outOfStock: data.out_of_stock,
    lowStockThreshold: LOW_STOCK_THRESHOLD,
    recentOrders: data.recent_orders.map((o) => ({
      id: o.id, orderNumber: o.order_number, status: o.status, total: Number(o.total), createdAt: o.created_at, customer: o.customer,
    })),
  };
}
