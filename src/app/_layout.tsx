import { useEffect } from "react";
import { StatusBar, View } from "react-native";
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from "@expo-google-fonts/montserrat";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { useIsRestoring } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import OfflineBanner from "@/components/ui/OfflineBanner";
import RouteErrorFallback from "@/components/ui/RouteErrorFallback";
import Toast from "@/components/ui/Toast";
import { useAlertsWatcher } from "@/hooks/useAlertsWatcher";
import { useIsOnline } from "@/hooks/useIsOnline";
import { collapseMarketsToFirstPage } from "@/service/queries/coins.queries";
import { invalidateStaleRestored, queryClient } from "@/service/query-client";
import { queryPersistOptions } from "@/service/query-persister";
import { colors } from "@/theme/colors";
import type { ErrorBoundaryProps } from "expo-router";
import "@/global.css";

SplashScreen.preventAutoHideAsync();

export function ErrorBoundary(props: ErrorBoundaryProps) {
  return <RouteErrorFallback {...props} applyTopInset />;
}

const RootNavigator = () => {
  const [fontsLoaded, fontError] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  const insets = useSafeAreaInsets();
  const isOnline = useIsOnline();
  const isRestoring = useIsRestoring();

  useAlertsWatcher();
  const isReady = (fontsLoaded || fontError) && !isRestoring;

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync();
    }
  }, [isReady]);

  if (!isReady) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <View
          className="flex-1"
          style={{ paddingTop: insets.top, backgroundColor: isOnline ? colors.background : colors["brand-dark"] }}
        >
          <StatusBar barStyle={isOnline ? "dark-content" : "light-content"} />
          <OfflineBanner />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="coinDetails/[id]" />
            <Stack.Screen name="newAlert" />
          </Stack>
          <Toast />
        </View>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
};

export default function RootLayout() {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={queryPersistOptions}
      onSuccess={() => {
        collapseMarketsToFirstPage(queryClient);
        invalidateStaleRestored();

        if (__DEV__) {
          const queries = queryClient.getQueryCache().getAll();
          console.log(
            `[persist] cache restaurado: ${queries.length} queries`,
            queries.map((query) => query.queryKey),
          );
        }
      }}
    >
      <RootNavigator />
    </PersistQueryClientProvider>
  );
}
