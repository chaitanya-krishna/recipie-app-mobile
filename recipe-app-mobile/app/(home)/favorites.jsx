import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUser } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { FavoritesAPI } from "../../services/favoritesAPI";
import { favoritesStyles } from "../../assets/styles/favorites.styles";
import { COLORS } from "../../constants/colors";
import LoadingSpinner from "../../components/LoadingSpinner";
import NoFavoritesFound from "../../components/NoFavoritesFound";

export default function FavoritesScreen() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const userId = user?.id;

  const loadFavorites = async () => {
    try {
      // ✅ Bug 3 fix — wait for Clerk to load first
      if (!isLoaded) return;

      // ✅ If no user, stop loading and show empty
      if (!userId) {
        setFavorites([]);
        setLoading(false);
        return;
      }

      const data = await FavoritesAPI.getFavorites(userId);
      setFavorites(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading favorites:", error);
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Reload every time user visits this tab
  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadFavorites();
    }, [userId, isLoaded])  // ✅ added isLoaded as dependency
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFavorites();
    setRefreshing(false);
  };

  const handleRemoveFavorite = (recipeId, title) => {
    Alert.alert(
      "Remove Favorite",
      `Remove "${title}" from favorites?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await FavoritesAPI.removeFavorite(userId, recipeId);
              setFavorites((prev) =>
                prev.filter((item) => item.recipeId !== recipeId)
              );
            } catch (error) {
              console.error("Error removing favorite:", error);
            }
          },
        },
      ]
    );
  };

  if (loading) return <LoadingSpinner message="Loading your favorites..." />;

  return (
    <SafeAreaView style={favoritesStyles.container} edges={["top"]}>

      {/* HEADER */}
      <View style={favoritesStyles.header}>
        <Text style={[favoritesStyles.title, { color: COLORS.primary }]}>
          Favorites
        </Text>
        <View style={favoritesStyles.logoutButton}>
          <Ionicons name="heart" size={20} color={COLORS.primary} />
        </View>
      </View>

      {/* STATS CARD */}
      {favorites.length > 0 && (
        <View style={favoritesStyles.statsContainer}>
          <View style={favoritesStyles.statCard}>
            <View style={[favoritesStyles.statIcon, { backgroundColor: COLORS.primary + "20" }]}>
              <Ionicons name="heart" size={20} color={COLORS.primary} />
            </View>
            <Text style={favoritesStyles.statValue}>{favorites.length}</Text>
            <Text style={{ fontSize: 12, color: COLORS.textLight, marginTop: 2 }}>
              Saved Recipes
            </Text>
          </View>
          <View style={favoritesStyles.statCard}>
            <View style={[favoritesStyles.statIcon, { backgroundColor: COLORS.primary + "20" }]}>
              <Ionicons name="time-outline" size={20} color={COLORS.primary} />
            </View>
            <Text style={favoritesStyles.statValue}>
              {favorites[0]?.cookTime || "—"}
            </Text>
            <Text style={{ fontSize: 12, color: COLORS.textLight, marginTop: 2 }}>
              Latest Added
            </Text>
          </View>
        </View>
      )}

      {/* RECIPES */}
      <View style={favoritesStyles.recipesSection}>
        {favorites.length === 0 ? (
          <NoFavoritesFound />
        ) : (
          <FlatList
            data={favorites}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={favoritesStyles.row}
            contentContainerStyle={favoritesStyles.recipesGrid}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={COLORS.primary}
              />
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                style={{
                  width: "48%",
                  backgroundColor: COLORS.card,
                  borderRadius: 16,
                  overflow: "hidden",
                  marginBottom: 16,
                }}
                activeOpacity={0.85}
                onPress={() => router.push(`/recipe/${item.recipeId}`)}
              >
                <Image
                  source={{ uri: item.image }}
                  style={{ width: "100%", height: 130 }}
                  contentFit="cover"
                  transition={300}
                />
                <View style={{ padding: 10 }}>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "700",
                      color: COLORS.text,
                      marginBottom: 6,
                    }}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Text>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                      <Ionicons name="time-outline" size={12} color={COLORS.textLight} />
                      <Text style={{ fontSize: 11, color: COLORS.textLight }}>
                        {item.cookTime}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleRemoveFavorite(item.recipeId, item.title)}
                    >
                      <Ionicons name="heart" size={18} color={COLORS.primary} />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}