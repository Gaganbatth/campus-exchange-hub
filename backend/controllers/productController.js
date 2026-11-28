const Product = require("../models/Product");
const cloudinary = require("../config/cloudinary");

// Add a new product
const addProduct = async (req, res) => {
  try {
    const {
      productName,
      category,
      price,
      condition,
      location,
      phone,
      description,
      images,
    } = req.body;

    if (
      !productName ||
      !category ||
      price === undefined ||
      !condition ||
      !location ||
      !phone ||
      !description
    ) {
      return res.status(400).json({
        message: "Please fill in all required fields",
      });
    }

    if (!Array.isArray(images) || images.length === 0) {
      return res.status(400).json({
        message: "Please upload at least one product image",
      });
    }

    if (images.length > 5) {
      return res.status(400).json({
        message: "You can upload a maximum of 5 images",
      });
    }

    const validImages = images.every(
      (image) =>
        image &&
        typeof image.url === "string" &&
        image.url.startsWith("https://") &&
        typeof image.public_id === "string" &&
        image.public_id.trim() !== "",
    );

    if (!validImages) {
      return res.status(400).json({
        message: "Invalid product image details",
      });
    }

    const product = await Product.create({
      productName,
      category,
      price,
      condition,
      location,
      phone,
      description,
      images,
      seller: req.user._id,
    });

    res.status(201).json({
      message: "Product added successfully",
      product,
    });
  } catch (error) {
    console.error("Add Product Error:", error.message);

    res.status(500).json({
      message: "Server error while adding product",
    });
  }
};

// Get all products
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("seller", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Get Products Error:", error.message);

    res.status(500).json({
      message: "Server error while fetching products",
    });
  }
};

// Get a single product by ID
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "seller",
      "name email",
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({ product });
  } catch (error) {
    console.error("Get Product Error:", error.message);

    res.status(500).json({
      message: "Server error while fetching product",
    });
  }
};

// Get products listed by the logged-in user
const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({
      seller: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Get My Products Error:", error.message);

    res.status(500).json({
      message: "Server error while fetching your products",
    });
  }
};

// Get the logged-in user's wishlist
const getWishlist = async (req, res) => {
  try {
    const products = await Product.find({
      wishlist: req.user._id,
    })
      .populate("seller", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Get Wishlist Error:", error.message);

    res.status(500).json({
      message: "Server error while fetching wishlist",
    });
  }
};

// Add or remove a product from wishlist
const toggleWishlist = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const userId = req.user._id.toString();

    const alreadySaved = product.wishlist.some(
      (id) => id.toString() === userId,
    );

    if (alreadySaved) {
      product.wishlist = product.wishlist.filter(
        (id) => id.toString() !== userId,
      );
    } else {
      product.wishlist.push(req.user._id);
    }

    await product.save();

    res.status(200).json({
      message: alreadySaved
        ? "Product removed from wishlist"
        : "Product added to wishlist",
      isWishlisted: !alreadySaved,
    });
  } catch (error) {
    console.error("Toggle Wishlist Error:", error.message);

    res.status(500).json({
      message: "Server error while updating wishlist",
    });
  }
};

// Update an existing product
const updateProduct = async (req, res) => {
  try {
    const {
      productName,
      category,
      price,
      condition,
      location,
      phone,
      description,
      images,
    } = req.body;

    const product = await Product.findOne({
      _id: req.params.id,
      seller: req.user._id,
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found or you are not authorized to edit it",
      });
    }

    if (
      !productName ||
      !category ||
      price === undefined ||
      !condition ||
      !location ||
      !phone ||
      !description
    ) {
      return res.status(400).json({
        message: "Please fill in all required fields",
      });
    }

    if (!Array.isArray(images) || images.length === 0 || images.length > 5) {
      return res.status(400).json({
        message: "Please provide between 1 and 5 product images",
      });
    }

    const validImages = images.every(
      (image) =>
        image &&
        typeof image.url === "string" &&
        image.url.startsWith("https://") &&
        typeof image.public_id === "string" &&
        image.public_id.trim() !== "",
    );

    if (!validImages) {
      return res.status(400).json({
        message: "Invalid product image details",
      });
    }

    const oldPublicIds = product.images.map((image) => image.public_id);
    const newPublicIds = images.map((image) => image.public_id);

    const imagesToDelete = oldPublicIds.filter(
      (id) => !newPublicIds.includes(id),
    );

    product.productName = productName;
    product.category = category;
    product.price = Number(price);
    product.condition = condition;
    product.location = location;
    product.phone = phone;
    product.description = description;
    product.images = images;

    await product.save();

    if (imagesToDelete.length > 0) {
      await cloudinary.api.delete_resources(imagesToDelete);
    }

    res.status(200).json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update Product Error:", error.message);

    res.status(500).json({
      message: "Server error while updating product",
    });
  }
};

// Delete a product
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      seller: req.user._id,
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found or you are not authorized to delete it",
      });
    }

    const publicIds = product.images.map((image) => image.public_id);

    if (publicIds.length > 0) {
      await cloudinary.api.delete_resources(publicIds);
    }

    await Product.findByIdAndDelete(product._id);

    res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete Product Error:", error.message);

    res.status(500).json({
      message: "Server error while deleting product",
    });
  }
};

// Update product status
const updateProductStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Available", "Sold"].includes(status)) {
      return res.status(400).json({
        message: "Invalid product status",
      });
    }

    const product = await Product.findOneAndUpdate(
      {
        _id: req.params.id,
        seller: req.user._id,
      },
      { status },
      { new: true, runValidators: true },
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found or you are not authorized",
      });
    }

    res.status(200).json({
      message: "Product status updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update Status Error:", error.message);

    res.status(500).json({
      message: "Server error while updating product status",
    });
  }
};

module.exports = {
  addProduct,
  getAllProducts,
  getProductById,
  getMyProducts,
  getWishlist,
  toggleWishlist,
  deleteProduct,
  updateProductStatus,
  updateProduct,
};
