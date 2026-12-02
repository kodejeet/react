// ============================================================================
// 07 - LAYOUT
// ============================================================================
// <Outlet /> is where the matched child route renders. the original version
// also rendered <About />, <Home /> and <Contact /> here, so every route showed
// every page. the shell should only render the shell.
// ============================================================================

import { Outlet } from "react-router-dom";
import Header from "./components/Header/Header.jsx";
import Footer from "./components/Footer/Footer.jsx";

function Layout() {
  return (
    <>
      <Header />
      <main className="min-h-[70vh]">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export default Layout;
