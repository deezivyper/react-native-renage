import SubCard from "@/components/SubCard"
import { getUpcomingSubscriptions } from "@/services/subscriptions"
import { Entypo, Ionicons } from "@expo/vector-icons"
import { useQuery } from "@tanstack/react-query"
import { router } from "expo-router"
import { useState } from "react"
import { FlatList, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

const Upcoming = () => {
    const [expandedId, setExpandedId] = useState<string | null>(null);
    
    const {data, isPending, isError} = useQuery({
        queryKey: ['upSubs'],
        queryFn: getUpcomingSubscriptions
    })
    
  return (
 <SafeAreaView className="flex-1 bg-background">
      <FlatList
        data={data}
        keyExtractor={item => item.id}
        ListHeaderComponent={() => (
          <View>
            <View className="flex-row items-center justify-between mb-10">
              <TouchableOpacity onPress={() => router.back()} className="rounded-full border border-muted-foreground/20 p-4 items-center justify-center">
                <Ionicons name="arrow-back" size={18} color="black" />
              </TouchableOpacity>
            <Text className="text-xl font-bold text-dark">Upcoming Subscriptions</Text>
            <View className="rounded-full border border-muted-foreground/20 p-4 items-center justify-center">
            <Entypo name="dots-three-horizontal" size={18} color="black" />
            </View>
            </View>
            
          </View>
          )
        }
        
        renderItem={({item}) => (
          <SubCard
            {...item}
            expanded={expandedId === item.id}
            onPress={() => setExpandedId(expandedId === item.id ? null : item.id)}
            />
        )}
        ListEmptyComponent={
          <Text className="py-4 text-center text-sm font-sans-medium text-black/60">
            {isPending
              ? "Loading upcoming subscriptions..."
              : isError
                ? "Could not load upcoming subscriptions."
                : "No upcoming subscriptions"}
          </Text>
        }

        contentContainerStyle={{gap:12}}
        contentContainerClassName="p-5 pb-40"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"

      />
    </SafeAreaView>
  )
}

export default Upcoming