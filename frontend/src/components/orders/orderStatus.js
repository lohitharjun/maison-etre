export const STATUS_LABEL = { pending: "Placed", processing: "Processing", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };
export const STEPS = ["pending", "processing", "shipped", "delivered"];
// Same rules as the database function (the server enforces them; this only decides which buttons to show).
export const NEXT_STATUSES = { pending: ["processing", "cancelled"], processing: ["shipped", "cancelled"], shipped: ["delivered", "cancelled"], delivered: [], cancelled: [] };
export const PAYMENT_LABEL = { cod: "Cash on delivery" };
