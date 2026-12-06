
import useAuthStore from "@/store/auth.store";
import { Redirect } from "expo-router";
import Onboarding from "./(auth)/onboarding";

export default function Index() {
    const isAuthenticated = useAuthStore(state => state.isAuthenticated)
return (
    isAuthenticated ?
    <Redirect href="/(tabs)"/>
    :
    <Onboarding  />
)


}
