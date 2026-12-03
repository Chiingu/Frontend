import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

export default function AppLayout() {
  return (
    <div className="flex h-dvh flex-col">
      <Header showUser />
      <div className="flex min-h-0 flex-1 gap-4 p-4">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-y-auto pb-20 ">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}