import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { colors } from "@/theme/colors";
import { useGoBack } from "@/hooks/useGoBack";
import { Image } from "expo-image";
import { cssInterop } from "nativewind";
import { Pressable, Text, TouchableOpacity, View } from "react-native";

cssInterop(Image, { className: "style" });

type CoinDetailsHeaderProps = {
  name?: string;
  symbol?: string;
  image?: string;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onComparePress?: () => void;
};

const CoinDetailsHeader = ({
  name,
  symbol,
  image,
  isFavorite = false,
  onToggleFavorite,
  onComparePress,
}: CoinDetailsHeaderProps) => {
  const goBack = useGoBack("/(tabs)/market");
  const canCompare = onComparePress != null;

  return (
    <View className="flex-row items-center gap-2.5 bg-background pb-2 pt-4 px-2">
      <TouchableOpacity
        onPress={goBack}
        activeOpacity={0.7}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Voltar"
      >
        <MaterialCommunityIcons name="chevron-left" size={26} color={colors.ink.DEFAULT} />
      </TouchableOpacity>

      <View className="min-w-0 flex-1 flex-row items-center gap-2">
        {image ? (
          <Image
            source={{ uri: image }}
            className="h-7 w-7 rounded-full"
            contentFit="contain"
            cachePolicy="disk"
            transition={150}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />
        ) : (
          <View className="h-7 w-7 rounded-full bg-outline" importantForAccessibility="no-hide-descendants" />
        )}

        <View
          className="min-w-0 shrink flex-row items-center gap-1.5"
          accessible
          accessibilityRole="header"
          accessibilityLabel={[name, symbol?.toUpperCase()].filter(Boolean).join(", ")}
        >
          <Text className="shrink font-semibold text-lg text-ink" numberOfLines={1}>
            {name ?? ""}
          </Text>

          {symbol && (
            <Text className="max-w-[88px] shrink-0 font-medium text-sm text-ink-muted" numberOfLines={1}>
              ({symbol.toUpperCase()})
            </Text>
          )}
        </View>

        <TouchableOpacity
          onPress={onToggleFavorite}
          activeOpacity={0.7}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          accessibilityState={{ selected: isFavorite }}
          className="shrink-0"
        >
          <MaterialCommunityIcons
            name={isFavorite ? "star" : "star-outline"}
            size={22}
            color={isFavorite ? colors.primary.DEFAULT : colors.ink.muted}
          />
        </TouchableOpacity>
      </View>

      <Pressable
        onPress={onComparePress}
        disabled={!canCompare}
        accessibilityRole="button"
        accessibilityLabel="Comparar"
        accessibilityHint={canCompare ? "Compara esta moeda com outra" : "Disponível assim que as cotações carregarem"}
        accessibilityState={{ disabled: !canCompare }}
        className={`shrink-0 flex-row items-center gap-1.5 rounded-full px-3 py-1.5 ${
          canCompare ? "bg-primary-subtle active:opacity-70" : "bg-outline"
        }`}
      >
        <MaterialCommunityIcons
          name="swap-horizontal-circle"
          size={20}
          color={canCompare ? colors.primary.DEFAULT : colors.ink.muted}
        />
        <Text className={`font-semibold text-sm ${canCompare ? "text-primary" : "text-ink-muted"}`}>Comparar</Text>
      </Pressable>
    </View>
  );
};

export default CoinDetailsHeader;
