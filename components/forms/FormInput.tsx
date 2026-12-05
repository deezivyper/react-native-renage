import { Text, TextInput, TextInputProps, View } from "react-native";

interface FormInputProps extends TextInputProps  {
    label: string;
    error?: string;
}


const FormInput = ({label,error,placeholder,...props}:FormInputProps) => {
  return (
    <View className="mt-5">
        <Text className="text-lg font-sans-semibold text-primary ">
            {label}
        </Text>
        <TextInput {...props}
            placeholder={placeholder}
            placeholderTextColor="#9CA3AF"
            className={`${error ? 'border-red-400' : 'border-primary/30' } border  rounded-2xl p-4 text-base font-sans-medium mt-2`} />
        
        {error && 
        <Text className="text-sm text-red-500 font-sans-medium mt-2 ml-1">  
            {error}
            </Text>}
    </View>
  )
}

export default FormInput