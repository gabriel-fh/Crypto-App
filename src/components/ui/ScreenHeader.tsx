import type { ReactNode } from "react";
import { Text, View } from "react-native";

type Props = {
  title: string;
  action?: ReactNode;
};

const ScreenHeader = ({ title, action }: Props) => {

  return (
    <View
      className="flex-row items-center justify-between bg-background px-4 pb-1 pt-4"
    >
      <Text className="font-semibold text-2xl text-ink" accessibilityRole="header">
        {title}
      </Text>

      {action}
    </View>
  );
}

export default ScreenHeader;
