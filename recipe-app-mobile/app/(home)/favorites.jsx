import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { favoritesStyles } from "../../assets/styles/favorites.styles";
import { COLORS } from "../../constants/colors";

export default function FavoritesScreen() {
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
    </SafeAreaView>
  );
}
