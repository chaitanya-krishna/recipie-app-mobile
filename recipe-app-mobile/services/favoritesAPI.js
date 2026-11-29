import { API_URL } from "../constants/api";

export const FavoritesAPI = {

  getFavorites: async (userId) => {
    try {
      console.log("Fetching favorites for:", userId);
      const response = await fetch(`${API_URL}/favorites/${userId}`);

      console.log("Response status:", response.status);

      if (!response.ok) {
        console.error("Bad response:", response.status);
        return [];
      }

      const data = await response.json();
      console.log("Favorites data:", data);
      return data;
    } catch (error) {
      console.error("Error fetching favorites:", error);
      return [];
    }
  },

  addFavorite: async (userId, recipe) => {
    try {
      const response = await fetch(`${API_URL}/favorites`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          recipeId: parseInt(recipe.id, 10), // server expects a number
          title: recipe.title,
          image: recipe.image,
          cookTime: recipe.cookTime,
          servings: String(recipe.servings),
        }),
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error adding favorite:", error);
      return null;
    }
  },

  removeFavorite: async (userId, recipeId) => {
    try {
      const response = await fetch(`${API_URL}/favorites/${userId}/${recipeId}`, {
        method: "DELETE",
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error removing favorite:", error);
      return null;
    }
  },
};