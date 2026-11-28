import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { FiMapPin, FiHeart, FiFolder, FiUser, FiClock } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import "../styles/FeaturedProducts.css";

// Convert product date into readable time
const getTimeAgo = (date) => {
  if (!date) return "Recently posted";

  const seconds = Math.floor((new Date() - new Date(date)) / 1000);

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60)
    return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ${days === 1 ? "day" : "days"} ago`;

  const months = Math.floor(days / 30);
  if (months < 12) return `${months} ${months === 1 ? "month" : "months"} ago`;

  const years = Math.floor(months / 12);
  return `${years} ${years === 1 ? "year" : "years"} ago`;
};

function FeaturedProducts({ searchQuery, selectedCategory }) {
  const [products, setProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingIds, setUpdatingIds] = useState([]);
  const [sortOption, setSortOption] = useState("newest");

  const { token, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  // Fetch all products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/products");

        setProducts(response.data.products || []);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("Unable to load products right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Fetch wishlist
  useEffect(() => {
    const fetchWishlist = async () => {
      if (!isLoggedIn || !token) {
        setWishlistIds([]);
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5000/api/products/wishlist",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setWishlistIds(
          (response.data.products || []).map((product) => product._id),
        );
      } catch (err) {
        console.error("Error fetching wishlist:", err);
      }
    };

    fetchWishlist();
  }, [isLoggedIn, token]);

  // Add or remove product from wishlist
  const handleWishlist = async (productId) => {
    if (!isLoggedIn || !token) {
      alert("Please login to add products to your wishlist.");
      navigate("/login");
      return;
    }

    if (updatingIds.includes(productId)) return;

    setUpdatingIds((previous) => [...previous, productId]);

    try {
      const response = await axios.post(
        `http://localhost:5000/api/products/${productId}/wishlist`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setWishlistIds((previous) =>
        response.data.isWishlisted
          ? [...previous, productId]
          : previous.filter((id) => id !== productId),
      );
    } catch (err) {
      console.error("Wishlist Error:", err);
      alert(
        err.response?.data?.message ||
          "Unable to update wishlist. Please try again.",
      );
    } finally {
      setUpdatingIds((previous) => previous.filter((id) => id !== productId));
    }
  };

  // Search and category filtering
  const filteredProducts = products.filter((product) => {
    const searchText = (searchQuery || "").trim().toLowerCase();

    const matchesSearch =
      !searchText ||
      product.productName?.toLowerCase().includes(searchText) ||
      product.category?.toLowerCase().includes(searchText) ||
      product.description?.toLowerCase().includes(searchText) ||
      product.location?.toLowerCase().includes(searchText);

    const matchesCategory =
      !selectedCategory || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortOption) {
      case "lowToHigh":
        return Number(a.price) - Number(b.price);

      case "highToLow":
        return Number(b.price) - Number(a.price);

      case "oldest":
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);

      case "newest":
      default:
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }
  });

  return (
    <section className="featured-section" id="products">
      <div className="featured-container">
        {/* Section Heading */}
        <div className="featured-heading">
          <div>
            <span className="featured-tag">CAMPUS MARKETPLACE</span>

            <h2>
              {selectedCategory
                ? `${selectedCategory} Products`
                : "Featured Products"}
            </h2>

            <p>Discover great deals from fellow students.</p>
          </div>

          <Link to="/products" className="view-all-btn">
            View All Products →
          </Link>
        </div>

        {/* Sorting */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="products-sort">
            <label htmlFor="sort-products">Sort by:</label>

            <select
              id="sort-products"
              value={sortOption}
              onChange={(event) => setSortOption(event.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="lowToHigh">Price: Low to High</option>
              <option value="highToLow">Price: High to Low</option>
            </select>
          </div>
        )}

        {/* Products */}
        {loading ? (
          <p className="products-message">Loading products...</p>
        ) : error ? (
          <p className="products-message error-message">{error}</p>
        ) : sortedProducts.length === 0 ? (
          <p className="products-message">
            {searchQuery?.trim() || selectedCategory
              ? "No matching products found. Try changing your search or category."
              : "No products available yet. Be the first to sell something!"}
          </p>
        ) : (
          <div className="featured-grid">
            {sortedProducts.slice(0, 6).map((product) => {
              const isWishlisted = wishlistIds.includes(product._id);
              const isSold = product.status?.toLowerCase() === "sold";

              const sellerName =
                product.seller?.name ||
                product.seller?.username ||
                product.sellerName ||
                "Student";

              return (
                <div className="featured-card" key={product._id}>
                  {/* Image Area */}
                  <div className="featured-image">
                    <Link to={`/product/${product._id}`}>
                      {product.images?.length > 0 ? (
                        <img
                          src={product.images[0].url}
                          alt={product.productName}
                        />
                      ) : (
                        <div className="no-product-image">
                          No Image Available
                        </div>
                      )}
                    </Link>

                    {/* Sold Badge */}
                    {isSold && <span className="sold-badge">SOLD</span>}

                    {/* Wishlist Button */}
                    <button
                      type="button"
                      className={`wishlist-heart ${
                        isWishlisted ? "active" : ""
                      }`}
                      onClick={() => handleWishlist(product._id)}
                      disabled={updatingIds.includes(product._id)}
                      aria-label={
                        isWishlisted
                          ? "Remove from wishlist"
                          : "Add to wishlist"
                      }
                    >
                      <FiHeart />
                    </button>
                  </div>

                  {/* Product Information */}
                  <div className="featured-info">
                    <h3>{product.productName}</h3>

                    {/* Category and Seller */}
                    <div className="product-meta-row">
                      <span>
                        <FiFolder />
                        {product.category}
                      </span>

                      <span>
                        <FiUser />
                        {sellerName}
                      </span>
                    </div>

                    {/* Location and Time */}
                    <div className="product-meta-row">
                      <span>
                        <FiMapPin />
                        {product.location}
                      </span>

                      <span>
                        <FiClock />
                        {getTimeAgo(product.createdAt)}
                      </span>
                    </div>

                    {/* Condition */}
                    <div className="condition-row">
                      <span className="product-condition">
                        {product.condition}
                      </span>
                    </div>

                    {/* Price */}
                    <p className="product-price">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </p>

                    {/* View Details Button */}
                    {isSold ? (
                      <button
                        type="button"
                        className="product-details-btn sold-button"
                        disabled
                      >
                        Sold Out
                      </button>
                    ) : (
                      <Link
                        to={`/product/${product._id}`}
                        className="product-details-btn"
                      >
                        View Details
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedProducts;
