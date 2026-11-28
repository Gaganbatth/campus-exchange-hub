import { useState } from "react";
import "./App.css";
import { Routes, Route } from "react-router-dom";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Categories from "./components/Categories";
import FeaturedProducts from "./components/FeaturedProducts";
import Statistics from "./components/Statistics";
import HowItWorks from "./components/HowItWorks";
import Features from "./components/Features";
import BackToTop from "./components/BackToTop";

// Pages
import Wishlist from "./pages/Wishlist";
import SellProduct from "./pages/SellProduct";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import ProductDetails from "./pages/ProductDetails";
import MyListings from "./pages/MyListings";

// Home Page
function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  return (
    <>
      <Hero searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      <Categories
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />

      <FeaturedProducts
        searchQuery={searchQuery}
        selectedCategory={selectedCategory}
      />

      <Statistics />

      <HowItWorks />

      <Features />

      <BackToTop />
    </>
  );
}

// Main App
function App() {
  return (
    <div className="app">
      <Navbar />

      <main>
        <Routes>
          {/* Home Page */}
          <Route path="/" element={<Home />} />

          {/* Add and Edit Product */}
          <Route path="/sell/:id?" element={<SellProduct />} />

          {/* Authentication */}
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />

          {/* Product Details */}
          <Route path="/product/:id" element={<ProductDetails />} />

          {/* User Listings and Wishlist */}
          <Route path="/mylistings" element={<MyListings />} />
          <Route path="/wishlist" element={<Wishlist />} />
        </Routes>
      </main>

      {/* Footer */}
      <Footer />

      {/* Toast Notifications */}
      <ToastContainer
        position="top-right"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="colored"
      />
    </div>
  );
}

export default App;
