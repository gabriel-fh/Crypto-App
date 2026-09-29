import { View } from "react-native";
import { router } from "expo-router";
import AlertsSection from "@/components/ui/AlertsSection";
import { useAlerts } from "@/store/alerts.store";

export default function Alerts() {
  const alerts = useAlerts();

  return (
    <View className="flex-1 bg-background">
      <AlertsSection
        alerts={alerts}
        showCoin
        variant="screen"
        emptyTitle="Nenhum alerta criado"
        emptyDescription="Crie um alerta e avisamos você quando o preço de uma moeda subir ou cair."
        onCreate={() => router.push("/newAlert")}
      />
    </View>
  );
}
