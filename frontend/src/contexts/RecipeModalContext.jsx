import { createContext, useContext, useState } from 'react';
import RecipeModal from '../components/RecipeModal';

const RecipeModalContext = createContext();

export const useRecipeModal = () => useContext(RecipeModalContext);

export const RecipeModalProvider = ({ children }) => {
  const [selectedRecipeId, setSelectedRecipeId] = useState(null);

  const openRecipe = (id) => setSelectedRecipeId(id);
  const closeRecipe = () => setSelectedRecipeId(null);

  return (
    <RecipeModalContext.Provider value={{ openRecipe, closeRecipe }}>
      {children}
      {selectedRecipeId && <RecipeModal recipeId={selectedRecipeId} onClose={closeRecipe} />}
    </RecipeModalContext.Provider>
  );
};
