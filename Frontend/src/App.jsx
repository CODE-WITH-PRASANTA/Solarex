
import React, { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";

// Context
import { ShopProvider } from "./context/ShopContext";

// Components
import EnquiryPopup from "./Components/EnquiryPopup/EnquiryPopup";
import Loader from "./Components/Loader/Loader";
import Navbar from "./Components/Navbar/Navbar";
import Footer from "./Components/Footer/Footer";
import Topbar from "./Components/Topbar/Topbar";
import FloatingIcons from "./Components/FloatingIcons/FloatingIcons";
import Breadcrumb from "./Components/Breadcrumb/Breadcrumb";

// Pages
import Home from "./Pages/Home/Home";
import About from "./Pages/About/About";
import Contact from "./Pages/Contact/Contact";
import Faq from "./Pages/Faq/Faq";
import Ourteam from "./Pages/Ourteam/Ourteam";
import TeamDetails from "./Pages/TeamDetails/TeamDetails";
import Commercial from "./Pages/Commercial/Commercial";
import Residential from "./Pages/Residential/Residential";
import Blog from "./Pages/Blog/Blog";
import Gallary from "./Pages/Gallary/Gallary";
import Product from "./Pages/Product/Product";
import ProductDetails from "./Pages/ProductDetails/ProductDetails";
import Cart from "./Pages/Cart/Cart";
import Wishlist from "./Pages/Wishlist/Wishlist";
import Account from "./Pages/Account/Account";
import Login from "./Components/Login/Login";

// Service Components
import Solarinstallation from "./Components/Solarinstallation/Solarinstallation";
import Solarmaintainance from "./Components/Solarmaintainance/Solarmaintainance";
import EVcharger from "./Pages/EVcharger/EVcharger";

// Other Components
import TermandconditionMain from "./Components/TermandconditionMain/TermandconditionMain";
import Privicypolicy from "./Components/Privicypolicy/Privicypolicy";
import Blogdetails from "./Components/Blogdetails/Blogdetails";

// Scroll to top whenever route changes
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }, [pathname]);

  return null;
};

// Login API
const loginFn = async ({ user, password, remember }) => {
  const res = await fetch("/api/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ user, password, remember }),
  });

  if (!res.ok) {
    throw new Error("Login failed");
  }
};

// Not Found Page
const NotFound = () => (
  <div style={{ textAlign: "center", padding: "80px 16px" }}>
    <h1>Page not found</h1>

    <Link
      to="/"
      style={{
        color: "#7D1204",
        fontWeight: 700,
      }}
    >
      Back to home
    </Link>
  </div>
);

const App = () => {
  return (
    <BrowserRouter>
      <ShopProvider>
        <EnquiryPopup />
        <Loader />

        <ScrollToTop />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            minHeight: "100vh",
          }}
        >
          <Topbar />
          <Navbar />

        <main style={{ flex: 1 }}>
          <Routes>
            {/* Home */}
            <Route path="/" element={<Home />} />

            {/* Login & Sign Up */}
            <Route path="/login" element={<Login initialMode="login" />} />
            <Route path="/signup" element={<Login initialMode="signup" />} />

            {/* General Pages */}
            <Route path="/breadcrumb" element={<Breadcrumb />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<Faq />} />

            {/* Packages */}
            <Route
              path="/packages/residential"
              element={<Residential />}
            />

            <Route
              path="/packages/commercial"
              element={<Commercial />}
            />

            {/* Services */}
            <Route
              path="/services/solar-panel-installation"
              element={<Solarinstallation />}
            />

            <Route
              path="/services/solar-maintenance"
              element={<Solarmaintainance />}
            />

            <Route
              path="/services/ev-charging"
              element={<EVcharger />}
            />

            {/* Team */}
            <Route path="/our-team" element={<Ourteam />} />
            <Route path="/team-details" element={<TeamDetails />} />

            {/* Legal Pages */}
            <Route
              path="/terms"
              element={<TermandconditionMain />}
            />

            <Route
              path="/privacy-policy"
              element={<Privicypolicy />}
            />

            {/* Blog */}
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<Blogdetails />} />
            <Route path="/blog-details" element={<Blogdetails />} />

            {/* Gallery */}
            <Route path="/gallery" element={<Gallary />} />

            {/* Products */}
            <Route path="/product" element={<Product />} />
            <Route path="/product/:slug" element={<ProductDetails />} />

            {/* Cart & Wishlist */}
            <Route path="/cart" element={<Cart />} />
            <Route path="/wishlist" element={<Wishlist />} />

            {/* User Account */}
            <Route path="/account" element={<Account />} />

            {/* Individual Product Details */}
            <Route
              path="/product-details/:id"
              element={<Product />}
            />

            {/* Wrong URL */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

          <Footer />
          <FloatingIcons />
        </div>
      </ShopProvider>
    </BrowserRouter>
  );
};

export default App;
