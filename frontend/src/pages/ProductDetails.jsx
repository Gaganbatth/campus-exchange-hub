import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import {
  FiArrowLeft,
  FiMapPin,
  FiPhone,
  FiMessageCircle,
  FiUser,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import "../styles/ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `http://localhost:5000/api/products/${id}`,
        );

        setProduct(response.data.product || response.data);
      } catch (err) {
        console.error("Error fetching product:", err);
        setError(
          err.response?.data?.message || "Unable to load product details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="product-details-message">Loading product details...</div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-details-message">
        <p>{error || "Product not found."}</p>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  const images = product.images || [];
  const currentImage = images[selectedImage]?.url;

  const sellerName = product.seller?.name || "Campus Student";
  const phone = product.phone || "";

  const whatsappNumber = phone.replace(/\D/g, "");

  const handlePreviousImage = () => {
    setSelectedImage((previous) =>
      previous === 0 ? images.length - 1 : previous - 1,
    );
  };

  const handleNextImage = () => {
    setSelectedImage((previous) =>
      previous === images.length - 1 ? 0 : previous + 1,
    );
  };

  return (
    <section className="product-details-page">
      <div className="product-details-container">
        <Link to="/" className="details-back-link">
          <FiArrowLeft />
          Back to Products
        </Link>

        <div className="product-details-layout">
          {/* Product Image Gallery */}
          <div className="details-gallery">
            <div className="details-main-image">
              {currentImage ? (
                <img src={currentImage} alt={product.productName} />
              ) : (
                <div className="details-no-image">No Image Available</div>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    className="gallery-arrow gallery-prev"
                    onClick={handlePreviousImage}
                    aria-label="Previous image"
                  >
                    <FiChevronLeft />
                  </button>

                  <button
                    type="button"
                    className="gallery-arrow gallery-next"
                    onClick={handleNextImage}
                    aria-label="Next image"
                  >
                    <FiChevronRight />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="details-thumbnail-list">
                {images.map((image, index) => (
                  <button
                    type="button"
                    className={`details-thumbnail ${
                      selectedImage === index ? "active" : ""
                    }`}
                    key={image.public_id || index}
                    onClick={() => setSelectedImage(index)}
                  >
                    <img
                      src={image.url}
                      alt={`${product.productName} ${index + 1}`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="details-information">
            <div className="details-top-info">
              <span className="details-category">{product.category}</span>

              <span
                className={`details-status ${
                  product.status === "Sold" ? "sold" : "available"
                }`}
              >
                {product.status || "Available"}
              </span>
            </div>

            <h1>{product.productName}</h1>

            <p className="details-price">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </p>

            <div className="details-basic-info">
              <div>
                <span>Condition</span>
                <strong>{product.condition}</strong>
              </div>

              <div>
                <span>Location</span>
                <strong>
                  <FiMapPin />
                  {product.location}
                </strong>
              </div>
            </div>

            <div className="details-description">
              <h2>Product Description</h2>
              <p>{product.description}</p>
            </div>

            {/* Seller Information */}
            <div className="details-seller">
              <h2>Seller Information</h2>

              <div className="seller-profile">
                <div className="seller-avatar">
                  <FiUser />
                </div>

                <div>
                  <strong>{sellerName}</strong>
                  <span>Student Seller</span>
                </div>
              </div>

              {product.status !== "Sold" ? (
                <div className="seller-contact-buttons">
                  {phone && (
                    <a href={`tel:${phone}`} className="contact-call-btn">
                      <FiPhone />
                      Call Seller
                    </a>
                  )}

                  {whatsappNumber && (
                    <a
                      href={`https://wa.me/${whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-message-btn"
                    >
                      <FiMessageCircle />
                      Message Seller
                    </a>
                  )}
                </div>
              ) : (
                <p className="sold-message">
                  This product has already been sold.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
