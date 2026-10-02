import { Pressable, Text, TouchableOpacity, View } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Image } from "expo-image";
import { cssInterop } from "nativewind";
import { useGoBack } from "@/hooks/useGoBack";
import { colors } from "@/theme/colors";

cssInterop(Image, { className: "style" });

type CoinDetailsHeaderProps = {
  name?: string;
  symbol?: string;
  image?: string;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onComparePress?: () => void;
  onClearCompare?: () => void;
};

const CoinDetailsHeader = ({
  name,
  symbol,
  image,
  isFavorite = false,
  onToggleFavorite,
  onComparePress,
  onClearCompare,
}: CoinDetailsHeaderProps) => {
  const goBack = useGoBack("/(tabs)/market");
  const isComparing = onClearCompare != null;
  const canCompare = onComparePress != null;

  return (
    <View className="flex-row items-center gap-2.5 bg-background px-2 pb-2 pt-4">
      <TouchableOpacity
        onPress={goBack}
        activeOpacity={0.7}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Voltar"
      >
        <MaterialCommunityIcons name="chevron-left" size={26} color={colors.ink.DEFAULT} />
      </TouchableOpacity>

      {isComparing ? (
        <>
          <View className="flex-1" />

          <Pressable
            onPress={onClearCompare}
            accessibilityRole="button"
            accessibilityLabel="Limpar filtro"
            accessibilityHint="Encerra a comparação e volta ao detalhamento da moeda"
            className="shrink-0 flex-row items-center gap-1.5 rounded-full bg-primary-subtle px-3 py-1.5 active:opacity-70"
          >
            <Text className="font-semibold text-sm text-primary">Limpar filtro</Text>
            <MaterialCommunityIcons name="close" size={16} color={colors.primary.DEFAULT} />
          </Pressable>
        </>
      ) : (
        <>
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
            accessibilityHint={
              canCompare ? "Compara esta moeda com outra" : "Disponível assim que as cotações carregarem"
            }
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
        </>
      )}
    </View>
  );
};

export default CoinDetailsHeader;
