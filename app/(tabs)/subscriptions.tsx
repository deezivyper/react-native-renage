import SubCard from "@/components/SubCard";
import api from "@/services/api";
import Entypo from '@expo/vector-icons/Entypo';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDebouncedCallback } from 'use-debounce';

const Subscription = () => {
  const [searchQuery, setSearchQuery] = useState<string>();
   const [expandedId, setExpandedId] = useState<string | null>(null);

   const debounceSearch = useDebouncedCallback(
    (text) => setSearchQuery(text),
    500
   )

  const getSubs = async () => {
    const res =await api.get('subscriptions/search',{
      params: {q:searchQuery}
    })
    return res.data
  }
  const {data, isPending} = useQuery({
    queryKey: ['subs', searchQuery],
    queryFn: getSubs
  })

    const handleSearch = (text:string) => {
      debounceSearch(text)
    }

  
  return (
    <SafeAreaView className="flex-1 bg-background">
      <FlatList
        data={data}
        keyExtractor={item => item.id}
        ListHeaderComponent={() => (
          <View>
            <View className="flex-row items-center justify-between mb-10">
              <TouchableOpacity onPress={() => router.back()} className="rounded-full border border-muted-foreground/20 p-4 items-center justify-center">
                <Ionicons name="arrow-back" size={24} color="black" />
              </TouchableOpacity>
            <Text className="text-2xl font-bold text-dark">My Subscriptions</Text>
            <View className="rounded-full border border-muted-foreground/20 p-4 items-center justify-center">
            <Entypo name="dots-three-horizontal" size={24} color="black" />
            </View>
            </View>
            <TextInput
              placeholder="Search Subscription"
              placeholderTextColor="#666"
              className="bg-card border border-muted-foreground/10 rounded-xl px-4 py-3 text-dark mb-4"
              value={searchQuery}
              onChangeText={handleSearch}
            />
          </View>
        )}
        
        renderItem={({item}) => (
          <SubCard
            {...item}
            expanded={expandedId === item.id}
            onPress={() => setExpandedId(expandedId === item.id ? null : item.id)}
            />
        )}

        contentContainerStyle={{gap:12}}
        contentContainerClassName="p-5 pb-40"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"

      />
    </SafeAreaView>
  );
};

export default Subscription;
