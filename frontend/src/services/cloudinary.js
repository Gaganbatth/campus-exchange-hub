import axios from "axios";

const API_URL = "http://localhost:5000/api";

export const uploadImageToCloudinary = async (file, token) => {
  try {
    // Step 1: Request a signed upload from our backend
    const signatureResponse = await axios.post(
      `${API_URL}/cloudinary/signature`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const { timestamp, signature, folder, apiKey, cloudName } =
      signatureResponse.data;

    // Step 2: Prepare the image for Cloudinary
    const uploadData = new FormData();

    uploadData.append("file", file);
    uploadData.append("api_key", apiKey);
    uploadData.append("timestamp", timestamp);
    uploadData.append("signature", signature);
    uploadData.append("folder", folder);

    // Step 3: Upload directly to Cloudinary
    const cloudinaryResponse = await axios.post(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      uploadData,
    );

    // Step 4: Return the image details
    return {
      url: cloudinaryResponse.data.secure_url,
      public_id: cloudinaryResponse.data.public_id,
    };
  } catch (error) {
    console.error(
      "Cloudinary Upload Error:",
      error.response?.data || error.message,
    );

    throw new Error(
      error.response?.data?.error?.message ||
        error.response?.data?.message ||
        "Image upload failed. Please try again.",
    );
  }
};
