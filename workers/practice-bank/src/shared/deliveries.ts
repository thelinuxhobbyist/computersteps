import { addDays, formatLongDay, ukToday, type Day } from "./rolling-dates";

export const DELIVERIES = {
  name: "Westford Deliveries",
  phone: "0306 999 0610",
  email: "help@westforddeliveries.practice",
} as const;

export const COLLECTION_POINT = {
  name: "Westford Library Counter",
  address: "12 Market Street, Westford, WE1 2AA",
  hours: "Monday to Friday 9am to 5pm. Saturday 9am to 1pm. Closed Sunday.",
} as const;

export type ParcelStatus = "label_created" | "received" | "in_transit" | "out_for_delivery" | "attempted" | "delivered";

export type DeliveryAction = "change_date" | "safe_place" | "neighbour" | "collection_point" | "instructions" | "correct_address" | "support";

export type ParcelRecord = {
  code: string;
  status: ParcelStatus;
  statusLabel: string;
  estimatedDelivery: string | null;
  note: string;
  history: { at: string; label: string }[];
  /** Inclusive calendar range when the parcel can be rebooked. Empty when the date cannot change. */
  dateFrom: string;
  dateTo: string;
  actions: DeliveryAction[];
};

/**
 * The practice parcels. Every date is counted from today, so a parcel that is "out for delivery"
 * is always out for delivery today, and one that was "delivered" was delivered a few days ago.
 */
export function parcelsFor(today: Day): ParcelRecord[] {
  const day = (offset: number): Day => addDays(today, offset);
  const created = (offset: number) => ({ at: day(offset), label: "Label created" });
  const received = (offset: number) => ({ at: day(offset), label: "Parcel received at the Westford depot" });
  const transit = (offset: number) => ({ at: day(offset), label: "In transit to the local depot" });
  const out = (offset: number) => ({ at: day(offset), label: "Out for delivery" });
  const attempted = (offset: number) => ({ at: day(offset), label: "Delivery attempted. Nobody was in, and no safe place was nominated." });
  const delivered = (offset: number) => ({ at: day(offset), label: "Delivered" });

  return [
    {
      code: "WF48271936",
      status: "in_transit",
      statusLabel: "In transit",
      estimatedDelivery: day(2),
      note: "The parcel is on its way to the local depot.",
      history: [created(-4), received(-3), transit(-1)],
      dateFrom: day(3),
      dateTo: day(33),
      actions: ["change_date", "safe_place", "neighbour", "collection_point", "instructions", "correct_address"],
    },
    {
      code: "WF19384720",
      status: "out_for_delivery",
      statusLabel: "Out for delivery",
      estimatedDelivery: day(0),
      note: "A driver has this parcel and expects to deliver it today.",
      history: [created(-4), received(-3), transit(-1), out(0)],
      dateFrom: "",
      dateTo: "",
      actions: ["safe_place", "neighbour", "instructions"],
    },
    {
      code: "WF55019283",
      status: "attempted",
      statusLabel: "Delivery attempted",
      estimatedDelivery: day(1),
      note: `We tried to deliver this parcel on ${formatLongDay(day(-1))}. Nobody was in, and no safe place was nominated.`,
      history: [created(-4), received(-3), transit(-2), attempted(-1)],
      dateFrom: day(2),
      dateTo: day(32),
      actions: ["change_date", "safe_place", "neighbour", "collection_point", "instructions"],
    },
    {
      code: "WF22018475",
      status: "delivered",
      statusLabel: "Delivered",
      estimatedDelivery: null,
      note: `This parcel was delivered on ${formatLongDay(day(-2))}.`,
      history: [created(-5), delivered(-2)],
      dateFrom: "",
      dateTo: "",
      actions: [],
    },
    {
      code: "WF77190334",
      status: "label_created",
      statusLabel: "Label created",
      estimatedDelivery: day(4),
      note: "The sender has created a label. We have not received the parcel yet.",
      history: [created(-1)],
      dateFrom: day(5),
      dateTo: day(35),
      actions: ["change_date", "safe_place", "instructions", "correct_address"],
    },
    {
      code: "WF33018462",
      status: "received",
      statusLabel: "Parcel received",
      estimatedDelivery: day(3),
      note: "The parcel is at the Westford depot and has not left for delivery yet.",
      history: [created(-2), received(-1)],
      dateFrom: day(4),
      dateTo: day(34),
      actions: ["change_date", "safe_place", "neighbour", "collection_point", "instructions", "correct_address"],
    },
  ];
}

/** Looks a parcel up by tracking code. Dates are counted from `today`, which is the UK date now unless a test says otherwise. */
export function findParcel(code: string, today: Day = ukToday()): ParcelRecord | undefined {
  const cleaned = code.replace(/\s/g, "").toUpperCase();
  return parcelsFor(today).find((parcel) => parcel.code === cleaned);
}

export const ACTION_LABELS: Record<DeliveryAction, string> = {
  change_date: "Change the delivery date",
  safe_place: "Leave it in a safe place",
  neighbour: "Deliver to a neighbour",
  collection_point: "Send it to a collection point",
  instructions: "Add delivery instructions",
  correct_address: "Correct the address",
  support: "Ask for help",
};
