import { useEffect } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { useIsRestoring } from "@tanstack/react-query";
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from "@expo-google-fonts/montserrat";
import { queryClient } from "@/service/query-client";
import { queryPersistOptions } from "@/service/query-persister";
import { colors } from "@/theme/colors";
import { StatusBar } from "react-native";
import "@/global.css";

SplashScreen.preventAutoHideAsync();

const RootNavigator = () => {
  const [fontsLoaded, fontError] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  const isRestoring = useIsRestoring();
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
    <>
      <StatusBar barStyle={"dark-content"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="coinDetails/[id]" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={queryPersistOptions}
      onSuccess={() => {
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

