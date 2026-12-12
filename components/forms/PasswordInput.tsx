import { useState } from "react";
import { Text, TextInput, TextInputProps, TouchableOpacity, View } from "react-native";

interface PasswordInputProps extends TextInputProps {
    label:string,
    error?:string,
}

const PasswordInput = ({label,error,...props}:PasswordInputProps) => {
    const [showPassword, setShowPassword] = useState(false);

  return (
   <View className="mt-4">
    <Text className="text-base font-sans-semibold text-primary">{label}</Text>
    <View className="relative">
    <TextInput
        {...props}
        placeholderTextColor="#9CA3AF"
        secureTextEntry={!showPassword}
        className={`${error ? 'border-red-400' : 'border-primary/30' } border h-14  rounded-2xl p-4 text-base font-sans-medium mt-2`} 
        />
    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
        <Text className="absolute -top-10 right-4 h-14 text-sm justify-center uppercase font-sans-semibold text-muted-foreground/50">
        {showPassword?"hide":"show"}
        </Text>
    </TouchableOpacity>
    </View>
        {error && 
        <Text className="text-sm text-red-500 font-sans-medium mt-2 ml-1">  
            {error}
        </Text>}

   </View>
  )
}

export default PasswordInput