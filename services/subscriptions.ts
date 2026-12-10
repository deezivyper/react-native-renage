import api from "@/services/api";

interface UpcomingSubscriptionResponse {
  id: string;
  name: string;
  price: number | string;
  currency: string;
  billing: string;
  renewalDate: string;
  iconName?: string;
  status?: string;
  category?: string;
  plan?: string;
  paymentMethod?: string | null;
  startDate?: string;
  color?: string;
}

export interface UpcomingSubscriptionItem
  extends Omit<UpcomingSubscriptionResponse, "price" | "paymentMethod"> {
  price: number;
  paymentMethod?: string;
}

export async function getUpcomingSubscriptions(): Promise<
  UpcomingSubscriptionItem[]
> {
  const { data } = await api.get<UpcomingSubscriptionResponse[]>(
    "subscriptions/upcoming",
  );

  return data.map((subscription) => {
    const price = Number(subscription.price);
    if (!Number.isFinite(price) || price < 0) {
      throw new Error(
        `Invalid price for subscription "${subscription.name}"`,
      );
    }

    if (!Number.isFinite(new Date(subscription.renewalDate).getTime())) {
      throw new Error(
        `Invalid renewal date for subscription "${subscription.name}"`,
      );
    }

    return {
      ...subscription,
      price,
      paymentMethod: subscription.paymentMethod ?? undefined,
    };
  });
}
