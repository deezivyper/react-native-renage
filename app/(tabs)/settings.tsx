import AppErrorDialog from "@/components/ErrorDialog";
import FormInput from "@/components/forms/FormInput";
import PasswordInput from "@/components/forms/PasswordInput";
import {
  ProfileUpdateInputType,
  ProfileUpdateType,
  updateProfileSchema,
} from "@/schema/auth.schema";
import api from "@/services/api";
import useAuthStore from "@/store/auth.store";
import getErrorMessage from "@/utils/getErrorMessage";
import { Ionicons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Settings = () => {
  const user = useAuthStore(state => state.user)
  const setUser = useAuthStore(state => state.setUser)
  const logout = useAuthStore(state => state.logout)

  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [error, setError] = useState({
    title:"",
    message:"",
    visible:false
  })
  
  const {control,handleSubmit,reset,formState:{errors, isSubmitting}} = useForm<
    ProfileUpdateInputType,
    unknown,
    ProfileUpdateType
  >({
    resolver:zodResolver(updateProfileSchema),
    defaultValues:{
      name: user?.name ?? '',
      email: user?.email ?? ''
    }
  })

    const saveProfile = async (values: ProfileUpdateType) => {
      try {
        const profilePayload = {
          name: values.name.trim(),
          ...(values.passwordp?.trim()
            ? { password: values.passwordp }
            : {}),
        };
        const {data: updatedUser} = await api.patch('auth/profile', profilePayload);
        setUser(updatedUser);

        const normalizedEmail = values.email.trim().toLowerCase();
        if (normalizedEmail !== user?.email.trim().toLowerCase()) {
          await api.post('auth/profile/email-change', {email: normalizedEmail});
          setPendingEmail(normalizedEmail);
          setVerificationCode('');
        } else {
          setPendingEmail(null);
        }
      } catch (saveError) {
        const msg = getErrorMessage(saveError)
        console.error('Failed to save profile', msg);
        setError({
          title:'Profile Update Error',
          message:'Your profile could not be saved. Please check your connection and try again.',
          visible:true
        });
      }
    };


const verifyEmailChange = async () => {
    setIsVerifyingEmail(true);
    try {
      const {data: updatedUser} = await api.post(
        'auth/profile/email-change/verify',
        {code: verificationCode},
      );
      setUser(updatedUser);
      setPendingEmail(null);
      setVerificationCode('');
    } catch (verificationError) {
      console.error('Failed to verify profile email', verificationError);
      setError({
        title:'Email Verification Error',
        message:'That code could not be verified. Check it and try again.',
        visible:true
    });
    } finally {
      setIsVerifyingEmail(false);
    }
  };

    useEffect(() => {
    reset({
      name: user?.name ?? '',
      email: user?.email ?? '',
      passwordp:"",
      confirmPasswordp:""
    });
  }, [user, reset]);
  return (
    <SafeAreaView className="flex-1 p-5 bg-background">
    <KeyboardAvoidingView
             behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
             >
      <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="pb-40"
      >
          <View>
            <View className="flex-row items-center justify-between mb-10">
              <TouchableOpacity onPress={() => router.back()} className="rounded-full border border-muted-foreground/20 p-4 items-center justify-center">
                <Ionicons name="arrow-back" size={24} color="black" />
              </TouchableOpacity>
            <Text className="text-2xl font-bold text-dark ">Settings</Text>
            <View></View>
            </View>
          </View>

            <Text className="mt-5 text-primary font-sans-semibold text-xl">
              Account Details
            </Text>
        <View className='flex flex-col  gap-y-2'>
          <Controller
              control={control}
              name="name"
              render={({field:{value, onChange, onBlur}}) => (
                <FormInput
                  label="Name"
                  placeholder="Enter your name"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.name?.message}
                  autoCapitalize="words"
                />
              )}
            />

            <Controller
                control={control}
                name="email"
                render={({field:{value,onChange,onBlur}}) => (
                  <FormInput
                    label="Email"
                    placeholder="Enter a valid email address"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    error={errors.email?.message}
                    />
                )}
            />
            {pendingEmail  &&
              <View className="mt-2 gap-y-2">
                <Text className="text-sm text-muted-foreground">
                  Enter the verification code sent to {pendingEmail}
                </Text>
                <TextInput
                  value={verificationCode}
                  onChangeText={(value) => setVerificationCode(value.replace(/\D/g, '').slice(0, 6))}
                  keyboardType="number-pad"
                  maxLength={6}
                  className="rounded-xl border border-primary px-4 py-2 text-dark-100"
                  placeholder="6-digit code"
                />
                <TouchableOpacity
                  onPress={() => { void verifyEmailChange(); }}
                  disabled={verificationCode.length !== 6 || isVerifyingEmail}
                  className="items-center rounded-full bg-accent py-2 disabled:opacity-50"
                >
                  <Text className="font-quicksand-bold text-white">
                    {isVerifyingEmail ? 'Verifying...' : 'Verify Email'}
                  </Text>
                </TouchableOpacity>
              </View>
            }

            <Text className="mt-10 text-primary font-sans-semibold text-xl">
              Change Password
            </Text>
            <Controller
              control={control}
              name="passwordp"
              render={({field:{value,onChange,onBlur}}) => (
                <PasswordInput
                    label="Enter Password"
                    placeholder="Enter a new password"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.passwordp?.message}
                />
                )}
            />
            <Controller
              control={control}
              name="confirmPasswordp"
              render={({field:{value,onChange,onBlur}}) => (
                <PasswordInput
                    label="Confirm Password"
                    placeholder="Confirm Password"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.confirmPasswordp?.message}
                />
                )}
            />

             <View className="border rounded-full border-accent mt-2">
                <TouchableOpacity
                  onPress={() => { void handleSubmit(saveProfile)(); }}
                  disabled={isSubmitting}
                  className="flex flex-row items-center justify-center gap-5"
                >
             
              <Text className='text-lg font-quicksand-bold text-primary text-center py-2'>
                {isSubmitting ? 'Saving...' : 'Save Profile'}
              </Text>
              </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={() => logout()} className="bg-red-500 mt-10 rounded-full p-5 items-center justify-center">
                <Text className="text-white font-sans-semibold text-base">
                  Logout
                </Text>
              </TouchableOpacity>

        </View>
        
      </ScrollView>
      </KeyboardAvoidingView>
      <AppErrorDialog
        message={error.message}
        title={error.title}
        visible={error.visible}
        onClose={() => setError({title:"", message:"", visible:false})}
        />
    </SafeAreaView>
  );
};

export default Settings;
