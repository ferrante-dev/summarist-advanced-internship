import { addDoc, collection, onSnapshot } from "firebase/firestore";

import { db, MONTHLY_PRICE_ID, YEARLY_PRICE_ID } from "./firebase";

export async function startCheckout(uid: string, yearly: boolean) {
  const price = yearly ? YEARLY_PRICE_ID : MONTHLY_PRICE_ID;

  if (!db || !price) {
    throw new Error("Stripe checkout has not been configured.");
  }

  const origin = window.location.origin;

  const documentRef = await addDoc(
    collection(db, "customers", uid, "checkout_sessions"),
    {
      price,
      mode: "subscription",

      success_url: `${origin}/settings?checkout=success`,

      cancel_url: `${origin}/choose-plan?checkout=cancelled`,

      ...(yearly ? { trial_period_days: 7 } : {}),
    },
  );

  return new Promise<string>((resolve, reject) => {
    let unsubscribe = () => {};

    const timeout = window.setTimeout(() => {
      finish(new Error("Checkout session timed out."));
    }, 45000);

    function finish(error?: Error, url?: string) {
      clearTimeout(timeout);
      unsubscribe();

      if (error) {
        reject(error);
      } else if (url) {
        resolve(url);
      }
    }

    unsubscribe = onSnapshot(
      documentRef,
      (snapshot) => {
        const session = snapshot.data();

        if (session?.error) {
          finish(
            new Error(session.error.message || "Unable to create checkout."),
          );
        } else if (typeof session?.url === "string") {
          const url = new URL(session.url);

          if (
            url.protocol === "https:" &&
            url.hostname === "checkout.stripe.com"
          ) {
            finish(undefined, url.href);
          } else {
            finish(new Error("Invalid checkout URL."));
          }
        }
      },
      () => {
        finish(new Error("Unable to retrieve checkout."));
      },
    );
  });
}
