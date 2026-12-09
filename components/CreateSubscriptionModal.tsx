import {
    getSubscriptionIcon,
    SUBSCRIPTION_ICON_OPTIONS,
    type SubscriptionIconName,
} from '@/constants/icons';
import { UseMutationResult } from '@tanstack/react-query';
import clsx from 'clsx';
import dayjs from 'dayjs';
import { useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
interface CreateSubModalProps {
  visible: boolean;
  onClose: () => void;
    onSubmit: UseMutationResult<void, Error, Subscription, unknown>;
}

type Frequency = 'Monthly' | 'Yearly';
type Category = 'Entertainment' | 'AI Tools' | 'Developer Tools' | 'Design' | 'Productivity' | 'Other';
const CATEGORIES: Category[] = ['Entertainment', 'AI Tools', 'Developer Tools', 'Design', 'Productivity', 'Other'];
const CATEGORY_COLORS: Record<Category, string> = {
  'Entertainment': '#ff6b6b',
  'AI Tools': '#b8d4e3',
  'Developer Tools': '#e8def8',
  'Design': '#f5c542',
  'Productivity': '#95e1d3',
  'Other': '#d4d4d4',
};

const CreateSubscriptionModal = ({visible,onClose, onSubmit}:CreateSubModalProps) => {

    const [name, setName] = useState<string>('');
    const [price, setPrice] = useState('');
    const [frequency, setFrequency] = useState<Frequency>('Monthly');
    const [category, setCategory] = useState<Category>('Other');
    const [iconName, setIconName] = useState<SubscriptionIconName>('generic');

    const isValidPrice = () => {
        const trimmedPrice = price.trim();
        if (!trimmedPrice) return false;
        // Strict numeric pattern check
        if (!/^\s*[+-]?(\d+(\.\d+)?|\.\d+)\s*$/.test(trimmedPrice)) return false;
        const numValue = Number(trimmedPrice);
        return Number.isFinite(numValue) && numValue > 0;
    };

    const isValidForm = name.trim() !== '' && isValidPrice();

    const handleSubmit = () => {
        if (!isValidForm) return;

        const priceValue = Number(price.trim());
        const now = dayjs();
        const renewalDate = frequency === 'Monthly' ? now.add(1, 'month') : now.add(1, 'year');

        const newSubscription: Subscription = {
        name: name.trim(),
        price: priceValue,
        currency: 'USD',
        category,
        status: 'active',
        startDate: now.toISOString(),
        renewalDate: renewalDate.toISOString(),
        iconName,
        billing: frequency,
        color: CATEGORY_COLORS[category],
        };

        onSubmit.mutate(newSubscription);

        resetForm();
        onClose();
    };

    const resetForm = () => {
        setName('');
        setPrice('');
        setFrequency('Monthly');
        setCategory('Other');
        setIconName('generic');
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

  return (
   <Modal
    visible={visible}
    onRequestClose={handleClose}
    transparent
    animationType='slide'
   >

    <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? "padding" : 'height'}
        className='flex-1'
        keyboardVerticalOffset={0}
    >
        <Pressable onPress={handleClose} className='flex-1 bg-black/50'>
            <Pressable onPress={e => e.stopPropagation()} className='mt-auto bg-background max-h-[85%] rounded-t-3xl'>
                <View className='flex-row items-center justify-between border-b border-border px-5 py-4'>
                    <Text className="text-lg font-sans-bold text-primary">New Subscription</Text>
                    <Pressable className='size-9 items-center justify-center rounded-full bg-muted' onPress={handleClose}>
                        <Text className='text-lg font-sans-bold text-primary'>X</Text>
                    </Pressable>
                </View>

        <ScrollView 
            contentContainerClassName='p-5 pb-10 gap-5'
            keyboardShouldPersistTaps='handled'
            showsVerticalScrollIndicator={false}
            >
                <View className='gap-2'>
                    <Text className='text-sm font-sans-bold text-primary'>Name</Text>
                    <TextInput
                        className='rounded-2xl border border-border bg-background px-4
                        py-4 text-base font-sans-medium text-primary'
                        placeholder='Subscription name'
                        placeholderTextColor="rgba(0, 0, 0, 0.4)"
                        value={name}
                        onChangeText={setName}
                    />
                </View>

                <View className='gap-2'>
                    <Text className='text-sm font-sans-bold text-primary'>Icon</Text>
                    <View className='flex-row flex-wrap gap-3'>
                        {SUBSCRIPTION_ICON_OPTIONS.map(({ key, label }) => {
                            const selected = iconName === key;

                            return (
                                <Pressable
                                    key={key}
                                    onPress={() => setIconName(key)}
                                    accessibilityRole='button'
                                    accessibilityLabel={`${label} icon`}
                                    accessibilityState={{ selected }}
                                    className={clsx(
                                        'size-14 items-center justify-center rounded-xl border bg-background',
                                        selected ? 'border-accent bg-accent/10' : 'border-border',
                                    )}
                                >
                                    <Image
                                        source={getSubscriptionIcon(key)}
                                        className='size-8'
                                        resizeMode='contain'
                                    />
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                <View className='gap-2'>
                    <Text className='text-sm font-sans-bold text-primary'>Price</Text>
                    <TextInput
                        className='rounded-2xl border border-border bg-background px-4
                        py-4 text-base font-sans-medium text-primary'
                        placeholder='0.00'
                        placeholderTextColor="rgba(0, 0, 0, 0.4)"
                        value={price}
                        onChangeText={setPrice}
                        keyboardType='decimal-pad'
                    />
                </View>

                <View className='gap-2'>
                    <Text className='text-sm font-sans-bold text-primary'>Frequency</Text>
                    <View className='flex-row gap-3'>
                        <Pressable onPress={() => setFrequency('Monthly')}
                            className={clsx('flex-1 items-center rounded-2xl border border-border bg-background py-3', frequency === 'Monthly' && "border-accent bg-accent/10" )}>
                                    <Text className='text-sm font-sans-semibold text-muted-foreground'>Monthly</Text>
                        </Pressable>
                        <Pressable onPress={() => setFrequency('Yearly')}
                            className={clsx('flex-1 items-center rounded-2xl border border-border bg-background py-3', frequency === 'Yearly' && "border-accent bg-accent/10" )}>
                                    <Text className='text-sm font-sans-semibold text-muted-foreground'>Yearly</Text>
                        </Pressable>
                    </View>
                </View>

                <View className='gap-2'>
                    <Text className='text-sm font-sans-bold text-primary'>Categories</Text>
                    <View className='flex flex-row flex-wrap gap-2' >
                        {
                            CATEGORIES.map(c => (
                                <Pressable key={c} onPress={() => setCategory(c)}
                                className={clsx('rounded-full border border-border bg-background px-4 py-2',c === category && "border-accent bg-accent/10")}>
                                    <Text className={clsx('text-sm font-sans-semibold text-muted-foreground', c === category && 'text-accent')}>
                                        {c}
                                    </Text>
                                </Pressable>
                            ))
                        }

                    </View>
                </View>

                <Pressable onPress={handleSubmit}
                    className={clsx('mt-1 items-center rounded-2xl bg-accent py-4', 
                        !isValidForm && 'bg-accent/45')}
                    disabled={!isValidForm}
                    >
                         <Text className='text-base font-sans-bold text-primary'>
                        {onSubmit.isPending?
                         <ActivityIndicator color="#ffffff" />
                         :
                        "Create Subscription"
                        }</Text>
                </Pressable>
                    
                    

        </ScrollView>
                    </Pressable>
            </Pressable>
    </KeyboardAvoidingView>
   </Modal>
  )
}

export default CreateSubscriptionModal