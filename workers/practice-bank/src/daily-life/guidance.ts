/**
 * Step-by-step help for each Daily Life task. It works the same way as the three
 * guidance levels from the old learning session:
 *
 *   1 = full steps, one at a time (the first time a learner meets a task)
 *   2 = short steps (after one completed attempt)
 *   3 = the goal only (after two or more completed attempts)
 *
 * The level is fixed when a session starts, so help never changes mid-session.
 * Steps only describe what to do. They never reveal anything the learner must read off a page.
 */

export type GuidanceLevel = 1 | 2 | 3;

export type GuidanceSteps = Record<GuidanceLevel, string[]>;

export function guidanceLevelFor(completedBefore: number): GuidanceLevel {
  if (completedBefore >= 2) return 3;
  if (completedBefore >= 1) return 2;
  return 1;
}

export const GUIDANCE_LEVEL_LABELS: Record<GuidanceLevel, string> = {
  1: "Full steps",
  2: "Short steps",
  3: "Goal only",
};

const SHOP_CHECKOUT = [
  "Open your basket and press Checkout.",
  "Fill in your delivery address. Pay with your Westford Bank card. The card details are on My card in Westford Bank.",
  "Press the button to pay, then note the order number on the confirmation page.",
];

export const DAILY_LIFE_GUIDANCE: Record<string, GuidanceSteps> = {
  // ── 1. SHOPPING ───────────────────────────────────────────────────────────
  "shop-breakfast-essentials": {
    1: ["Open Westford Foods.", "Search for Free Range Eggs, Butter and Orange Juice. Add one of each to your basket.", ...SHOP_CHECKOUT],
    2: ["On Westford Foods, add Free Range Eggs, Butter and Orange Juice to your basket, then check out."],
    3: ["Buy eggs, butter and orange juice from Westford Foods and pay for them."],
  },
  "shop-pasta-dinner": {
    1: ["Open Westford Foods.", "Search for Spaghetti, Cheddar Cheese and Carrots. Add each one to your basket.", ...SHOP_CHECKOUT],
    2: ["On Westford Foods, add Spaghetti, Cheddar Cheese and Carrots to your basket, then check out."],
    3: ["Buy the ingredients for an easy dinner from Westford Foods and pay for them."],
  },
  "shop-fruit-bowl": {
    1: ["Open Westford Foods.", "Search for Bananas, Red Apples and Red Potatoes. Add each one to your basket.", ...SHOP_CHECKOUT],
    2: ["On Westford Foods, add Bananas, Red Apples and Red Potatoes to your basket, then check out."],
    3: ["Restock fruit and staples from Westford Foods and pay for them."],
  },
  "shop-cleaning-cupboard": {
    1: ["Open Westford Foods.", "Search for Laundry Detergent, Washing Up Liquid and Cleaning Sponges. Add each one to your basket.", ...SHOP_CHECKOUT],
    2: ["On Westford Foods, add the three cleaning products to your basket, then check out."],
    3: ["Buy the cleaning products listed in the task from Westford Foods and pay for them."],
  },
  "shop-bathroom-basics": {
    1: ["Open Westford Foods.", "Search for Shampoo, Toothpaste and Hand Soap. Add each one to your basket.", ...SHOP_CHECKOUT],
    2: ["On Westford Foods, add Shampoo, Toothpaste and Hand Soap to your basket, then check out."],
    3: ["Order the bathroom essentials from Westford Foods and pay for them."],
  },
  "shop-kitchen-kettle": {
    1: ["Open Westford Foods.", "Search for Electric Kettle and Instant Coffee. Add each one to your basket.", ...SHOP_CHECKOUT],
    2: ["On Westford Foods, add the Electric Kettle and Instant Coffee to your basket, then check out."],
    3: ["Order a new kettle and some coffee from Westford Foods and pay for them."],
  },
  "shop-home-comfort": {
    1: ["Open Westford Foods.", "Search for Desk Lamp and Striped Cushion. Add each one to your basket.", ...SHOP_CHECKOUT],
    2: ["On Westford Foods, add the Desk Lamp and Striped Cushion to your basket, then check out."],
    3: ["Buy a desk lamp and a cushion from Westford Foods and pay for them."],
  },
  "shop-rainy-day": {
    1: ["Open Westford Foods.", "Search for Yellow Rain Cape and Slippers. Add each one to your basket.", ...SHOP_CHECKOUT],
    2: ["On Westford Foods, add the Yellow Rain Cape and Slippers to your basket, then check out."],
    3: ["Buy a rain cape and slippers from Westford Foods and pay for them."],
  },
  "shop-free-delivery": {
    1: [
      "Open Westford Foods.",
      "Add items to your basket until the total is at least £35.00 and you have at least three different items. The basket shows the total.",
      "Open your basket and check the total and the delivery message.",
      ...SHOP_CHECKOUT,
    ],
    2: ["On Westford Foods, build a basket of at least £35.00 with three different items, then check out."],
    3: ["Place a Westford Foods order large enough for free delivery."],
  },

  // ── 2. BANKING ────────────────────────────────────────────────────────────
  "bank-check-broadband": {
    1: [
      "Open Westford Bank.",
      "Press Transactions.",
      "Find a payment to Westford Broadband in the list.",
      "Press that payment so the details open.",
      "Read the amount, the date and the category.",
    ],
    2: ["Open Transactions in Westford Bank and open a Westford Broadband payment."],
    3: ["Look at a Westford Broadband payment in Westford Bank."],
  },
  "bank-check-transactions": {
    1: [
      "Open Westford Bank.",
      "Press Transactions.",
      "Press any payment row so its details open.",
      "Look at the date, the category and the balance after the payment.",
    ],
    2: ["Open any transaction in Transactions and read its details."],
    3: ["Look closely at one of your recent Westford Bank transactions."],
  },
  "bank-download-statement": {
    1: [
      "Open Westford Bank.",
      "Press Statements.",
      "Choose a monthly statement and press View.",
      "Press Download as PDF.",
    ],
    2: ["Open Statements in Westford Bank and download one monthly statement as a PDF."],
    3: ["Save a copy of one of your Westford Bank statements."],
  },
  "bank-send-transfer": {
    1: [
      "Open Westford Bank.",
      "Press Pay someone.",
      "Fill in the payee details. Use any practice name and account details you like.",
      "Enter an amount of at least £10.00, check the summary, then send the transfer.",
    ],
    2: ["Use Pay someone in Westford Bank to send a transfer of at least £10.00."],
    3: ["Send a practice bank transfer of £10.00 or more."],
  },
  "bank-verify-shop-payment": {
    1: [
      "Make sure your Westford Foods order has been paid.",
      "Open Westford Bank and press Transactions.",
      "Find the Westford Foods payment and press it so the details open.",
      "Check that the amount matches what you paid at checkout.",
    ],
    2: ["Open the Westford Foods payment in Transactions and check the amount."],
    3: ["Check your Westford Foods payment in your bank."],
  },

  // ── 3. BILLS AND UTILITIES ────────────────────────────────────────────────
  "energy-check-latest-bill": {
    1: [
      "Open Westford Energy.",
      "Press Bills.",
      "Open your latest electricity bill.",
      "Read the amount and the date it must be paid by.",
      "Press Download bill copy to save a copy.",
    ],
    2: ["Open your latest electricity bill on Westford Energy and save a copy of it."],
    3: ["Check your latest electricity bill on Westford Energy."],
  },
  "energy-pay-bill": {
    1: [
      "Open Westford Energy.",
      "Press Payments.",
      "Press Pay this bill.",
      "Choose your Westford Bank card as the payment method and enter the card details from My card in Westford Bank.",
      "Press Pay and note the reference shown.",
    ],
    2: ["Pay your electricity bill from Payments on Westford Energy using your Westford Bank card."],
    3: ["Pay your electricity bill online."],
  },
  "energy-meter-reading": {
    1: [
      "Open Westford Energy.",
      "Press Usage.",
      "Press Send a meter reading.",
      "Type a new electricity reading that is higher than the last one shown, then send it.",
    ],
    2: ["Send a new electricity meter reading from Westford Energy."],
    3: ["Submit an up-to-date meter reading to Westford Energy."],
  },
  "energy-direct-debit": {
    1: [
      "Open Westford Energy.",
      "Press Payments.",
      "Press Set up a Direct Debit.",
      "Read the Direct Debit information and tick the box confirming you are allowed to set it up.",
      "Press Set up Direct Debit.",
    ],
    2: ["Set up a Direct Debit from the Payments page on Westford Energy."],
    3: ["Set up a monthly Direct Debit for your electricity bill."],
  },
  "council-pay-tax": {
    1: [
      "Open Westford Council.",
      "Press Council Tax.",
      "Read the instalment that is due.",
      "Choose to pay with your Westford Bank account and confirm the payment.",
      "Note the reference shown on the confirmation.",
    ],
    2: ["Pay the current Council Tax instalment on Westford Council from your Westford Bank account."],
    3: ["Pay your Council Tax instalment."],
  },
  "mobile-pay-bill": {
    1: [
      "Open Westford Mobile.",
      "Press Payments.",
      "Find the bill that is marked To pay.",
      "Press Pay, choose Westford Bank and confirm the payment.",
      "Note the reference shown.",
    ],
    2: ["Pay your current Westford Mobile bill from Payments using Westford Bank."],
    3: ["Pay your mobile phone bill."],
  },
  "mobile-change-plan": {
    1: [
      "Open Westford Mobile.",
      "Press My Plan.",
      "Compare Essential, Everyday and Unlimited. Notice how much data each plan includes.",
      "Choose a different plan and confirm the change.",
    ],
    2: ["Switch to a different mobile plan on Westford Mobile."],
    3: ["Change your mobile phone plan."],
  },

  // ── 4. BOOKINGS AND APPOINTMENTS ──────────────────────────────────────────
  "leisure-swim-beginner": {
    1: [
      "Open Westford Leisure.",
      "Find an Adult Beginner Swimming Lesson or an Adult Improver Swimming Lesson under Swimming.",
      "Choose a day and a time from the lists.",
      "Press Book & pay and read the confirmation message. Note the reference.",
    ],
    2: ["Book a swimming lesson on Westford Leisure. Choose a day and time that suits you."],
    3: ["Book a swimming lesson."],
  },
  "leisure-lane-swim": {
    1: [
      "Open Westford Leisure.",
      "Find the Lane Swimming Session.",
      "Choose a day and a time from the lists.",
      "Press Book & pay.",
    ],
    2: ["Reserve a lane swimming session on Westford Leisure."],
    3: ["Book a lane swimming session."],
  },
  "leisure-aqua-aerobics": {
    1: [
      "Open Westford Leisure.",
      "Under Swimming, find Aqua Aerobics.",
      "Choose a day and a time from the lists.",
      "Press Book & pay.",
    ],
    2: ["Book Aqua Aerobics on Westford Leisure."],
    3: ["Book an Aqua Aerobics class."],
  },
  "leisure-gym-induction": {
    1: [
      "Open Westford Leisure.",
      "Press Fitness & classes.",
      "Find Gym Induction.",
      "Choose a day and a time, then press Book & pay.",
    ],
    2: ["Book a Gym Induction on Westford Leisure under Fitness & classes."],
    3: ["Book a gym induction."],
  },
  "leisure-fitness-class": {
    1: [
      "Open Westford Leisure.",
      "Press Fitness & classes.",
      "Choose Morning Yoga Class, Gentle Pilates or Indoor Cycling Class.",
      "Choose a day and a time, then press Book & pay.",
    ],
    2: ["Book a yoga, Pilates or cycling class on Westford Leisure."],
    3: ["Book a fitness class."],
  },
  "leisure-court-hire": {
    1: [
      "Open Westford Leisure.",
      "Press Courts & sports.",
      "Choose Badminton Court Hire, Table Tennis Table or Squash Court Hire.",
      "Choose a day and a time, then press Book & pay.",
    ],
    2: ["Reserve a court or table on Westford Leisure under Courts & sports."],
    3: ["Book a badminton court, a squash court or a table tennis table."],
  },
  "gp-repeat-prescription": {
    1: [
      "Open Westford Surgery.",
      "Press Prescriptions.",
      "Sign in to online prescriptions with your Computer Steps username.",
      "Choose the medicines you want to order again.",
      "Send the order and note the reference number on the Order sent page.",
    ],
    2: ["Order a repeat prescription from Westford Surgery using online prescriptions."],
    3: ["Order your repeat medicines from Westford Surgery."],
  },
  "gp-online-consultation": {
    1: [
      "Open Westford Surgery.",
      "Press Online consultation.",
      "Fill in the form and describe the problem in your own words.",
      "Press Send and note the reference shown.",
    ],
    2: ["Send an online consultation request to Westford Surgery."],
    3: ["Ask Westford Surgery for non-urgent advice online."],
  },

  // ── 5. EMAILS AND MESSAGES ────────────────────────────────────────────────
  "mail-reply-important": {
    1: [
      "Open Westford Mail and press Inbox.",
      "Open the message from Westford Council that asks you to confirm your contact preference.",
      "Press Reply.",
      "Write a short answer, such as which way you would prefer to be contacted, then send it.",
    ],
    2: ["Open the Westford Council message in your Inbox and reply to it."],
    3: ["Reply to an important email."],
  },
  "mail-send-with-attachment": {
    1: [
      "Open Westford Mail.",
      "Press New email.",
      "Choose a Westford organisation to send it to, and write a subject and a short message.",
      "Press Attach file and choose a practice file.",
      "Press Send.",
    ],
    2: ["Write a new email in Westford Mail to a Westford organisation and attach a practice file."],
    3: ["Send an email with an attachment."],
  },
  "energy-send-message": {
    1: [
      "Open Westford Energy.",
      "Press Contact.",
      "Choose a topic and write a short question about your electricity account.",
      "Press Send.",
    ],
    2: ["Send a billing question to Westford Energy using Contact."],
    3: ["Ask Westford Energy a question about your bill."],
  },
  "mobile-send-message": {
    1: [
      "Open Westford Mobile.",
      "Press Contact.",
      "Choose a topic and write a short message about your service or bill.",
      "Press Send.",
    ],
    2: ["Send a support message to Westford Mobile using Contact."],
    3: ["Contact Westford Mobile support."],
  },
  "mail-check-swim-confirmation": {
    1: [
      "Open Westford Mail and press Inbox.",
      "Find the email with the subject Booking confirmed.",
      "Open it and read the activity, the day and time, and the booking reference.",
    ],
    2: ["Open the Booking confirmed email in Westford Mail."],
    3: ["Read your swimming booking confirmation."],
  },

  // ── 6. TRAVEL ─────────────────────────────────────────────────────────────
  "travel-book-flight": {
    1: [
      "Open Westford Travel and press Flights.",
      "Choose a flight between two UK cities and press the option to book it.",
      "Continue to checkout and pay with your Westford Bank card. The card details are on My card in Westford Bank.",
      "Note the booking reference shown, or find it under My trips.",
    ],
    2: ["Book a UK flight on Westford Travel and pay with your Westford Bank card."],
    3: ["Book a UK flight."],
  },
  "travel-book-hotel": {
    1: [
      "Open Westford Travel and press Hotels.",
      "Choose your check-in and check-out dates.",
      "Choose a hotel and press the option to book it.",
      "Finish paying and note the booking reference under My trips.",
    ],
    2: ["Book a hotel stay on Westford Travel for your chosen dates."],
    3: ["Book a hotel stay."],
  },
  "travel-book-rental": {
    1: [
      "Open Westford Travel and press Holiday rentals.",
      "Choose your dates and a place to stay.",
      "Press the option to book it and finish paying with your practice card.",
      "Note the booking reference under My trips.",
    ],
    2: ["Reserve a holiday rental on Westford Travel and finish paying."],
    3: ["Book a holiday rental."],
  },
  "travel-edinburgh-trip": {
    1: [
      "Open Westford Travel.",
      "Search for a flight to Edinburgh or a stay in Edinburgh.",
      "Choose one of the options and press the option to book it.",
      "Finish paying and note the booking reference under My trips.",
    ],
    2: ["Book a flight or a stay in Edinburgh on Westford Travel."],
    3: ["Book a trip to Edinburgh."],
  },

  // ── 7. DELIVERIES ─────────────────────────────────────────────────────────
  "delivery-change-date": {
    1: [
      "Open Westford Deliveries.",
      "Type the tracking code WF48271936 into Tracking code, then press Track.",
      "Under Choose an option, choose the option to change the delivery date.",
      "Open the calendar, choose another available day, then press Save.",
    ],
    2: ["Track parcel WF48271936 on Westford Deliveries and change its delivery date."],
    3: ["Change the delivery date for parcel WF48271936."],
  },
  "delivery-missed-parcel": {
    1: [
      "Open Westford Deliveries.",
      "Type the tracking code WF55019283 into Tracking code, then press Track.",
      "Under Choose an option, pick a way to get the parcel, such as a safe place, a neighbour or Westford Library Counter.",
      "Fill in any details asked for, then press Save and note the reference.",
    ],
    2: ["Track parcel WF55019283 and choose a safe place, neighbour or collection point."],
    3: ["Sort out the missed parcel WF55019283."],
  },
  "delivery-instructions": {
    1: [
      "Open Westford Deliveries.",
      "Type the tracking code WF19384720 into Tracking code, then press Track.",
      "Under Choose an option, choose delivery instructions or a safe place.",
      "Write the instructions for the driver, then press Save.",
    ],
    2: ["Track parcel WF19384720 and save delivery instructions for the driver."],
    3: ["Add delivery instructions for parcel WF19384720."],
  },
  "delivery-depot-parcel": {
    1: [
      "Open Westford Deliveries.",
      "Type the tracking code WF33018462 into Tracking code, then press Track.",
      "Under Choose an option, choose Westford Library Counter or a neighbour.",
      "Press Save and note the reference.",
    ],
    2: ["Track parcel WF33018462 and send it to the Westford Library Counter or a neighbour."],
    3: ["Redirect parcel WF33018462 from the depot."],
  },
  "delivery-support-enquiry": {
    1: [
      "Open Westford Deliveries and press Help.",
      "Scroll to Contact us.",
      "Type a short message about a parcel.",
      "Press Send and note the reference.",
    ],
    2: ["Send a support message from Westford Deliveries Help."],
    3: ["Ask Westford Deliveries a question about a parcel."],
  },

  // ── 8. DOCUMENTS AND ADMIN ────────────────────────────────────────────────
  "council-parking-reminder": {
    1: [
      "Open Westford Mail and read the parking permit reminder from Westford Council.",
      "Open Westford Council and press Parking Permits.",
      "Check the expiry date on your resident permit.",
      "Either press Renew permit to renew it, or send a question with the parking query form.",
    ],
    2: ["Check your parking permit reminder on Parking Permits, then renew it or send a query."],
    3: ["Deal with a parking permit reminder."],
  },
  "council-parking-vouchers": {
    1: [
      "Open Westford Council and press Parking Permits.",
      "In Visitor parking vouchers, press Order 10 visitor vouchers.",
      "Check the confirmation message and the number of vouchers you now have.",
    ],
    2: ["Order a pack of visitor vouchers from Parking Permits on Westford Council."],
    3: ["Order visitor parking vouchers."],
  },
  "council-report-issue": {
    1: [
      "Open Westford Council and press Report a Problem.",
      "Choose the type of problem, such as a pothole, a broken streetlight or a damaged bin.",
      "Describe the problem and where it is.",
      "Press Send and note the reference.",
    ],
    2: ["Report a local street problem to Westford Council using Report a Problem."],
    3: ["Report a street issue to the council."],
  },
  "council-bins-enquiry": {
    1: [
      "Open Westford Council and press Bins & Recycling.",
      "Read your next collection date.",
      "Choose to report a missed collection, describe it, then send the report.",
    ],
    2: ["Report a missed bin collection on Bins & Recycling."],
    3: ["Report a missed bin collection."],
  },
  "jobs-save-vacancy": {
    1: [
      "Open Westford Jobs and press Find jobs.",
      "Search for a job and open an advert that looks genuine.",
      "Press Save job.",
      "Press Saved jobs to check it is there.",
    ],
    2: ["Save a job advert on Westford Jobs, then check Saved jobs."],
    3: ["Save a job advert you are interested in."],
  },
  "jobs-submit-application": {
    1: [
      "Open Westford Jobs and press Find jobs.",
      "Open a job advert and press Apply.",
      "Fill in each part of the practice application form.",
      "Submit the application and note the reference under Applications.",
    ],
    2: ["Complete and submit a practice application on Westford Jobs."],
    3: ["Apply for a job on Westford Jobs."],
  },

  // ── 9. ONLINE SAFETY ──────────────────────────────────────────────────────
  "safety-bin-bank-phish": {
    1: [
      "Open Westford Mail and press Spam.",
      "Open the email that claims to be a bank security alert and asks for card details.",
      "Look for warning signs, such as an unexpected request for card details or urgent wording.",
      "Press Bin to move it. Do not reply or click any links.",
    ],
    2: ["In Spam, find the fake bank alert and move it to Bin without replying."],
    3: ["Clear the fake bank alert from your Spam."],
  },
  "safety-bin-parcel-scam": {
    1: [
      "Open Westford Mail and press Spam.",
      "Open the email asking you to pay a small parcel release fee.",
      "Look for warning signs, such as a fee for a parcel you are not expecting.",
      "Press Bin to move it. Do not pay or click any links.",
    ],
    2: ["In Spam, find the fake parcel fee email and move it to Bin."],
    3: ["Deal with the fake parcel fee email."],
  },
  "safety-bin-prize-scam": {
    1: [
      "Open Westford Mail and press Spam.",
      "Open the email telling you that you have won a large prize.",
      "Look for warning signs, such as a prize you never entered for.",
      "Press Bin to move it. Do not click any links.",
    ],
    2: ["In Spam, find the prize email and move it to Bin without clicking any links."],
    3: ["Clear the prize scam email from your Spam."],
  },
  "safety-bin-any-spam": {
    1: [
      "Open Westford Mail and press Spam.",
      "Open a suspicious message.",
      "Look for warning signs, such as an unknown sender, urgent wording, spelling mistakes or a request for details.",
      "Press Bin to move it.",
    ],
    2: ["In Spam, find a suspicious message and move it to Bin."],
    3: ["Clear a scam message from your Spam."],
  },
};

/** Steps for one task at one guidance level. Falls back to the goal for an unknown task. */
export function stepsFor(taskId: string, level: GuidanceLevel, fallbackGoal: string): string[] {
  return DAILY_LIFE_GUIDANCE[taskId]?.[level] ?? [fallbackGoal];
}
