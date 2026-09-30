import { RefreshControl, ScrollView } from "react-native";
import { router } from "expo-router";
import AlertsSection from "@/components/ui/AlertsSection";
import { useAlertsRefresh } from "@/hooks/useAlertsRefresh";
import { useAlerts } from "@/store/alerts.store";
import { refreshControlTheme } from "@/theme/refreshControl";

const contentContainerStyle = { flexGrow: 1 };

export default function Alerts() {
  const alerts = useAlerts();
  const { refresh, isRefreshing } = useAlertsRefresh();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={contentContainerStyle}
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} {...refreshControlTheme} />}
    >
      <AlertsSection
        alerts={alerts}
        showCoin
        variant="screen"
        emptyTitle="Nenhum alerta criado"
        emptyDescription="Crie um alerta e avisamos você quando o preço de uma moeda subir ou cair."
        onCreate={() => router.push("/newAlert")}
      />
    </ScrollView>
  );
}
