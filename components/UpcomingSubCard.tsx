import { getSubscriptionIcon } from '@/constants/icons'
import { formatCurrency } from '@/libs/utils'
import type { UpcomingSubscriptionItem } from '@/services/subscriptions'
import dayjs from 'dayjs'
import { Image, Text, View } from 'react-native'

const UpcomingSubCard = ({name,price, renewalDate, iconName,currency}:  UpcomingSubscriptionItem) => {
  const daysLeft = dayjs(renewalDate)
    .startOf('day')
    .diff(dayjs().startOf('day'), 'day')

     const iconSource = iconName ? getSubscriptionIcon(iconName) :  getSubscriptionIcon()
  return (
    <View className="mr-4 w-44 border rounded-2xl border-black/10 p-4 bg-background">
      <View className="flex-row items-center gap-3">
       <Image source={iconSource} className="size-8 rounded-lg" />
        <View> 
          <Text className="text-lg font-sans-bold text-primary">
            {formatCurrency(price, currency)}
          </Text>
          <Text className="text-sm font-sans-semibold text-muted-foreground">
            {daysLeft === 0
              ? 'Due today'
              : daysLeft === 1
                ? '1 day left'
                : daysLeft < 0
                  ? 'Overdue'
                  : `${daysLeft} days left`}
          </Text>
        </View>
      </View>
      <Text className="mt-2 text-lg font-sans-bold text-primary">{name}</Text>
    </View>
  )
}

export default UpcomingSubCard