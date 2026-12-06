import AppErrorDialog from "@/components/ErrorDialog";
import FormInput from "@/components/forms/FormInput";
import PasswordInput from "@/components/forms/PasswordInput";
import { icons } from "@/constants/icons";
import api from "@/services/api";
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, Image, Text, TouchableOpacity, View } from "react-native";
import { saveToken } from "../../libs/auth-storage";
import { SigninFormType, signinSchema } from "../../schema/auth.schema";
import useAuthStore from "../../store/auth.store";
import getErrorMessage from "../../utils/getErrorMessage";

const Signin = () => {
  const fetchUser = useAuthStore(state => state.fetchUser);

  const {control, handleSubmit, formState:{errors}} = useForm<SigninFormType>(
    {
      resolver: zodResolver(signinSchema),
      defaultValues:{
        email:"",
        password: ""
      }
    }
  )
  const [error, setError] = useState({
    title: "Sign in failed",
    message: "",
    visible: false
  })



  const mutation = useMutation({
    mutationFn: (data:SigninFormType) => {
      return api.post('auth/login',data)
    }
  })

  const signin = async (data:SigninFormType) => {
    try {
       const res = await mutation.mutateAsync(data)
       const {accessToken,refreshToken} = res.data
       await saveToken(accessToken, refreshToken)
       await fetchUser()
       router.replace('/(tabs)')
    } catch (error) {
      const msg = getErrorMessage(error)
      setError({title:"Sign in Failed", message:msg, visible:true})
    }
  }

  return (
    <>
      <View className="flex flex-col items-center justify-center py-10 px-5 ">
        <View className="flex flex-row items-center justify-center gap-4">
          <Image source={icons.logo} className="size-20" resizeMode="contain" />
          <View className="flex flex-col items-start justify-center">
            <Text className="text-3xl font-sans-extrabold text-primary">
              Renage
            </Text>
            <Text className="-mt-1 text-sm font-sans-bold uppercase text-muted-foreground tracking-[1px]">
              Smart Billing
            </Text>
          </View>
        </View>


        <View className="mt-20 flex items-center justify-center">
          <Text className="text-3xl font-sans-extrabold text-pretty">
            Welcome back
          </Text>
          <Text className="text-base font-sans-medium text-muted-foreground mt-2 max-w-[320px]">
            Signin to continue managing your subscription
          </Text>
        </View>

        <View className="mt-8 flex gap-4 self-start border border-muted-foreground/10 w-full rounded-2xl p-5">
          <Controller 
            control={control}
            name="email"
            render={({field}) => (
              <FormInput
                label="Email"
                placeholder="Enter your email"
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                value={field.value}
                error={errors.email?.message}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({field:{onChange,value,}}) => (
                <PasswordInput
                    label="Password"
                    placeholder="Enter password"
                    onChangeText={onChange}
                    error={errors.password?.message}
                    value={value}
                />
              )}
            />
            <TouchableOpacity onPress={() => router.push('/forgot-password')}>
              <Text  className="text-sm font-sans-semibold text-accent self-end">Forgot Password?</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => {void handleSubmit(signin)()}} className="bg-accent rounded-2xl items-center py-4 mt-6 ">
              <Text className="text-white/80 text-xl font-sans-bold">
              {mutation.isPending?
              <ActivityIndicator color="#ffffff" />
              : "Sign in"}
              </Text>
            </TouchableOpacity>

            <Text className="text-base mt-4 text-center font-sans-semibold text-muted-foreground">
              New to Renage? 
              <TouchableOpacity onPress={() => router.push('/(auth)/sign-up')}>
                <Text className="!text-accent"> Create an account</Text>
              </TouchableOpacity>
            </Text>
        </View>
        
      </View>
      <AppErrorDialog 
        title={error.title}
        message={error.message}
        visible={error.visible}
        onClose={() => setError({title:"",message:"",visible:false})}
      />

      </>
     
  );
};

export default Signin;
