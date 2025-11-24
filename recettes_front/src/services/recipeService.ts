// Service pour gérer les recettes avec Firestore
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  increment,
  DocumentSnapshot,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export interface Recipe {
  id?: string;
  title: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  cookingTime: number;
  difficulty: 'facile' | 'moyen' | 'difficile';
  servings: number;
  category: string;
  imageUrl?: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  likes: number;
  comments: number;
  createdAt?: any;
  updatedAt?: any;
}

const RECIPES_COLLECTION = 'recipes';
const RECIPES_PER_PAGE = 12;

// Créer une nouvelle recette
export const createRecipe = async (recipeData: Omit<Recipe, 'id' | 'likes' | 'comments' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, RECIPES_COLLECTION), {
      ...recipeData,
      likes: 0,
      comments: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Erreur lors de la création de la recette:', error);
    throw new Error('Impossible de créer la recette');
  }
};

// Récupérer toutes les recettes avec pagination
export const getRecipes = async (
  pageSize: number = RECIPES_PER_PAGE,
  lastDoc?: DocumentSnapshot
): Promise<{ recipes: Recipe[]; lastDoc: DocumentSnapshot | null }> => {
  try {
    let q = query(
      collection(db, RECIPES_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    );

    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }

    const querySnapshot = await getDocs(q);
    const recipes: Recipe[] = [];

    querySnapshot.forEach((doc) => {
      recipes.push({ id: doc.id, ...doc.data() } as Recipe);
    });

    const lastVisible = querySnapshot.docs[querySnapshot.docs.length - 1] || null;

    return { recipes, lastDoc: lastVisible };
  } catch (error) {
    console.error('Erreur lors de la récupération des recettes:', error);
    throw new Error('Impossible de récupérer les recettes');
  }
};

// Récupérer une recette par ID
export const getRecipeById = async (recipeId: string): Promise<Recipe | null> => {
  try {
    const docRef = doc(db, RECIPES_COLLECTION, recipeId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Recipe;
    }
    return null;
  } catch (error) {
    console.error('Erreur lors de la récupération de la recette:', error);
    throw new Error('Impossible de récupérer la recette');
  }
};

// Récupérer les recettes d'un utilisateur
export const getRecipesByUser = async (userId: string): Promise<Recipe[]> => {
  try {
    const q = query(
      collection(db, RECIPES_COLLECTION),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const recipes: Recipe[] = [];

    querySnapshot.forEach((doc) => {
      recipes.push({ id: doc.id, ...doc.data() } as Recipe);
    });

    return recipes;
  } catch (error) {
    console.error('Erreur lors de la récupération des recettes de l\'utilisateur:', error);
    throw new Error('Impossible de récupérer les recettes');
  }
};

// Récupérer les recettes par catégorie
export const getRecipesByCategory = async (category: string): Promise<Recipe[]> => {
  try {
    const q = query(
      collection(db, RECIPES_COLLECTION),
      where('category', '==', category),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const recipes: Recipe[] = [];

    querySnapshot.forEach((doc) => {
      recipes.push({ id: doc.id, ...doc.data() } as Recipe);
    });

    return recipes;
  } catch (error) {
    console.error('Erreur lors de la récupération des recettes par catégorie:', error);
    throw new Error('Impossible de récupérer les recettes');
  }
};

// Mettre à jour une recette
export const updateRecipe = async (recipeId: string, recipeData: Partial<Recipe>): Promise<void> => {
  try {
    const docRef = doc(db, RECIPES_COLLECTION, recipeId);
    await updateDoc(docRef, {
      ...recipeData,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la recette:', error);
    throw new Error('Impossible de mettre à jour la recette');
  }
};

// Supprimer une recette
export const deleteRecipe = async (recipeId: string): Promise<void> => {
  try {
    const docRef = doc(db, RECIPES_COLLECTION, recipeId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Erreur lors de la suppression de la recette:', error);
    throw new Error('Impossible de supprimer la recette');
  }
};

// Incrémenter le nombre de likes
export const incrementLikes = async (recipeId: string): Promise<void> => {
  try {
    const docRef = doc(db, RECIPES_COLLECTION, recipeId);
    await updateDoc(docRef, {
      likes: increment(1),
    });
  } catch (error) {
    console.error('Erreur lors de l\'incrémentation des likes:', error);
    throw new Error('Impossible de liker la recette');
  }
};

// Incrémenter le nombre de commentaires
export const incrementComments = async (recipeId: string): Promise<void> => {
  try {
    const docRef = doc(db, RECIPES_COLLECTION, recipeId);
    await updateDoc(docRef, {
      comments: increment(1),
    });
  } catch (error) {
    console.error('Erreur lors de l\'incrémentation des commentaires:', error);
    throw new Error('Impossible d\'ajouter le commentaire');
  }
};

// Rechercher des recettes
export const searchRecipes = async (searchTerm: string): Promise<Recipe[]> => {
  try {
    // Note: Firestore ne supporte pas la recherche full-text nativement
    // Cette implémentation est basique et pourrait être améliorée avec Algolia ou autre
    const querySnapshot = await getDocs(collection(db, RECIPES_COLLECTION));
    const recipes: Recipe[] = [];

    querySnapshot.forEach((doc) => {
      const recipe = { id: doc.id, ...doc.data() } as Recipe;
      const searchLower = searchTerm.toLowerCase();
      
      if (
        recipe.title.toLowerCase().includes(searchLower) ||
        recipe.description.toLowerCase().includes(searchLower) ||
        recipe.category.toLowerCase().includes(searchLower)
      ) {
        recipes.push(recipe);
      }
    });

    return recipes;
  } catch (error) {
    console.error('Erreur lors de la recherche de recettes:', error);
    throw new Error('Impossible de rechercher les recettes');
  }
};
