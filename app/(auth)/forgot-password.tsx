import AppErrorDialog from "@/components/ErrorDialog"
import FormInput from "@/components/forms/FormInput"
import api from "@/services/api"
import { Ionicons } from "@expo/vector-icons"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { router } from "expo-router"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { ActivityIndicator, Pressable, ScrollView, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { ForgotPassType, forgotPasswordSchema } from "../../schema/auth.schema"
import getErrorMessage from "../../utils/getErrorMessage"

const ForgotPassword = () => {
    const {control,handleSubmit,formState:{errors}} = useForm<ForgotPassType>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues:{
            email:""
        }
    })

    const [error, setError] = useState({
        title: "",
        message:"",
        visible:false
    })

    const mutation = useMutation({
        mutationFn: (email:string) => {
            return api.post('auth/forgot-password',{email})
        }
    })

    const forgotPass = async (data:ForgotPassType) => {
        try {
            await mutation.mutateAsync(data.email)
            router.push({pathname: '/verify-email', 
                  params:{email:data.email.trim().toLowerCase(), mode:'password-reset'}
            })
        } catch (error) {
            const message = getErrorMessage(error)
            setError({title:"Sending mail error", message,visible:true})
        }
        
    }

  return (
   <SafeAreaView className="flex-1 p-5">
        <ScrollView keyboardShouldPersistTaps="handled">
            <Pressable
                onPress={() => router.back()}
                accessibilityRole='button'
                accessibilityLabel='Go back'
                hitSlop={8}
                className='size-11 items-center justify-center rounded-full border border-gray-200 bg-white active:bg-gray-200'>
                <Ionicons name="arrow-back" size={20} color="#111827" />
            </Pressable>
            <View className='mt-7 items-center'>
                <Text className='text-center text-3xl font-quicksand-bold text-gray-500'>
                Forgot Password
                </Text>
                <Text className='mt-2.5 text-center text-base leading-6 text-gray-500 mb-10'>
                    Input your email
                </Text>
            </View>

            <View className="mt-4">
                <Controller
                    control={control}
                    name="email"
                    render={({field:{value, onChange, onBlur}}) => (
                        <FormInput
                            label="Email Address"
                            placeholder="Input your email"
                            onChangeText={onChange}
                            onBlur={onBlur}
                            value={value}
                            error={errors.email?.message}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    )}

                />

            <TouchableOpacity onPress={() => {void handleSubmit(forgotPass)()}}  disabled={mutation.isPending} 
                className='h-14 bg-accent rounded-2xl items-center justify-center mt-6'>
                {mutation.isPending ? 
                    <ActivityIndicator size="small" color="#fff" />
                    :
                    <Text className='font-quicksand-semibold text-white'>
                    Forgot Password
                    </Text>
                }
            </TouchableOpacity>
            </View>

            </ScrollView>
            <AppErrorDialog
                visible={error.visible}
                title={error.title}
                message={error.message}
                onClose={() => setError({title:"",message:"",visible:false})}
            />
   </SafeAreaView>
  )
}

export default ForgotPassword