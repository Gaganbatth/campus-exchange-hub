import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { FiMapPin, FiTrash2, FiEdit, FiPackage } from "react-icons/fi";

import { useAuth } from "../context/AuthContext";
import "../styles/MyListings.css";

function MyListings() {
  const { token, isLoggedIn } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://localhost:5000/api/products/my",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setProducts(response.data.products || []);
    } catch (err) {
      console.error("Error fetching my listings:", err);
      setError(err.response?.data?.message || "Unable to load your listings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn && token) {
      fetchMyProducts();
    } else {
      setLoading(false);
    }
  }, [isLoggedIn, token]);

  const handleStatusChange = async (product) => {
    const newStatus = product.status === "Available" ? "Sold" : "Available";

    try {
      await axios.put(
        `http://localhost:5000/api/products/${product._id}/status`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setProducts((previous) =>
        previous.map((item) =>
          item._id === product._id ? { ...item, status: newStatus } : item,
        ),
      );
    } catch (err) {
      console.error("Status update error:", err);
      alert(err.response?.data?.message || "Unable to update product status.");
    }
  };

  const handleDelete = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this listing?",
    );

    if (!confirmed) return;

    try {
      await axios.delete(`http://localhost:5000/api/products/${productId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProducts((previous) =>
        previous.filter((product) => product._id !== productId),
      );

      alert("Product deleted successfully!");
    } catch (err) {
      console.error("Delete product error:", err);
      alert(err.response?.data?.message || "Unable to delete this product.");
    }
  };

  if (!isLoggedIn) {
    return (
      <section className="my-listings-page">
        <div className="my-listings-message">
          <FiPackage />
          <h2>Please Login First</h2>
          <p>Login to view and manage your product listings.</p>
          <Link to="/login" className="listings-login-btn">
            Login Now
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="my-listings-page">
      <div className="my-listings-container">
        <div className="my-listings-heading">
          <div>
            <span className="listings-tag">YOUR CAMPUS STORE</span>
            <h1>My Listings</h1>
            <p>Manage the products you have listed for sale.</p>
          </div>

          <Link to="/sell" className="add-listing-btn">
            + Add New Product
          </Link>
        </div>

        {loading ? (
          <p className="my-listings-message-text">Loading your listings...</p>
        ) : error ? (
          <p className="my-listings-error">{error}</p>
        ) : products.length === 0 ? (
          <div className="my-listings-empty">
            <FiPackage />
            <h2>No Listings Yet</h2>
            <p>You haven't listed any products yet.</p>
            <Link to="/sell" className="add-listing-btn">
              Sell Your First Product
            </Link>
          </div>
        ) : (
          <>
            <p className="listings-count">
              {products.length} product
              {products.length !== 1 ? "s" : ""} listed
            </p>

            <div className="my-listings-grid">
              {products.map((product) => (
                <div className="my-listing-card" key={product._id}>
                  <Link
                    to={`/product/${product._id}`}
                    className="my-listing-image"
                  >
                    {product.images?.length > 0 ? (
                      <img
                        src={product.images[0].url}
                        alt={product.productName}
                      />
                    ) : (
                      <div className="listing-no-image">No Image Available</div>
                    )}

                    <span
                      className={`listing-status ${
                        product.status === "Sold" ? "sold" : "available"
                      }`}
                    >
                      {product.status || "Available"}
                    </span>
                  </Link>

                  <div className="my-listing-info">
                    <span className="listing-category">{product.category}</span>

                    <h3>{product.productName}</h3>

                    <p className="listing-price">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </p>

                    <p className="listing-location">
                      <FiMapPin />
                      {product.location}
                    </p>

                    <div className="listing-actions">
                      <Link
                        to={`/sell/${product._id}`}
                        className="listing-status-btn"
                      >
                        <FiEdit />
                        Edit Product
                      </Link>

                      <button
                        type="button"
                        className="listing-status-btn"
                        onClick={() => handleStatusChange(product)}
                      >
                        <FiPackage />
                        Mark as{" "}
                        {product.status === "Sold" ? "Available" : "Sold"}
                      </button>

                      <button
                        type="button"
                        className="listing-delete-btn"
                        onClick={() => handleDelete(product._id)}
                        aria-label="Delete listing"
                        title="Delete listing"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default MyListings;
