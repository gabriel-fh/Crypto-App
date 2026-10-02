import { Text, TouchableOpacity, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors } from "@/theme/colors";
import type { QueryState } from "@/utils/queryState";

type FeatherIcon = keyof typeof Feather.glyphMap;
type EmptyQueryState = Exclude<QueryState, "loading" | "ok">;

type StateMessageProps = {
  icon: FeatherIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

const COPY: Record<EmptyQueryState, Omit<StateMessageProps, "onAction">> = {
  "offline-empty": {
    icon: "wifi-off",
    title: "Você está sem internet",
    description: "Não há dados salvos para mostrar aqui. Conecte-se para carregar as cotações.",
  },
  "rate-limit-empty": {
    icon: "clock",
    title: "Muitas consultas seguidas",
    description: "A CoinGecko limita quantas buscas podemos fazer por minuto. Aguarde um instante e tente de novo.",
    actionLabel: "Tentar de novo",
  },
  "error-empty": {
    icon: "alert-circle",
    title: "Não foi possível carregar",
    description: "Algo deu errado ao buscar as cotações. Tente novamente em alguns instantes.",
    actionLabel: "Tentar de novo",
  },
};

export const QueryStateMessage = ({ state, onRetry }: { state: EmptyQueryState; onRetry?: () => void }) => (
  <StateMessage {...COPY[state]} onAction={onRetry} />
);

export const NoCoinsFound = ({ term, onClear }: { term: string; onClear: () => void }) => (
  <StateMessage
    icon="search"
    title="Nenhuma moeda encontrada"
    description={`Nada corresponde a "${term.trim()}". Confira a grafia ou busque pelo símbolo, como BTC.`}
    actionLabel="Limpar busca"
    onAction={onClear}
  />
);

const StateMessage = ({ icon, title, description, actionLabel, onAction }: StateMessageProps) => (
  <View className="flex-1 items-center justify-center gap-3 px-8">
    <View className="h-16 w-16 items-center justify-center rounded-full bg-primary-subtle">
      <Feather name={icon} size={28} color={colors.primary.DEFAULT} />
    </View>

    <Text className="w-full text-center font-semibold text-lg text-ink" accessibilityRole="header">
      {title}
    </Text>

    <Text className="w-full text-center font-sans text-sm text-ink-muted">{description}</Text>

    {onAction && actionLabel ? (
      <TouchableOpacity
        onPress={onAction}
        activeOpacity={0.7}
        hitSlop={8}
        accessibilityRole="button"
        className="mt-1 min-w-[160px] rounded-full bg-primary px-5 py-2.5"
      >
        <Text className="text-center font-medium text-sm text-surface" numberOfLines={1}>
          {actionLabel}
        </Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

export default StateMessage;
