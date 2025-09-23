import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject,
  uploadBytesResumable,
  getMetadata
} from 'firebase/storage';
import { storage } from './firebase';

// Upload a file to Firebase Storage
export async function uploadFile(file, path, onProgress = null) {
  try {
    const storageRef = ref(storage, path);
    
    if (onProgress) {
      // Upload with progress tracking
      const uploadTask = uploadBytesResumable(storageRef, file);
      
      return new Promise((resolve, reject) => {
        uploadTask.on('state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            onProgress(progress);
          },
          (error) => {
            reject(error);
          },
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              resolve({
                url: downloadURL,
                path: path,
                name: file.name,
                size: file.size
              });
            } catch (error) {
              reject(error);
            }
          }
        );
      });
    } else {
      // Simple upload without progress
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      return {
        url: downloadURL,
        path: path,
        name: file.name,
        size: file.size
      };
    }
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
}

// Delete a file from Firebase Storage
export async function deleteFile(path) {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
    return true;
  } catch (error) {
    console.error('Delete error:', error);
    throw error;
  }
}

// Get file metadata
export async function getFileMetadata(path) {
  try {
    const storageRef = ref(storage, path);
    const metadata = await getMetadata(storageRef);
    return metadata;
  } catch (error) {
    console.error('Metadata error:', error);
    throw error;
  }
}

// Generate a unique file path
export function generateFilePath(userId, fileName, folder = 'videos') {
  const timestamp = Date.now();
  const randomId = Math.random().toString(36).substring(2, 15);
  const extension = fileName.split('.').pop();
  const baseName = fileName.replace(/\.[^/.]+$/, "");
  
  return `${folder}/${userId}/${timestamp}_${randomId}_${baseName}.${extension}`;
}

// Upload video with progress tracking
export async function uploadVideo(file, userId, onProgress = null) {
  const path = generateFilePath(userId, file.name, 'videos');
  return await uploadFile(file, path, onProgress);
}

// Upload processed video
export async function uploadProcessedVideo(file, userId, originalFileName, processType) {
  const timestamp = Date.now();
  const extension = file.name.split('.').pop();
  const baseName = originalFileName.replace(/\.[^/.]+$/, "");
  
  const path = `processed/${userId}/${processType}/${timestamp}_${baseName}.${extension}`;
  return await uploadFile(file, path);
}

// Clean up old files (for maintenance)
export async function cleanupOldFiles(userId, maxAge = 7 * 24 * 60 * 60 * 1000) { // 7 days
  try {
    // This would require listing files, which needs a different approach
    // For now, we'll implement a simple cleanup based on file paths
    console.log(`Cleanup for user ${userId} - files older than ${maxAge}ms`);
    // Implementation would go here
  } catch (error) {
    console.error('Cleanup error:', error);
    throw error;
  }
}
