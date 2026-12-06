import "@/global.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Redirect, SplashScreen, Stack } from "expo-router";
import { useEffect, useState } from "react";
import useAuthStore from "./store/auth.store";

export default function RootLayout() {
    const [queryClient] = useState(() => new QueryClient());
    const fetchUser = useAuthStore(state => state.fetchUser)
    const loading = useAuthStore(state => state.loading)
    const isAuthenticated = useAuthStore(state => state.isAuthenticated)

 

  const [fontsLoaded] = useFonts({
    "sans-regular": require("../assets/fonts/PlusJakartaSans-Regular.ttf"),
    "sans-medium": require("../assets/fonts/PlusJakartaSans-Medium.ttf"),
    "sans-semibold": require("../assets/fonts/PlusJakartaSans-SemiBold.ttf"),
    "sans-bold": require("../assets/fonts/PlusJakartaSans-Bold.ttf"),
    "sans-light": require("../assets/fonts/PlusJakartaSans-Light.ttf"),
    "sans-extrabold": require("../assets/fonts/PlusJakartaSans-ExtraBold.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

    useEffect(() => {
    void fetchUser();
  }, [fetchUser])

  

  if (!fontsLoaded || loading ) return null;

  if(isAuthenticated) return <Redirect href="/(tabs)" />


  
  return (
    <QueryClientProvider client={queryClient}>
    <Stack screenOptions={{ headerShown: false }} />
    </QueryClientProvider>
  );
}
