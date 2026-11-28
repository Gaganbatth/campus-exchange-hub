import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { FiUploadCloud, FiArrowLeft, FiX } from "react-icons/fi";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { uploadImageToCloudinary } from "../services/cloudinary";

import "../styles/SellProduct.css";

function SellProduct() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { token, isLoggedIn } = useAuth();

  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    productName: "",
    category: "",
    price: "",
    condition: "",
    location: "",
    phone: "",
    description: "",
  });

  const [images, setImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const [imageError, setImageError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingProduct, setFetchingProduct] = useState(isEdit);

  // Fetch existing product when editing
  useEffect(() => {
    if (!isEdit) return;

    const fetchProduct = async () => {
      if (!isLoggedIn || !token) {
        navigate("/login");
        return;
      }

      try {
        setFetchingProduct(true);

        const response = await axios.get(
          `http://localhost:5000/api/products/${id}`,
        );

        const product = response.data.product;

        setFormData({
          productName: product.productName || "",
          category: product.category || "",
          price: product.price ?? "",
          condition: product.condition || "",
          location: product.location || "",
          phone: product.phone || "",
          description: product.description || "",
        });

        setExistingImages(product.images || []);
      } catch (err) {
        console.error("Fetch Product Error:", err);

        toast.error(
          err.response?.data?.message || "Unable to load product details.",
        );
      } finally {
        setFetchingProduct(false);
      }
    };

    fetchProduct();
  }, [id, isEdit, isLoggedIn, token, navigate]);

  // Create and clean up image previews
  useEffect(() => {
    const urls = images.map((image) => URL.createObjectURL(image));

    setImagePreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [images]);

  // Handle form input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Select new images
  const handleImageChange = (event) => {
    const selectedFiles = Array.from(event.target.files);

    setImageError("");

    if (existingImages.length + images.length + selectedFiles.length > 5) {
      toast.error("You can upload a maximum of 5 images.");
      event.target.value = "";
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) => !file.type.startsWith("image/"),
    );

    if (invalidFile) {
      toast.error("Please select image files only.");
      event.target.value = "";
      return;
    }

    setImages((previous) => [...previous, ...selectedFiles]);

    event.target.value = "";
  };

  // Remove an existing Cloudinary image
  const removeExistingImage = (indexToRemove) => {
    setExistingImages((previous) =>
      previous.filter((_, index) => index !== indexToRemove),
    );
  };

  // Remove a newly selected image
  const removeNewImage = (indexToRemove) => {
    setImages((previous) =>
      previous.filter((_, index) => index !== indexToRemove),
    );
  };

  // Submit product
  const handleSubmit = async (event) => {
    event.preventDefault();

    setImageError("");

    if (!isLoggedIn || !token) {
      toast.error("Please login before listing a product.");
      navigate("/login");
      return;
    }

    const totalImages = existingImages.length + images.length;

    if (totalImages === 0) {
      toast.error("Please select at least one product image.");
      return;
    }

    if (totalImages > 5) {
      toast.error("You can upload a maximum of 5 images.");
      return;
    }

    try {
      setLoading(true);

      // Upload newly selected images to Cloudinary
      const uploadedImages = await Promise.all(
        images.map((image) => uploadImageToCloudinary(image, token)),
      );

      // Combine existing images and new uploads
      const allImages = [...existingImages, ...uploadedImages];

      const productData = {
        ...formData,
        price: Number(formData.price),
        images: allImages,
      };

      if (isEdit) {
        // Update existing product
        const response = await axios.put(
          `http://localhost:5000/api/products/${id}`,
          productData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        toast.success(response.data.message || "Product updated successfully!");

        navigate("/mylistings");
      } else {
        // Add new product
        const response = await axios.post(
          "http://localhost:5000/api/products",
          productData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        toast.success(response.data.message || "Product listed successfully!");

        navigate("/");
      }
    } catch (err) {
      console.error("Product Submission Error:", err);

      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Unable to save your product. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Loading existing product
  if (fetchingProduct) {
    return (
      <section className="sell-page">
        <div className="sell-container">
          <p className="my-listings-message-text">Loading product details...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="sell-page">
      <div className="sell-container">
        <Link to="/mylistings" className="sell-back-link">
          <FiArrowLeft /> Back to My Listings
        </Link>

        <div className="sell-heading">
          <span className="sell-tag">CAMPUS MARKETPLACE</span>

          <h1>{isEdit ? "Edit Your Product" : "Sell Your Product"}</h1>

          <p>
            {isEdit
              ? "Update your product information and images."
              : "Have something you no longer need? List it here and connect with fellow students."}
          </p>
        </div>

        <form className="sell-form" onSubmit={handleSubmit}>
          <div className="sell-form-heading">
            <h2>Product Information</h2>
            <p>Fill in the details below to list your product.</p>
          </div>

          {/* Product Name */}
          <div className="sell-field">
            <label htmlFor="productName">Product Name *</label>

            <input
              type="text"
              id="productName"
              name="productName"
              placeholder="Enter product name"
              value={formData.productName}
              onChange={handleChange}
              required
            />
          </div>

          {/* Category and Price */}
          <div className="sell-form-row">
            <div className="sell-field">
              <label htmlFor="category">Category *</label>

              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>
                <option value="Books">Books</option>
                <option value="Stationery">Stationery</option>
                <option value="Electronics">Electronics</option>
                <option value="Hostel Essentials">Hostel Essentials</option>
                <option value="Calculators">Calculators</option>
                <option value="Notes">Notes</option>
              </select>
            </div>

            <div className="sell-field">
              <label htmlFor="price">Price (₹) *</label>

              <input
                type="number"
                id="price"
                name="price"
                placeholder="Enter price"
                min="0"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Condition and Location */}
          <div className="sell-form-row">
            <div className="sell-field">
              <label htmlFor="condition">Product Condition *</label>

              <select
                id="condition"
                name="condition"
                value={formData.condition}
                onChange={handleChange}
                required
              >
                <option value="">Select condition</option>
                <option value="New">New</option>
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Used">Used</option>
              </select>
            </div>

            <div className="sell-field">
              <label htmlFor="location">Location *</label>

              <input
                type="text"
                id="location"
                name="location"
                placeholder="e.g. Hostel A, Block B"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Contact Number */}
          <div className="sell-field">
            <label htmlFor="phone">Contact Number *</label>

            <input
              type="tel"
              id="phone"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          {/* Description */}
          <div className="sell-field">
            <label htmlFor="description">Product Description *</label>

            <textarea
              id="description"
              name="description"
              placeholder="Describe your product, its features and condition..."
              rows="5"
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          {/* Product Images */}
          <div className="sell-image-section">
            <label>Product Images *</label>

            <label htmlFor="productImages" className="sell-upload-box">
              <FiUploadCloud className="upload-icon" />

              <h3>Click to upload product images</h3>

              <p>Select clear images of the product you want to sell.</p>

              <span>Minimum 1 image · Maximum 5 images</span>

              <span className="upload-browse">Browse Images</span>
            </label>

            <input
              type="file"
              id="productImages"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              hidden
            />

            {imageError && <p className="image-error">{imageError}</p>}

            {/* Image Previews */}
            {(existingImages.length > 0 || images.length > 0) && (
              <div className="image-preview-grid">
                {existingImages.map((image, index) => (
                  <div
                    className="image-preview-card"
                    key={image.public_id || index}
                  >
                    <img
                      src={image.url}
                      alt={`Existing product image ${index + 1}`}
                    />

                    <button
                      type="button"
                      className="remove-image-btn"
                      onClick={() => removeExistingImage(index)}
                      aria-label="Remove existing image"
                    >
                      <FiX />
                    </button>
                  </div>
                ))}

                {images.map((image, index) => (
                  <div
                    className="image-preview-card"
                    key={`${image.name}-${index}`}
                  >
                    {imagePreviews[index] && (
                      <img
                        src={imagePreviews[index]}
                        alt={`New product preview ${index + 1}`}
                      />
                    )}

                    <button
                      type="button"
                      className="remove-image-btn"
                      onClick={() => removeNewImage(index)}
                      aria-label="Remove new image"
                    >
                      <FiX />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <p className="image-count">
              {existingImages.length + images.length} of 5 images selected
            </p>
          </div>

          {/* Submit Button */}
          <button type="submit" className="sell-submit-btn" disabled={loading}>
            {loading
              ? "Please Wait..."
              : isEdit
                ? "Update Product"
                : "List My Product"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default SellProduct;
