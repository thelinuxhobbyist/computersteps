import type { DailyLifeCategory } from "../shared/daily-life-types";
import type { MailDraft, MailHolder } from "../shared/mail";
import { serviceMail } from "../shared/mail";
import type { SiteId } from "../shared/sites";

export type DailyLifeRule =
  | { kind: "shop_products"; productIds: string[]; minTotalPence?: number }
  | { kind: "shop_min_total"; minTotalPence: number; minDistinctItems?: number }
  | { kind: "bank_transaction_inspected"; descriptionIncludes?: string }
  | { kind: "bank_statement_downloaded" }
  | { kind: "bank_transfer"; minAmountPence?: number }
  | { kind: "bank_top_up" }
  | { kind: "energy_bill_inspected" }
  | { kind: "energy_bill_paid" }
  | { kind: "energy_meter_reading" }
  | { kind: "energy_direct_debit" }
  | { kind: "energy_message" }
  | { kind: "council_tax_paid" }
  | { kind: "council_parking_resolved"; requireRenewal?: boolean }
  | { kind: "council_parking_vouchers" }
  | { kind: "council_request"; requestKind?: string }
  | { kind: "leisure_booking"; activityIds?: string[]; category?: "swimming" | "fitness" | "courts" }
  | { kind: "gp_prescription"; orderKind?: "repeat" | "other" }
  | { kind: "gp_consultation" }
  | { kind: "mobile_bill_paid" }
  | { kind: "mobile_plan_changed" }
  | { kind: "mobile_message" }
  | { kind: "delivery_action"; trackingCode?: string; actions?: string[] }
  | { kind: "travel_booking"; requireFlight?: boolean; requireStay?: boolean; stayKind?: "hotel" | "rental"; city?: string }
  | { kind: "mail_reply"; orgId?: string; subjectIncludes?: string }
  | { kind: "mail_send"; orgId?: string; requireAttachment?: boolean }
  | { kind: "mail_read"; subjectIncludes: string[]; scenario?: string }
  | { kind: "mail_spam_binned"; eventKeyIncludes?: string }
  | { kind: "job_saved" }
  | { kind: "job_applied" };

export type DailyLifeSituation = {
  id: string;
  headline: string;
  intro: string;
};

export type DailyLifeTaskTemplate = {
  id: string;
  category: DailyLifeCategory;
  title: string;
  description: string;
  siteId: SiteId;
  href: string;
  rule: DailyLifeRule;
  /** Optional prerequisite task that must appear in the same session and finish first. */
  dependsOnTaskId?: string;
  /** Optional contextual email delivered into Westford Mail when a session includes this task. */
  sessionMail?: (holder: MailHolder, sessionId: string, at: string) => MailDraft[];
};

/** Neutral, relatable intros with no assumptions about partners, spouses, children or household structure. */
export const DAILY_LIFE_SITUATIONS: DailyLifeSituation[] = [
  {
    id: "busy-day",
    headline: "You've got a busy day ahead!",
    intro: "There are a few everyday jobs that need sorting out today. Complete each one on the relevant Westford website and your list will update automatically.",
  },
  {
    id: "need-attention",
    headline: "A few things need your attention",
    intro: "Several errands, reminders and bookings are waiting to be taken care of. Work through them in any order that suits you.",
  },
  {
    id: "catch-up-afternoon",
    headline: "Time to catch up on everyday admin",
    intro: "A handful of bills, messages and errands have built up. Take your time — nothing here is real, and each task ticks itself off once completed.",
  },
  {
    id: "fresh-week",
    headline: "Fresh week, fresh to-do list",
    intro: "Here is a new mix of everyday online tasks to get sorted out. Open each service, finish the job, and come back to see your progress.",
  },
  {
    id: "reminders-arrived",
    headline: "A few reminders came through today",
    intro: "From bookings and bills to deliveries and emails, there is a bit of everything on your plate. Sort each one out at your own pace.",
  },
  {
    id: "get-organised",
    headline: "Time to get organised",
    intro: "A varied set of everyday tasks is ready for you across the Westford websites. Your progress stays saved to your username.",
  },
  {
    id: "midweek-errands",
    headline: "Midweek errands to tick off",
    intro: "A few practical jobs need handling online today. There is no rush — finish them one by one and watch them update automatically.",
  },
  {
    id: "quiet-morning",
    headline: "A quiet morning to clear your list",
    intro: "Ideal time to get through a few bookings, checks and errands. Everything updates on its own as soon as you complete each task.",
  },
  {
    id: "weekend-prep",
    headline: "Getting everything sorted for the week ahead",
    intro: "Tackle these everyday tasks across shopping, banking, bills and local services. Come back any time to pick up where you left off.",
  },
  {
    id: "daily-roundup",
    headline: "Today's everyday jobs",
    intro: "Here is your latest roundup of practical tasks. Open each website, complete the goal, and Daily Life will recognise it automatically.",
  },
];

export const DAILY_LIFE_TASKS: DailyLifeTaskTemplate[] = [
  // ── 1. SHOPPING AND ONLINE PURCHASES (9 varied tasks) ──────────────────────
  {
    id: "shop-breakfast-essentials",
    category: "shopping",
    title: "Pick up breakfast essentials from Westford Foods",
    description: "Order Free Range Eggs, Butter and Orange Juice from Westford Foods and complete checkout with your Westford Bank card.",
    siteId: "shop",
    href: "/shop/",
    rule: { kind: "shop_products", productIds: ["eggs", "butter", "orange-juice"] },
  },
  {
    id: "shop-pasta-dinner",
    category: "shopping",
    title: "Order ingredients for an easy dinner",
    description: "Buy Spaghetti, Cheddar Cheese and Carrots from Westford Foods and finish paying at checkout.",
    siteId: "shop",
    href: "/shop/",
    rule: { kind: "shop_products", productIds: ["spaghetti", "cheddar-cheese", "carrots"] },
  },
  {
    id: "shop-fruit-bowl",
    category: "shopping",
    title: "Restock fruit and staples online",
    description: "Order Bananas, Red Apples and Red Potatoes from Westford Foods using your practice bank card.",
    siteId: "shop",
    href: "/shop/",
    rule: { kind: "shop_products", productIds: ["bananas", "apples", "potatoes"] },
  },
  {
    id: "shop-cleaning-cupboard",
    category: "shopping",
    title: "Restock the cleaning cupboard",
    description: "Buy Laundry Detergent, Washing Up Liquid and Cleaning Sponges from Westford Foods and complete payment.",
    siteId: "shop",
    href: "/shop/",
    rule: { kind: "shop_products", productIds: ["laundry-detergent", "washing-up-liquid", "sponges"] },
  },
  {
    id: "shop-bathroom-basics",
    category: "shopping",
    title: "Order bathroom essentials",
    description: "Pick up Shampoo, Toothpaste and Hand Soap from Westford Foods and check out online.",
    siteId: "shop",
    href: "/shop/",
    rule: { kind: "shop_products", productIds: ["shampoo", "toothpaste", "hand-soap"] },
  },
  {
    id: "shop-kitchen-kettle",
    category: "shopping",
    title: "Replace your electric kettle and coffee",
    description: "Order the Electric Kettle and Instant Coffee from Westford Foods and complete checkout.",
    siteId: "shop",
    href: "/shop/",
    rule: { kind: "shop_products", productIds: ["kettle", "instant-coffee"] },
  },
  {
    id: "shop-home-comfort",
    category: "shopping",
    title: "Pick up a few home comforts",
    description: "Order a Desk Lamp and a Striped Cushion from Westford Foods and pay with your practice card.",
    siteId: "shop",
    href: "/shop/",
    rule: { kind: "shop_products", productIds: ["table-lamp", "cushion"] },
  },
  {
    id: "shop-rainy-day",
    category: "shopping",
    title: "Order wet-weather and indoor essentials",
    description: "Buy the Yellow Rain Cape and a Pair of Slippers from Westford Foods and complete checkout.",
    siteId: "shop",
    href: "/shop/",
    rule: { kind: "shop_products", productIds: ["raincoat", "slippers"] },
  },
  {
    id: "shop-free-delivery",
    category: "shopping",
    title: "Do a bigger shop that qualifies for free delivery",
    description: "Place a Westford Foods order of at least £35.00 across at least 3 different items to unlock free delivery.",
    siteId: "shop",
    href: "/shop/",
    rule: { kind: "shop_min_total", minTotalPence: 3500, minDistinctItems: 3 },
  },

  // ── 2. BANKING, TRANSACTIONS AND PAYMENTS (5 tasks) ────────────────────────
  {
    id: "bank-check-broadband",
    category: "banking",
    title: "Check your broadband payment in Westford Bank",
    description: "Open Transactions in Westford Bank, find a Westford Broadband payment and expand it to inspect the full details.",
    siteId: "bank",
    href: "/scenarios/practice-bank/transactions/",
    rule: { kind: "bank_transaction_inspected", descriptionIncludes: "Westford Broadband" },
  },
  {
    id: "bank-check-transactions",
    category: "banking",
    title: "Review a recent transaction in Westford Bank",
    description: "Go to Transactions in Westford Bank and open any transaction row to check its date, category and running balance.",
    siteId: "bank",
    href: "/scenarios/practice-bank/transactions/",
    rule: { kind: "bank_transaction_inspected" },
  },
  {
    id: "bank-download-statement",
    category: "banking",
    title: "Download a bank statement for your records",
    description: "Open Statements in Westford Bank, choose a monthly statement and download the PDF copy.",
    siteId: "bank",
    href: "/scenarios/practice-bank/statements/",
    rule: { kind: "bank_statement_downloaded" },
  },
  {
    id: "bank-send-transfer",
    category: "banking",
    title: "Send a bank transfer from Westford Bank",
    description: "Use Pay someone in Westford Bank to send a practice bank transfer of at least £10.00.",
    siteId: "bank",
    href: "/scenarios/practice-bank/pay/",
    rule: { kind: "bank_transfer", minAmountPence: 1000 },
  },
  {
    id: "bank-verify-shop-payment",
    category: "banking",
    title: "Check your Westford Foods payment in your bank",
    description: "Once your Westford Foods order is paid, open Transactions in Westford Bank and expand the Westford Foods payment to verify it.",
    siteId: "bank",
    href: "/scenarios/practice-bank/transactions/",
    dependsOnTaskId: "shop-breakfast-essentials",
    rule: { kind: "bank_transaction_inspected", descriptionIncludes: "Westford Foods" },
  },

  // ── 3. HOUSEHOLD BILLS AND UTILITIES (7 tasks) ─────────────────────────────
  {
    id: "energy-check-latest-bill",
    category: "bills",
    title: "Check your latest electricity bill",
    description: "Open Westford Energy, view your latest electricity bill and open the bill check summary or save a copy of it.",
    siteId: "energy",
    href: "/scenarios/energy/bills/",
    rule: { kind: "energy_bill_inspected" },
    sessionMail: (holder, sessionId, at) =>
      serviceMail(holder, {
        from: "energy",
        scenario: "energy",
        subject: "Your latest Westford Energy bill is ready",
        body: `Dear ${holder.fullName},

Your latest monthly electricity bill is now ready to view on Westford Energy.

Please log in to check the amount due, the meter readings and the payment deadline.

Westford Energy`,
        at,
        eventKey: `daily.${sessionId}.energy.bill-ready`,
        eventRef: sessionId,
      }),
  },
  {
    id: "energy-pay-bill",
    category: "bills",
    title: "Pay your electricity bill online",
    description: "Go to Westford Energy and pay towards your electricity bill using your Westford Bank card or bank transfer.",
    siteId: "energy",
    href: "/scenarios/energy/payments/pay/",
    rule: { kind: "energy_bill_paid" },
  },
  {
    id: "energy-meter-reading",
    category: "bills",
    title: "Submit an up-to-date electricity meter reading",
    description: "Open Usage & Meter Readings on Westford Energy and submit a new electricity reading.",
    siteId: "energy",
    href: "/scenarios/energy/usage/meter-reading/",
    rule: { kind: "energy_meter_reading" },
  },
  {
    id: "energy-direct-debit",
    category: "bills",
    title: "Set up a monthly Direct Debit for electricity",
    description: "Open Payments on Westford Energy and set up a Direct Debit using your Westford Bank details.",
    siteId: "energy",
    href: "/scenarios/energy/payments/direct-debit/",
    rule: { kind: "energy_direct_debit" },
  },
  {
    id: "council-pay-tax",
    category: "bills",
    title: "Pay your Council Tax instalment",
    description: "Open Council Tax on Westford Council and pay the current instalment using your Westford Bank account.",
    siteId: "council",
    href: "/scenarios/council/council-tax/",
    rule: { kind: "council_tax_paid" },
  },
  {
    id: "mobile-pay-bill",
    category: "bills",
    title: "Pay your current Westford Mobile bill",
    description: "Go to Westford Mobile, check the balance due on your phone bill and pay it online.",
    siteId: "mobile",
    href: "/scenarios/mobile/payments/",
    rule: { kind: "mobile_bill_paid" },
  },
  {
    id: "mobile-change-plan",
    category: "bills",
    title: "Review and switch your mobile phone plan",
    description: "Compare the Essential, Everyday and Unlimited plans on Westford Mobile and switch to a different plan.",
    siteId: "mobile",
    href: "/scenarios/mobile/plan/",
    rule: { kind: "mobile_plan_changed" },
  },

  // ── 4. APPOINTMENTS AND BOOKINGS (9 tasks) ─────────────────────────────────
  {
    id: "leisure-swim-beginner",
    category: "bookings",
    title: "Book a swimming lesson",
    description: "Open Westford Leisure and book an Adult Beginner or Adult Improver Swimming Lesson for a slot that suits you.",
    siteId: "leisure",
    href: "/scenarios/leisure/",
    rule: { kind: "leisure_booking", activityIds: ["swim-beginner", "swim-improver"] },
  },
  {
    id: "leisure-lane-swim",
    category: "bookings",
    title: "Book a lane swimming session",
    description: "Reserve a Lane Swimming Session at Westford Leisure using your Westford Bank account.",
    siteId: "leisure",
    href: "/scenarios/leisure/",
    rule: { kind: "leisure_booking", activityIds: ["lane-swim"] },
  },
  {
    id: "leisure-aqua-aerobics",
    category: "bookings",
    title: "Book an Aqua Aerobics class",
    description: "Find Aqua Aerobics under Swimming on Westford Leisure and confirm a booking.",
    siteId: "leisure",
    href: "/scenarios/leisure/",
    rule: { kind: "leisure_booking", activityIds: ["aqua-aerobics"] },
  },
  {
    id: "leisure-gym-induction",
    category: "bookings",
    title: "Book a gym induction",
    description: "Open Westford Leisure, select Gym Induction under Fitness & classes and confirm a time slot.",
    siteId: "leisure",
    href: "/scenarios/leisure/",
    rule: { kind: "leisure_booking", activityIds: ["gym-induction"] },
  },
  {
    id: "leisure-fitness-class",
    category: "bookings",
    title: "Book a yoga, Pilates or cycling class",
    description: "Choose Morning Yoga, Gentle Pilates or Indoor Cycling on Westford Leisure and confirm your place.",
    siteId: "leisure",
    href: "/scenarios/leisure/",
    rule: { kind: "leisure_booking", activityIds: ["morning-yoga", "gentle-pilates", "indoor-cycling"] },
  },
  {
    id: "leisure-court-hire",
    category: "bookings",
    title: "Book a badminton, squash or table tennis court",
    description: "Open Courts & sports on Westford Leisure and reserve a court or table for an upcoming session.",
    siteId: "leisure",
    href: "/scenarios/leisure/",
    rule: { kind: "leisure_booking", category: "courts" },
  },
  {
    id: "gp-repeat-prescription",
    category: "bookings",
    title: "Order a repeat prescription from Westford Surgery",
    description: "Sign in to online prescriptions on Westford Surgery and submit a repeat prescription request.",
    siteId: "gp",
    href: "/scenarios/gp-surgery/prescriptions/",
    rule: { kind: "gp_prescription", orderKind: "repeat" },
  },
  {
    id: "gp-online-consultation",
    category: "bookings",
    title: "Submit an online consultation request",
    description: "Use the online consultation form on Westford Surgery to request non-urgent advice or an appointment.",
    siteId: "gp",
    href: "/scenarios/gp-surgery/online-consultation/",
    rule: { kind: "gp_consultation" },
  },

  // ── 5. EMAILS AND COMMUNICATION (5 tasks) ──────────────────────────────────
  {
    id: "mail-reply-important",
    category: "email",
    title: "Reply to an important email",
    description: "Open Westford Mail, find the new message asking for confirmation and send a short reply.",
    siteId: "mail",
    href: "/scenarios/mail/",
    rule: { kind: "mail_reply", orgId: "council" },
    sessionMail: (holder, sessionId, at) =>
      serviceMail(holder, {
        from: "council",
        scenario: "council",
        subject: "Action needed: confirm your contact preference",
        body: `Dear ${holder.fullName},

We are updating our resident contact records for Westford and need a quick reply from you.

Please reply to this email to confirm whether you prefer to receive council updates by email or post.

Westford Council`,
        at,
        eventKey: `daily.${sessionId}.mail.reply-needed`,
        eventRef: sessionId,
      }),
  },
  {
    id: "mail-send-with-attachment",
    category: "email",
    title: "Send an email with a practice attachment",
    description: "Open Westford Mail, compose a new email to any Westford organisation and include a practice attachment.",
    siteId: "mail",
    href: "/scenarios/mail/",
    rule: { kind: "mail_send", requireAttachment: true },
  },
  {
    id: "energy-send-message",
    category: "email",
    title: "Send a billing question to Westford Energy",
    description: "Use the Contact Us page on Westford Energy to ask a question about your electricity account.",
    siteId: "energy",
    href: "/scenarios/energy/contact/",
    rule: { kind: "energy_message" },
  },
  {
    id: "mobile-send-message",
    category: "email",
    title: "Contact Westford Mobile support",
    description: "Open Contact on Westford Mobile and submit a support enquiry about your service or bill.",
    siteId: "mobile",
    href: "/scenarios/mobile/contact/",
    rule: { kind: "mobile_message" },
  },
  {
    id: "mail-check-swim-confirmation",
    category: "email",
    title: "Open your swimming booking confirmation email",
    description: "After booking your swimming lesson at Westford Leisure, open Westford Mail and read the confirmation email.",
    siteId: "mail",
    href: "/scenarios/mail/",
    dependsOnTaskId: "leisure-swim-beginner",
    rule: { kind: "mail_read", subjectIncludes: ["Booking confirmed"], scenario: "leisure" },
  },

  // ── 6. TRAVEL AND TRANSPORT (4 tasks) ──────────────────────────────────────
  {
    id: "travel-book-flight",
    category: "travel",
    title: "Book a UK flight on Westford Travel",
    description: "Choose a flight between two UK cities on Westford Travel and complete the booking with your Westford Bank card.",
    siteId: "travel",
    href: "/scenarios/travel/flights/",
    rule: { kind: "travel_booking", requireFlight: true },
  },
  {
    id: "travel-book-hotel",
    category: "travel",
    title: "Book a hotel stay for an upcoming trip",
    description: "Browse hotels on Westford Travel, select check-in and check-out dates and confirm your hotel booking.",
    siteId: "travel",
    href: "/scenarios/travel/hotels/",
    rule: { kind: "travel_booking", requireStay: true, stayKind: "hotel" },
  },
  {
    id: "travel-book-rental",
    category: "travel",
    title: "Reserve a holiday rental on Westford Travel",
    description: "Open Holiday rentals on Westford Travel, choose a place to stay and finish paying with your practice card.",
    siteId: "travel",
    href: "/scenarios/travel/rentals/",
    rule: { kind: "travel_booking", requireStay: true, stayKind: "rental" },
  },
  {
    id: "travel-edinburgh-trip",
    category: "travel",
    title: "Book a trip to Edinburgh",
    description: "Book either a flight to Edinburgh or a stay in Edinburgh on Westford Travel.",
    siteId: "travel",
    href: "/scenarios/travel/",
    rule: { kind: "travel_booking", city: "Edinburgh" },
  },

  // ── 7. DELIVERIES AND ONLINE ORDERS (5 tasks) ──────────────────────────────
  {
    id: "delivery-change-date",
    category: "deliveries",
    title: "Reschedule an incoming parcel delivery",
    description: "Track parcel WF48271936 on Westford Deliveries and change its delivery date to another available day.",
    siteId: "deliveries",
    href: "/scenarios/deliveries/",
    rule: { kind: "delivery_action", trackingCode: "WF48271936", actions: ["change_date"] },
  },
  {
    id: "delivery-missed-parcel",
    category: "deliveries",
    title: "Sort out a missed parcel delivery",
    description: "Track parcel WF55019283 on Westford Deliveries and nominate a safe place, neighbour or Westford Library Counter collection.",
    siteId: "deliveries",
    href: "/scenarios/deliveries/",
    rule: { kind: "delivery_action", trackingCode: "WF55019283", actions: ["safe_place", "collection_point", "neighbour", "change_date"] },
  },
  {
    id: "delivery-instructions",
    category: "deliveries",
    title: "Add delivery instructions for today's parcel",
    description: "Track parcel WF19384720 on Westford Deliveries and save delivery instructions or a safe place for the driver.",
    siteId: "deliveries",
    href: "/scenarios/deliveries/",
    rule: { kind: "delivery_action", trackingCode: "WF19384720", actions: ["instructions", "safe_place", "neighbour"] },
  },
  {
    id: "delivery-depot-parcel",
    category: "deliveries",
    title: "Redirect a parcel waiting at the depot",
    description: "Track parcel WF33018462 on Westford Deliveries and send it to Westford Library Counter or a neighbour.",
    siteId: "deliveries",
    href: "/scenarios/deliveries/",
    rule: { kind: "delivery_action", trackingCode: "WF33018462", actions: ["collection_point", "neighbour", "safe_place", "change_date"] },
  },
  {
    id: "delivery-support-enquiry",
    category: "deliveries",
    title: "Ask Westford Deliveries about a parcel",
    description: "Open Help on Westford Deliveries and send a short support message.",
    siteId: "deliveries",
    href: "/scenarios/deliveries/help/",
    rule: { kind: "delivery_action", actions: ["support"] },
  },

  // ── 8. DOCUMENTS AND EVERYDAY ADMINISTRATION (6 tasks) ─────────────────────
  {
    id: "council-parking-reminder",
    category: "admin",
    title: "Investigate a parking permit reminder",
    description: "Open Parking Permits on Westford Council to check your reminder notice, then either renew your permit or submit a query about it.",
    siteId: "council",
    href: "/scenarios/council/parking/",
    rule: { kind: "council_parking_resolved" },
    sessionMail: (holder, sessionId, at) =>
      serviceMail(holder, {
        from: "council",
        scenario: "council",
        subject: "Reminder: your resident parking permit is due for renewal",
        body: `Dear ${holder.fullName},

This is a reminder that your Zone B resident parking permit is due for renewal soon.

Please sign in to Parking Permits on Westford Council to check the expiry date, renew online, or send a query if your circumstances have changed.

Westford Council`,
        at,
        eventKey: `daily.${sessionId}.council.parking-reminder`,
        eventRef: sessionId,
      }),
  },
  {
    id: "council-parking-vouchers",
    category: "admin",
    title: "Order visitor parking vouchers",
    description: "Go to Parking Permits on Westford Council and order a pack of 10 visitor parking vouchers.",
    siteId: "council",
    href: "/scenarios/council/parking/",
    rule: { kind: "council_parking_vouchers" },
  },
  {
    id: "council-report-issue",
    category: "admin",
    title: "Report a local street issue to the council",
    description: "Open Report a Problem on Westford Council and report a pothole, broken streetlight or damaged bin.",
    siteId: "council",
    href: "/scenarios/council/report/",
    rule: { kind: "council_request", requestKind: "report" },
  },
  {
    id: "council-bins-enquiry",
    category: "admin",
    title: "Report a missed bin collection",
    description: "Open Bins & Recycling on Westford Council, check your next collection and submit a missed collection report.",
    siteId: "council",
    href: "/scenarios/council/bins/",
    rule: { kind: "council_request", requestKind: "bins" },
  },
  {
    id: "jobs-save-vacancy",
    category: "admin",
    title: "Shortlist an interesting job advert",
    description: "Search Westford Jobs, open a vacancy that looks genuine and save it to your Saved jobs list.",
    siteId: "jobs",
    href: "/scenarios/jobs/",
    rule: { kind: "job_saved" },
  },
  {
    id: "jobs-submit-application",
    category: "admin",
    title: "Complete a practice job application",
    description: "Find a role on Westford Jobs and submit a completed practice application form.",
    siteId: "jobs",
    href: "/scenarios/jobs/",
    rule: { kind: "job_applied" },
  },

  // ── 9. ONLINE SAFETY AND UNEXPECTED SITUATIONS (4 tasks) ───────────────────
  {
    id: "safety-bin-bank-phish",
    category: "safety",
    title: "Spot and bin a suspicious bank alert email",
    description: "Check your Spam folder in Westford Mail, identify the fake bank security alert asking for card details and move it to the Bin without replying.",
    siteId: "mail",
    href: "/scenarios/mail/",
    rule: { kind: "mail_spam_binned", eventKeyIncludes: "mail.spam.bank" },
  },
  {
    id: "safety-bin-parcel-scam",
    category: "safety",
    title: "Deal with a fake parcel release fee email",
    description: "Open Spam in Westford Mail, spot the fake £2.99 parcel release fee email and move it safely to the Bin.",
    siteId: "mail",
    href: "/scenarios/mail/",
    rule: { kind: "mail_spam_binned", eventKeyIncludes: "mail.spam.parcel" },
  },
  {
    id: "safety-bin-prize-scam",
    category: "safety",
    title: "Clear out a suspicious prize scam email",
    description: "Open Spam in Westford Mail, check the fake £5,000 prize email and move it to the Bin without clicking any links.",
    siteId: "mail",
    href: "/scenarios/mail/",
    rule: { kind: "mail_spam_binned", eventKeyIncludes: "mail.spam.prize" },
  },
  {
    id: "safety-bin-any-spam",
    category: "safety",
    title: "Review your Spam folder and clear a scam message",
    description: "Open Spam in Westford Mail, review the warning signs on a suspicious message and move it to the Bin.",
    siteId: "mail",
    href: "/scenarios/mail/",
    rule: { kind: "mail_spam_binned" },
  },
];

export function getDailyLifeTask(taskId: string): DailyLifeTaskTemplate | undefined {
  return DAILY_LIFE_TASKS.find((task) => task.id === taskId);
}

export function getDailyLifeSituation(id: string): DailyLifeSituation | undefined {
  return DAILY_LIFE_SITUATIONS.find((item) => item.id === id);
}
