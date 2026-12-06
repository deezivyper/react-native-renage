import AppErrorDialog from "@/components/ErrorDialog";
import FormInput from "@/components/forms/FormInput";
import PasswordInput from "@/components/forms/PasswordInput";
import { icons } from "@/constants/icons";
import api from "@/services/api";
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { router } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Image, Text, TouchableOpacity, View } from "react-native";
import { SignupFormType, signupSchema } from "../../schema/auth.schema";
import getErrorMessage from "../../utils/getErrorMessage";


const Signup = () => {
  const {control, handleSubmit, formState:{errors}} = useForm<SignupFormType>(
    {
      resolver:zodResolver(signupSchema),
      defaultValues:{
        name:"",
        email:"",
        password:"",
        confirmPassword:""
      }
    }
  )
  const [error, setError] = useState({
      title: "Signup Error",
      visible: false,
      message: ""
  });
  const showError = (title: string, message: string) => {
    setError({title, message, visible: true});
  };

  const mutation = useMutation({
    mutationFn:(data:Partial<SignupFormType>) => {
      return api.post('auth/signup',data)
    }
  })

  const signUp = async (data:SignupFormType) => {
    const {confirmPassword,...restData} = data;
    try {
      const res = await mutation.mutateAsync(restData)
      router.push({pathname:"/verify-email",params:{email:res.data.email}})
    } catch (error:any) {
      const msg = getErrorMessage(error)
      showError("Signup Failed",msg)
    }
  }

  return (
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
            Welcome
          </Text>
          <Text className="text-base font-sans-medium text-muted-foreground mt-2 max-w-[320px]">
            Signup to begin managing your subscription
          </Text>
        </View>

        <View className="mt-8 flex gap-4 self-start border border-muted-foreground/10 w-full rounded-2xl p-5">
          <Controller
            control={control}
            name="name"
            render={({field:{value, onChange, onBlur}}) => (
              <FormInput
                label="Name"
                placeholder="Enter your full name"
                onChangeText={onChange}
                onBlur={onBlur}
                value={value}
                autoCapitalize="words"
                autoCorrect={false}
                error={errors.name?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({field:{value,onChange,onBlur}}) => (
              <FormInput
                label="Email"
                placeholder="Enter your email"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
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
                render={({field:{value,onChange}}) => (
                  <PasswordInput
                      label="Password"
                      placeholder="Enter password"
                      value={value}
                      onChangeText={onChange}
                      error={errors.password?.message}
                    />
                )}
                />

            <Controller
                control={control}
                name="confirmPassword"
                render={({field:{value,onChange}}) => (
                  <PasswordInput
                      label="Confirm Password"
                      placeholder="Enter confirm password"
                      value={value}
                      onChangeText={onChange}
                      error={errors.confirmPassword?.message}
                    />
                )}
                />

          <TouchableOpacity onPress={() => {void handleSubmit(signUp)()}} className="bg-accent rounded-2xl items-center py-4 mt-6 ">
            <Text className="text-white/80 text-xl font-sans-bold">
            {mutation.isPending ? 
          <ActivityIndicator color="#ffffff" />
          :
              "Sign up"
          }
            </Text>
          </TouchableOpacity>

          <Text className="text-base mt-4 text-center font-sans-semibold text-muted-foreground">
            Already have an account? 
            <TouchableOpacity onPress={() => router.push('/(auth)/sign-in')}>
              <Text className="!text-accent font-sans-semibold">{" "} Login</Text>
            </TouchableOpacity>
          </Text>

        </View>
        <AppErrorDialog
          visible={error.visible}
          title={error.title}
          message={error.message}
          onClose={() => setError(prev => ({...prev, visible:false}))}
          />
    </View>
  );
};

export default Signup;
