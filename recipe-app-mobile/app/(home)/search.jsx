import { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MealAPI } from "../../services/mealAPI";
import { COLORS } from "../../constants/colors";
import RecipeCard from "../../components/RecipeCard";

const SearchScreen = () => {
  const [recipes, setRecipes] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);

  const loadPopularRecipes = async () => {
    const randomMeals = await MealAPI.getRandomMeals(12);
    return randomMeals
      .map((meal) => MealAPI.transformMealData(meal))
      .filter((meal) => meal !== null);
  };

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const results = await loadPopularRecipes();
        setRecipes(results);
      } catch (error) {
        console.error("Error loading initial data:", error);
      } finally {
        setInitialLoading(false);
      }
    };
    loadInitialData();
  }, []);

  if (initialLoading) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }} edges={['top']}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ color: COLORS.textLight, fontSize: 16, marginTop: 12 }}>Loading recipes...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }} edges={['top']}>

      {/* RESULTS HEADER */}
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 16,
        marginBottom: 12,
      }}>
        <Text style={{ fontSize: 18, fontWeight: '700', color: COLORS.text }}>
          Popular Recipes
        </Text>
        <Text style={{ fontSize: 13, color: COLORS.textLight }}>
          {recipes.length} found
        </Text>
      </View>

      {/* RESULTS */}
      <FlatList
        data={recipes}
        renderItem={({ item }) => <RecipeCard recipe={item} />}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between', gap: 16 }}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default SearchScreen;