import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { ToastContainer } from "@/components/ui";

export function RootLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <Outlet />
      </main>
      <ToastContainer />
    </div>
  );
}
