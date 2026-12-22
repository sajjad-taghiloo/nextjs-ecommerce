
import pool from "@/lib/db";

export async function getStoreSettings() {
  try {
    const result = await pool.query(`
      SELECT
        store_name,
        store_email,
        phone,
        currency,
        timezone,
        store_description,
        maintenance_mode,
        email_notifications,
        order_notifications,
        auto_confirm_orders
      FROM store_settings
      WHERE id = 1
    `);

    if (!result.rows.length) {
      return {
        storeName: "My Store",
        storeEmail: "support@mystore.com",
        currency: "USD",
      };
    }

    const row = result.rows[0];

    return {
      storeName: row.store_name,
      storeEmail: row.store_email,
      storePhone: row.phone,
      currency: row.currency,
      timezone: row.timezone,
      storeDescription: row.store_description,
      maintenanceMode: row.maintenance_mode,
      emailNotifications: row.email_notifications,
      orderNotifications: row.order_notifications,
      autoConfirmOrders: row.auto_confirm_orders,
    };
  } catch (error) {
    console.error("Get store settings error:", error);
    throw error;
  }
}
