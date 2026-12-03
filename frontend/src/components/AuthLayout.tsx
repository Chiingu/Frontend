import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";

export default function AuthLayout()
{
  return (
    <div className = "flex flex-col justify-between h-screen">
      <Header />
      <Outlet />
      <Footer />
    </div>
  );
}