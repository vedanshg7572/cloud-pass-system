import { v2 as cloudinary } from 'cloudinary';

const isCloudinaryConfigured = 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_CLOUD_NAME !== 'mock_cloudinary' &&
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_SECRET;

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
} else {
  console.warn('Warning: Cloudinary credentials not configured. Using fallback mock storage.');
}

// Utility to upload file (handles both real Cloudinary and mock environment)
export const uploadToCloudinary = async (fileBuffer, folder, filename) => {
  if (isCloudinaryConfigured) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `cloud_bus_pass/${folder}`,
          public_id: filename ? filename.split('.')[0] : undefined,
          resource_type: 'auto',
        },
        (error, result) => {
          if (error) return reject(error);
          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        }
      );
      uploadStream.end(fileBuffer);
    });
  } else {
    // Return a structured simulated URL for dev/testing
    const randomId = Math.random().toString(36).substring(7);
    return {
      secure_url: `https://res.cloudinary.com/demo/image/upload/v123456789/mock_cloud_bus_pass/${folder}/${randomId}_${filename || 'upload.png'}`,
      public_id: `mock_cloud_bus_pass/${folder}/${randomId}`,
    };
  }
};

export default cloudinary;
