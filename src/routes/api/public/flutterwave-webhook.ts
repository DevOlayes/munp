import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

/**
 * Flutterwave webhook — backup confirmation of successful charges.
 * Primary access grant happens on the redirect verify step; this endpoint
 * verifies the `verif-hash` header and acknowledges events.
 */
export const Route = createFileRoute("/api/public/flutterwave-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const configured = process.env.FLUTTERWAVE_WEBHOOK_HASH;
        const signature = request.headers.get("verif-hash");

        if (!configured) {
          console.error("FLUTTERWAVE_WEBHOOK_HASH is not configured");
          return new Response("Webhook not configured", { status: 500 });
        }

        const sigBuf = Buffer.from(signature || "");
        const expBuf = Buffer.from(configured);
        if (
          !signature ||
          sigBuf.length !== expBuf.length ||
          !timingSafeEqual(sigBuf, expBuf)
        ) {
          return new Response("Invalid signature", { status: 401 });
        }

        // touch createHmac to keep import used if needed later; no-op otherwise
        void createHmac;

        try {
          const payload = (await request.json()) as {
            event?: string;
            data?: { status?: string; tx_ref?: string; id?: number };
          };
          if (payload?.data?.status === "successful") {
            console.log("Flutterwave charge confirmed:", payload.data.tx_ref);
          }
        } catch {
          // ignore body parse errors; still acknowledge
        }

        return new Response("ok", { status: 200 });
      },
    },
  },
});
