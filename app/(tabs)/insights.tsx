import { formatCurrency } from "@/libs/utils";
import api from "@/services/api";
import {
  getUpcomingSubscriptions,
  type UpcomingSubscriptionItem,
} from "@/services/subscriptions";
import { Entypo, Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { router } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const chartHeight = 220;
const weekdays = [
  { day: "Mon" },
  { day: "Tue" },
  { day: "Wed" },
  { day: "Thu" },
  { day: "Fri" },
  { day: "Sat" },
  { day: "Sun" },
];

interface ChartDay {
  day: string;
  amount: number;
}

interface CurrencySeries {
  currency: string;
  days: ChartDay[];
}

function getWeekdayIndex(date: string): number {
  const dayIndex = dayjs(date).day();
  return dayIndex === 0 ? 6 : dayIndex - 1;
}

function buildSpendingSeries(
  subscriptions: UpcomingSubscriptionItem[],
): CurrencySeries[] {
  const currencies = [...new Set(subscriptions.map(({ currency }) => currency))];

  return currencies.map((currency) => {
    const days = weekdays.map(({ day }) => ({ day, amount: 0 }));

    subscriptions
      .filter((subscription) => subscription.currency === currency)
      .forEach((subscription) => {
        const index = getWeekdayIndex(subscription.renewalDate);
        days[index].amount += subscription.price;
      });

    return { currency, days };
  });
}

const Insights = () => {
  const {
    data: upcoming = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ["upSubs"],
    queryFn: getUpcomingSubscriptions,
  });

  const nextSubscription = upcoming.reduce<UpcomingSubscriptionItem | null>(
    (next, subscription) =>
      !next ||
      dayjs(subscription.renewalDate).isBefore(dayjs(next.renewalDate))
        ? subscription
        : next,
    null,
  );
  const spendingSeries = buildSpendingSeries(upcoming);

  const getExpense = async () => {
      const res = await api.get('subscriptions/month-expense')
      return res
  }

  const {data} = useQuery({
    queryKey:['expense'],
    queryFn: getExpense
  })



  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        contentContainerClassName="gap-5 p-5 pb-40"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-1 flex-row items-center justify-between">
          <TouchableOpacity
            onPress={() => router.back()}
            accessibilityLabel="Go back"
            className="items-center justify-center rounded-full border border-muted-foreground/20 p-4"
          >
            <Ionicons name="arrow-back" size={24} color="#081126" />
          </TouchableOpacity>
          <Text className="text-2xl font-sans-bold text-dark">
            Monthly Insights
          </Text>
          <View className="items-center justify-center rounded-full border border-muted-foreground/20 p-4">
            <Entypo name="dots-three-horizontal" size={24} color="#081126" />
          </View>
        </View>

        <View>
          <Text className="mb-3 text-xl font-sans-semibold text-primary">
            Upcoming spending
          </Text>

          {isPending ? (
            <Text className="py-6 text-center font-sans-medium text-primary/70">
              Loading upcoming subscriptions...
            </Text>
          ) : isError ? (
            <Text className="py-6 text-center font-sans-medium text-destructive">
              Could not load upcoming subscriptions.
            </Text>
          ) : spendingSeries.length === 0 ? (
            <Text className="py-6 text-center font-sans-medium text-primary/70">
              No subscriptions due in the next 7 days.
            </Text>
          ) : (
            spendingSeries.map(({ currency, days }) => {
              const maxAmount = Math.max(...days.map(({ amount }) => amount));
              const scaleMax = Math.max(20, Math.ceil(maxAmount / 5) * 5 + 5);
              const tickLabels = [1, 0.75, 0.5, 0.25, 0].map((fraction) =>
                Math.round(scaleMax * fraction).toString(),
              );
              const nextDayIndex = nextSubscription
                ? getWeekdayIndex(nextSubscription.renewalDate)
                : -1;
              const highlightedDay =
                nextSubscription?.currency === currency ? nextDayIndex : -1;

              return (
                <View
                  key={currency}
                  accessibilityRole="image"
                  accessibilityLabel={`Upcoming spending in ${currency}. ${
                    nextSubscription?.currency === currency
                      ? `${nextSubscription.name} is the next renewal.`
                      : ""
                  }`}
                  className="mb-4 rounded-2xl bg-muted px-4 pb-4 pt-5"
                >
                  <View className="flex-row">
                    <View
                      className="relative mr-2 w-7"
                      style={{ height: chartHeight }}
                    >
                      {tickLabels.map((label, index) => (
                        <Text
                          key={`${currency}-${index}`}
                          className="absolute right-0 text-sm font-sans-medium text-primary/70"
                          style={{
                            top: `${index * 25}%`,
                            transform: [
                              { translateY: index === 0 ? 0 : -8 },
                            ],
                          }}
                        >
                          {label}
                        </Text>
                      ))}
                    </View>

                    <View className="flex-1">
                      <View
                        className="relative"
                        style={{ height: chartHeight }}
                      >
                        {tickLabels.map((label, index) => (
                          <View
                            key={`${currency}-grid-${index}`}
                            className="absolute left-0 right-0 border-t border-dashed border-primary/15"
                            style={{ top: `${index * 25}%` }}
                          />
                        ))}

                        <View className="absolute inset-0 flex-row justify-between">
                          {days.map(({ day, amount }, index) => {
                            const isHighlighted = index === highlightedDay;
                            const barHeight = (amount / scaleMax) * 190;
                            const tooltipTop = chartHeight - barHeight - 36;

                            return (
                              <View
                                key={day}
                                className="relative h-full flex-1 items-center"
                              >
                                {isHighlighted && nextSubscription && (
                                  <View
                                    className="absolute z-10 items-center rounded-xl bg-white px-2 py-1"
                                    style={{ top: tooltipTop }}
                                  >
                                    <Text className="font-sans-semibold text-accent">
                                      {formatCurrency(
                                        days[index].amount,
                                        currency,
                                      )}
                                    </Text>
                                    <View
                                      className="absolute -bottom-1 h-2 w-2 rotate-45 bg-white"
                                      style={{ left: "50%", marginLeft: -4 }}
                                    />
                                  </View>
                                )}
                                <View
                                  className={`absolute bottom-0 w-3.5 rounded-full ${
                                    isHighlighted ? "bg-accent" : "bg-primary"
                                  }`}
                                  style={{ height: barHeight }}
                                />
                              </View>
                            );
                          })}
                        </View>
                      </View>

                      <View className="mt-3 flex-row justify-between">
                        {days.map(({ day }) => (
                          <Text
                            key={day}
                            className="flex-1 text-center text-sm font-sans-medium text-primary/80"
                          >
                            {day}
                          </Text>
                        ))}
                      </View>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>

        <View>
          <View className="flex flex-row items-center justify-between rounded-2xl border border-muted-foreground/20 p-5">
            <View className="flex justify-between gap-2 items-start">
              <Text className="text-primary text-base font-sans-bold">Expenses</Text>
              <Text className="text-muted-foreground font-sans-medium text-sm">
                {dayjs().format("MMMM YYYY")}
              </Text>
            </View>
            <View className="gap-2 justify-between items-end"> 
              <Text className="text-primary text-base font-sans-bold">-${data?.data}</Text>
              <Text className="text-muted-foreground font-sans-medium text-sm">
                +12%
              </Text>
            </View>
          </View>
        </View>

  

      </ScrollView>
    </SafeAreaView>
  );
};

export default Insights;
