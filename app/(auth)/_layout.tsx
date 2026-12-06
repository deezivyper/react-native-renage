import "@/global.css";
import { Redirect, Slot } from "expo-router";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useAuthStore from "../../store/auth.store";


export default function RootLayout() {
  const loading = useAuthStore(state => state.loading)
  const isAuthenticated = useAuthStore(state => state.isAuthenticated)



  if(loading) return null
  if(isAuthenticated) return <Redirect href="/(tabs)" />


  return (
        <SafeAreaView className="bg-background flex-1">
      <KeyboardAvoidingView
       behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
       >
      <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Slot/>

        </ScrollView>
        </KeyboardAvoidingView>
        </SafeAreaView>
        
  )
}
