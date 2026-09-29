import { View } from "react-native";
import AlertsSection from "@/components/ui/AlertsSection";
import { showToast } from "@/utils/toast";

export default function Alerts() {
  return (
    <View className="flex-1 bg-background">
      <AlertsSection
        alerts={[]}
        variant="screen"
        emptyTitle="Nenhum alerta criado"
        emptyDescription="Crie um alerta e avisamos você quando o preço de uma moeda subir ou cair."
        onCreate={() => showToast({ key: "alerts.create", message: "Criação de alertas chega em breve.", icon: "bell" })}
      />
    </View>
  );
}
