import type { ComponentType } from "react";
import { TextInput, Text, TouchableOpacity, View, type TextInputProps } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors } from "@/theme/colors";

type SearchInputProps = {
  value: string;
  onChangeText: (term: string) => void;
  onCancel?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  // Dentro de um bottom sheet o campo precisa ser o BottomSheetTextInput,
  // senão o teclado e o arraste do sheet disputam o gesto.
  InputComponent?: ComponentType<TextInputProps>;
  className?: string;
};

const SearchInput = ({
  value,
  onChangeText,
  onCancel,
  placeholder = "Pesquisar moeda",
  autoFocus = false,
  InputComponent = TextInput,
  className = "bg-background px-4 pb-3 pt-4",
}: SearchInputProps) => (
  <View className={`flex-row items-center gap-3 ${className}`}>
    <View className="min-w-0 flex-1 flex-row items-center gap-2 rounded-xl border border-outline bg-surface px-3 py-2.5">
      <Feather
        name="search"
        size={16}
        color={colors.ink.subtle}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />

      <InputComponent
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.ink.subtle}
        autoFocus={autoFocus}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        className="min-w-0 flex-1 p-0 font-medium text-sm text-ink"
        accessibilityRole="search"
        accessibilityLabel={placeholder}
      />

      {value.length > 0 && (
        <TouchableOpacity
          onPress={() => onChangeText("")}
          activeOpacity={0.7}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Limpar busca"
        >
          <Feather name="x" size={16} color={colors.ink.muted} />
        </TouchableOpacity>
      )}
    </View>

    {onCancel && (
      <TouchableOpacity
        onPress={onCancel}
        activeOpacity={0.7}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Cancelar busca"
      >
        <Text className="shrink-0 font-medium text-sm text-ink-soft">Cancelar</Text>
      </TouchableOpacity>
    )}
  </View>
);

export default SearchInput;
