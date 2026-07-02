import { createBrowserRouter } from "react-router-dom";
import { RootLayout } from "@/components/layouts/RootLayout";
import { PropertyPicker } from "@/screens/properties/PropertyPicker";
import { Dashboard } from "@/screens/dashboard/Dashboard";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: "/", element: <PropertyPicker /> },
      { path: "/dashboard", element: <Dashboard /> },
    ],
  },
]);
