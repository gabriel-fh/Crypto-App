import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Tabs } from "expo-router";
import { ColorValue, View } from "react-native";
import { colors } from "@/theme/colors";
import { tabPressHaptic } from "@/utils/haptics";

const CurrencyIcon = ({ color, size }: { color: ColorValue; size: number }) => {
  return (
    <View
      className="items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 2,
        borderColor: color,
      }}
    >
      <MaterialCommunityIcons name="currency-usd" size={size * 0.75} color={color} />
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenListeners={({ navigation }) => ({
        tabPress: () => {
          if (!navigation.isFocused()) return;
          tabPressHaptic();
        },
      })}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary.DEFAULT,
        tabBarInactiveTintColor: colors.ink.muted,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home-outline" size={size * 1.15} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="market"
        options={{
          title: "Mercado",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="chart-line" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="converter"
        options={{
          title: "Conversor",
          tabBarIcon: ({ color, size }) => <CurrencyIcon color={color} size={size} />,
          tabBarStyle: { display: "none" },
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: "Alertas",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="bell-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
