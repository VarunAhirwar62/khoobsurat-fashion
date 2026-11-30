// SHOP KE ASLI NIYAM. Yahan sirf wahi bharo jo owner ne confirm kiya ho.
// null = abhi confirm nahi hua. Us jagah policy page par peela "to be confirmed" dikhega.
// Is file ko bharne se pehle owner se jawab lo (neeche questions ki list di hai).

export const POLICY = {
  lastUpdated: "1 December 2026",  // jaise "1 December 2026". Policy final hone par aaj ki date likho.
  contactEmail: null, // shop ka email (optional). Invent mat karna.
  jurisdiction: "Bhopal, Madhya Pradesh", // vivad ki sthiti mein kis shehar ki court. Owner/lawyer se confirm karo.

  // Shikayat sunne wala vyakti (aam taur par owner khud)
  grievance: {
    name: "Khoobsurat Fashion", // jaise "Owner ka naam"
    phone: 8085559720, // jaise "8085559720" (agar wahi number hai to wahi likho)
    email: null,
    hours: "Mon to Sat, 10 AM to 6 PM", // optional, jaise "Mon to Sat, 10 AM to 6 PM"
  },

  shipping: {
    areas: "Bhopal and nearby areas", // jaise "all over India" ya "Bhopal and nearby areas"
    dispatchDays: "1 to 2", // jaise "1 to 2" (order confirm hone ke baad kitne din mein bhejte hain)
    deliveryDays: "4 to 7", // jaise "4 to 7" (dispatch ke baad kitne din mein pahunchta hai)
    courier: "Delhivery / India Post", // optional, jaise "Delhivery / India Post" ya "local delivery by our team"
  },

  returns: {
    accepted: true, // true = return/exchange hota hai, false = nahi hota (sirf kharab/galat item)
    windowDays: 7, // delivery ke kitne din tak request (jaise 7)
    conditionText: "unused, unwashed and with original tags", // jaise "unused, unwashed and with original tags"
    nonReturnable: null, // optional: ["Stitched or customised items", ...] ya null
    remedy: "exchange_only", // "exchange_only" ya "exchange_or_refund"
    exchangeCharge: 0, // 0 = koi charge nahi, ya rupees (jaise 100)
    returnShippingPaidBy: null, // "customer", "shop" ya "shop_if_our_error"
    refundDays: null, // approved refund kitne din mein (sirf tab jab remedy refund wala ho)
    damagedClaimDays: 2, // kharab/galat item ki shikayat delivery ke kitne din tak (jaise 2)
    unboxingVideo: null, // true = parcel kholte waqt video zaruri, false = zaruri nahi
  },

  cancellation: {
    beforeDispatch: false, // true = dispatch se pehle cancel ho sakta hai, false = nahi
  },
};

const get = (path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), POLICY);

// Kya koi zaruri jawab abhi baaki hai? (Policy pages par "draft" chetavni isi se aati hai)
export function hasPending() {
  const r = POLICY.returns;
  const required = [
    "lastUpdated",
    "grievance.name",
    "grievance.phone",
    "grievance.email",
    "shipping.areas",
    "shipping.dispatchDays",
    "shipping.deliveryDays",
    "returns.accepted",
    "returns.damagedClaimDays",
    "returns.unboxingVideo",
    "cancellation.beforeDispatch",
  ];
  if (r.accepted) {
    required.push("returns.windowDays", "returns.conditionText", "returns.remedy", "returns.exchangeCharge", "returns.returnShippingPaidBy");
  }
  if (r.remedy === "exchange_or_refund") required.push("returns.refundDays");
  return required.some((p) => get(p) === null);
}