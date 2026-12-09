import CreateSubscriptionModal from "@/components/CreateSubscriptionModal";
import AppErrorDialog from "@/components/ErrorDialog";
import ListHeading from "@/components/ListHeading";
import SubCard from "@/components/SubCard";
import UpcomingSubCard from "@/components/UpcomingSubCard";
import { icons } from "@/constants/icons";
import images from "@/constants/images";
import { formatCurrency } from "@/libs/utils";
import api from "@/services/api";
import useAuthStore from "@/store/auth.store";
import getErrorMessage from "@/utils/getErrorMessage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface MonthlySpendByCurrency {
  currency: string;
  monthlySpend: number;
}

export default function Index() {

  const [expandedSubsriptionId, setExpandedSubscriptionId] = useState<string | null>(null);
  const [viewModal, setViewModal] = useState<boolean>(false)
  const user = useAuthStore(state => state.user)
  const queryClient = useQueryClient()
  const [error, setError] = useState({
    visible:false,
    title:"",
    message: ""
  })

  const getSubs = async () => {
    const res = await api.get('subscriptions/search')
    return res.data
  }

  const getUpcoming = async () => {
    const res = await api.get('subscriptions/upcoming')
    return res.data
  }

  const getMonthlySpend = async (): Promise<MonthlySpendByCurrency[]> => {
    const res = await api.get('subscriptions/monthly-spend')
    return res.data
  }

  const {data, isPending} = useQuery({
    queryKey: ['subs'],
    queryFn: getSubs
  })

  const {data:upcoming, isPending:upComingPending} = useQuery({
    queryKey: ['upSubs'],
    queryFn: getUpcoming
  })

  const {
    data: monthlySpend,
    isPending: monthlySpendPending,
    isError: monthlySpendError,
  } = useQuery({
    queryKey: ['monthlySpend'],
    queryFn: getMonthlySpend,
  })

  const addSub = useMutation({
    mutationFn: async (data:Subscription) => {
      await api.post('subscriptions',data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subs'] })
      queryClient.invalidateQueries({ queryKey: ['monthlySpend'] })
      setViewModal(false)
    },
    onError: (err) => {
      console.log(err)
      const msg = getErrorMessage(err)
      setError({title:"Create Subscription Error",message:msg,visible:true})
    }
  })




  return (
    <SafeAreaView className="flex-1 p-5 bg-background">
      
      
  
              <FlatList
                ListHeaderComponent={() => (
                  <>
                  <View className="mb-2.5 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Image source={images.avatar} className="size-16 rounded-full" />
          <Text className="ml-4 text-2xl font-sans-bold text-primary">
            Hello, {user?.name}!
          </Text>
        </View>
        <TouchableOpacity onPress={() => setViewModal(true)}>
        <Image source={icons.add} className="size-12" />
        </TouchableOpacity>
      </View>

 
      <View className="my-2.5  min-h-52 justify-between gap-5 rounded-bl-4xl rounded-tr-4xl bg-accent p-6">
        <Text className="text-xl font-sans-semibold text-white/80">
          Monthly spend
        </Text>
        <View className="flex-row items-center justify-between">
          <View>
            {monthlySpendPending ? (
              <Text className="text-xl font-sans-medium text-white">Loading...</Text>
            ) : monthlySpendError ? (
              <Text className="text-xl font-sans-medium text-white">Unavailable</Text>
            ) : monthlySpend?.length ? (
              monthlySpend.map(({ currency, monthlySpend: amount }) => (
                <Text key={currency} className="text-3xl font-sans-extrabold text-white">
                  {formatCurrency(amount, currency)}
                </Text>
              ))
            ) : (
              <Text className="text-3xl font-sans-extrabold text-white">
                {formatCurrency(0, 'USD')}
              </Text>
            )}
          </View>
          <Text className="text-xl font-sans-medium text-white">per month</Text>
        </View>

                      
      </View>

   
   <View className="mb-5">
        <ListHeading title="Upcoming" action={()=>router.push('/subscriptions/upcoming')}/>

          <FlatList 
            data={upcoming}
            renderItem= {({item}) => (
              <UpcomingSubCard {...item} />
            )}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            ListEmptyComponent={<Text className="py-4 text-sm font-sans-medium text-black/60">
              No upcoming subscriptions </Text>}
            />
    </View>
            <ListHeading title="All Subscriptions" action={() => router.push('/(tabs)/subscriptions')}/>
                  </>
                )}
                data={data}
                keyExtractor={(item) => item.id}
                renderItem={({item}) => (
                <SubCard 
                {...item} 
                expanded={expandedSubsriptionId === item.id}
                onPress={() => setExpandedSubscriptionId(expandedSubsriptionId === item.id ? null : item.id)}
                />
                )}
                extraData={expandedSubsriptionId}
                ItemSeparatorComponent={() => <View className="h-4" />}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={<Text className="py-4 text-sm font-sans-medium text-black/60">
                  No subscriptions </Text>}
                contentContainerClassName="pb-30"
                />   
      
      <CreateSubscriptionModal
        visible={viewModal}
        onClose={() => setViewModal(false)}
        onSubmit={addSub}
        />
      
      <AppErrorDialog
        visible={error.visible}
        title={error.title}
        message={error.message}
        onClose={() => setError({visible:false,title:"",message:""})}
      />

    </SafeAreaView>
  );
}
