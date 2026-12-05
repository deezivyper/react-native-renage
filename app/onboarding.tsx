import images from "@/constants/images";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Onboarding() {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 bg-[#EA7B55]"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 16 }}
    >
      <StatusBar style="light" />

      <View className="flex-1 mt-4 p-5 ">
        <Image source={images.splashPattern} className="w-full" resizeMode="contain" />
      </View>

      <View className="px-3 pt-8">
        <Text className="font-sans-bold text-white text-center text-3xl">
          Gain Financial Clarity
        </Text>
        <Text className="font-sans-regular text-white text-center text-base mt-2">
          Track, analyze and cancel with ease
        </Text>

        <Pressable
          onPress={() => router.push("/(auth)/sign-in")} // use your auth route
          className="bg-white rounded-full h-14 items-center justify-center mt-6 active:opacity-80"
        >
          <Text className="font-sans-semibold text-[#0F172A] text-base">
            Get Started
          </Text>
        </Pressable>
      </View>
    </View>
  );
}