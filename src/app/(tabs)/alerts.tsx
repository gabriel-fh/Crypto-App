import { RefreshControl, ScrollView, View } from "react-native";
import { router } from "expo-router";
import AddAlertButton from "@/components/alerts/AddAlertButton";
import AlertsSection from "@/components/alerts/AlertsSection";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useAlertsRefresh } from "@/hooks/useAlertsRefresh";
import { useAlerts, useRemoveAlert } from "@/store/alerts.store";
import { refreshControlTheme } from "@/theme/refreshControl";

const contentContainerStyle = { flexGrow: 1 };

export default function Alerts() {
  const alerts = useAlerts();
  const { refresh, isRefreshing } = useAlertsRefresh();
  const removeAlert = useRemoveAlert();

  const createAlert = () => router.push("/newAlert");

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader title="Alertas" action={<AddAlertButton large onPress={createAlert} />} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={contentContainerStyle}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} {...refreshControlTheme} />}
      >
        <AlertsSection
          alerts={alerts}
          onDelete={removeAlert}
          showCoin
          variant="screen"
          emptyTitle="Nenhum alerta criado"
          emptyDescription="Crie um alerta e avisamos você quando o preço de uma moeda subir ou cair."
          onCreate={createAlert}
        />
      </ScrollView>
    </View>
  );
}
