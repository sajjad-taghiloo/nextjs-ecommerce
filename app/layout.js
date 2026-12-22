
import Navbar from "@/components/Navbar";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";

export const metadata = {
  title: "My Store",
  description: "My Store - Online Shopping",
};

export default async function RootLayout({ children }) {
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    getStoreSettings(),
  ]);

  return (
    <html lang="en">
      <body className="min-h-full flex flex-col">
        <Navbar
          user={user}
          storeName={settings.storeName}
        />

        <main className="flex-1">
          {children}
        </main>
      </body>
    </html>
  );
}
