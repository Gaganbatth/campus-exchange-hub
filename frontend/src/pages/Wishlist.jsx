import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { FiHeart, FiMapPin, FiTrash2 } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import "../styles/Wishlist.css";

function Wishlist() {
  const { token, isLoggedIn } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://localhost:5000/api/products/wishlist",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setProducts(response.data.products || []);
    } catch (err) {
      console.error("Fetch Wishlist Error:", err);
      setError(err.response?.data?.message || "Unable to load your wishlist.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn && token) {
      fetchWishlist();
    } else {
      setLoading(false);
    }
  }, [isLoggedIn, token]);

  const removeFromWishlist = async (productId) => {
    try {
      await axios.post(
        `http://localhost:5000/api/products/${productId}/wishlist`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setProducts((previousProducts) =>
        previousProducts.filter((product) => product._id !== productId),
      );
    } catch (err) {
      console.error("Remove Wishlist Error:", err);
      alert(
        err.response?.data?.message ||
          "Unable to remove product from wishlist.",
      );
    }
  };

  if (!isLoggedIn) {
    return (
      <section className="wishlist-page">
        <div className="wishlist-message">
          <FiHeart className="wishlist-empty-icon" />
          <h2>Login to View Your Wishlist</h2>
          <p>Please log in to see the products you have saved.</p>
          <Link to="/login" className="wishlist-primary-btn">
            Login Now
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="wishlist-page">
      <div className="wishlist-container">
        <div className="wishlist-heading">
          <span className="wishlist-tag">YOUR SAVED ITEMS</span>
          <h1>My Wishlist</h1>
          <p>All the products you have saved in one place.</p>
        </div>

        {loading ? (
          <p className="wishlist-status">Loading your wishlist...</p>
        ) : error ? (
          <p className="wishlist-status wishlist-error">{error}</p>
        ) : products.length === 0 ? (
          <div className="wishlist-message">
            <FiHeart className="wishlist-empty-icon" />
            <h2>Your Wishlist is Empty</h2>
            <p>Explore the marketplace and save products you like.</p>
            <Link to="/" className="wishlist-primary-btn">
              Explore Products
            </Link>
          </div>
        ) : (
          <>
            <p className="wishlist-count">
              {products.length} saved{" "}
              {products.length === 1 ? "product" : "products"}
            </p>

            <div className="wishlist-grid">
              {products.map((product) => (
                <div className="wishlist-card" key={product._id}>
                  <Link
                    to={`/product/${product._id}`}
                    className="wishlist-card-link"
                  >
                    <div className="wishlist-image">
                      {product.images?.length > 0 ? (
                        <img
                          src={product.images[0].url}
                          alt={product.productName}
                        />
                      ) : (
                        <div className="wishlist-no-image">
                          No Image Available
                        </div>
                      )}

                      <span
                        className={`wishlist-product-status ${
                          product.status === "Sold" ? "sold" : ""
                        }`}
                      >
                        {product.status}
                      </span>
                    </div>

                    <div className="wishlist-info">
                      <span className="wishlist-category">
                        {product.category}
                      </span>

                      <h3>{product.productName}</h3>

                      <p className="wishlist-price">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </p>

                      <p className="wishlist-location">
                        <FiMapPin />
                        {product.location}
                      </p>
                    </div>
                  </Link>

                  <button
                    className="wishlist-remove-btn"
                    onClick={() => removeFromWishlist(product._id)}
                  >
                    <FiTrash2 />
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default Wishlist;
