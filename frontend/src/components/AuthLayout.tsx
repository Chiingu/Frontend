import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";

export default function AuthLayout()
{
  return (
    <div className="flex min-h-screen flex-col justify-between">
      <Header />
      <Outlet />
      <Footer />
    </div>
  );
}