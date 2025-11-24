// Service pour gérer le stockage des fichiers avec Firebase Storage
import {
  ref,
  uploadBytes,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  UploadTask,
} from 'firebase/storage';
import { storage } from '../config/firebase';

// Types pour le suivi de progression
export interface UploadProgress {
  progress: number;
  bytesTransferred: number;
  totalBytes: number;
}

export type UploadProgressCallback = (progress: UploadProgress) => void;

// Constantes
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

// Valider le fichier
const validateFile = (file: File): void => {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Type de fichier non autorisé. Utilisez JPG, PNG, WebP ou GIF.');
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Le fichier est trop volumineux. Taille maximale : 5 MB.');
  }
};

// Générer un nom de fichier unique
const generateFileName = (file: File): string => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const extension = file.name.split('.').pop();
  return `${timestamp}_${randomString}.${extension}`;
};

// Upload d'une image de recette
export const uploadRecipeImage = async (
  file: File,
  recipeId: string,
  onProgress?: UploadProgressCallback
): Promise<string> => {
  try {
    validateFile(file);

    const fileName = generateFileName(file);
    const storageRef = ref(storage, `recipes/${recipeId}/${fileName}`);

    if (onProgress) {
      // Upload avec suivi de progression
      const uploadTask: UploadTask = uploadBytesResumable(storageRef, file);

      return new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = {
              progress: (snapshot.bytesTransferred / snapshot.totalBytes) * 100,
              bytesTransferred: snapshot.bytesTransferred,
              totalBytes: snapshot.totalBytes,
            };
            onProgress(progress);
          },
          (error) => {
            console.error('Erreur lors de l\'upload:', error);
            reject(new Error('Échec de l\'upload de l\'image'));
          },
          async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(downloadURL);
          }
        );
      });
    } else {
      // Upload simple sans suivi de progression
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    }
  } catch (error: any) {
    console.error('Erreur lors de l\'upload de l\'image:', error);
    throw error;
  }
};

// Upload d'un avatar utilisateur
export const uploadUserAvatar = async (
  file: File,
  userId: string,
  onProgress?: UploadProgressCallback
): Promise<string> => {
  try {
    validateFile(file);

    const fileName = generateFileName(file);
    const storageRef = ref(storage, `avatars/${userId}/${fileName}`);

    if (onProgress) {
      const uploadTask: UploadTask = uploadBytesResumable(storageRef, file);

      return new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = {
              progress: (snapshot.bytesTransferred / snapshot.totalBytes) * 100,
              bytesTransferred: snapshot.bytesTransferred,
              totalBytes: snapshot.totalBytes,
            };
            onProgress(progress);
          },
          (error) => {
            console.error('Erreur lors de l\'upload:', error);
            reject(new Error('Échec de l\'upload de l\'avatar'));
          },
          async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(downloadURL);
          }
        );
      });
    } else {
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    }
  } catch (error: any) {
    console.error('Erreur lors de l\'upload de l\'avatar:', error);
    throw error;
  }
};

// Supprimer une image
export const deleteImage = async (imageUrl: string): Promise<void> => {
  try {
    // Extraire le chemin du fichier depuis l'URL
    const storageRef = ref(storage, imageUrl);
    await deleteObject(storageRef);
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'image:', error);
    // Ne pas throw l'erreur si le fichier n'existe pas
    if ((error as any).code !== 'storage/object-not-found') {
      throw new Error('Impossible de supprimer l\'image');
    }
  }
};

// Upload de plusieurs images
export const uploadMultipleImages = async (
  files: File[],
  recipeId: string,
  onProgress?: (fileIndex: number, progress: UploadProgress) => void
): Promise<string[]> => {
  try {
    const uploadPromises = files.map((file, index) => {
      return uploadRecipeImage(file, recipeId, (progress) => {
        if (onProgress) {
          onProgress(index, progress);
        }
      });
    });

    const urls = await Promise.all(uploadPromises);
    return urls;
  } catch (error) {
    console.error('Erreur lors de l\'upload multiple:', error);
    throw new Error('Échec de l\'upload des images');
  }
};

// Compresser une image avant l'upload (optionnel)
export const compressImage = async (file: File, maxWidth: number = 1200): Promise<File> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;

      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now(),
              });
              resolve(compressedFile);
            } else {
              reject(new Error('Échec de la compression'));
            }
          },
          file.type,
          0.8 // Qualité de compression
        );
      };

      img.onerror = () => {
        reject(new Error('Échec du chargement de l\'image'));
      };
    };

    reader.onerror = () => {
      reject(new Error('Échec de la lecture du fichier'));
    };
  });
};
