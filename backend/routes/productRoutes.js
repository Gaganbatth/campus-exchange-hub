const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  addProduct,
  getAllProducts,
  getProductById,
  getMyProducts,
  getWishlist,
  toggleWishlist,
  deleteProduct,
  updateProductStatus,
  updateProduct,
} = require("../controllers/productController");

// Get all products
router.get("/", getAllProducts);

// Get logged-in user's products
router.get("/my", protect, getMyProducts);

// Get logged-in user's wishlist
router.get("/wishlist", protect, getWishlist);

// Add or remove product from wishlist
router.post("/:id/wishlist", protect, toggleWishlist);

// Update product status
router.put("/:id/status", protect, updateProductStatus);

// Update product details
router.put("/:id", protect, updateProduct);

// Get a single product by ID
router.get("/:id", getProductById);

// Add a new product
router.post("/", protect, addProduct);

// Delete a product
router.delete("/:id", protect, deleteProduct);

module.exports = router;
