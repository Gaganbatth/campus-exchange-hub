const cloudinary = require("../config/cloudinary");

// Generate a secure Cloudinary upload signature
const generateUploadSignature = async (req, res) => {
  try {
    const timestamp = Math.round(Date.now() / 1000);

    const folder = "campus-exchange-hub/products";

    // Parameters that will be signed
    const paramsToSign = {
      timestamp,
      folder,
    };

    // Generate signature using the private API secret
    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      process.env.CLOUDINARY_API_SECRET,
    );

    res.status(200).json({
      signature,
      timestamp,
      folder,
      apiKey: process.env.CLOUDINARY_API_KEY,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    });
  } catch (error) {
    console.error("Cloudinary Signature Error:", error.message);

    res.status(500).json({
      message: "Unable to generate upload signature",
    });
  }
};

module.exports = { generateUploadSignature };
