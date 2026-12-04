import type { DemoKind } from "@/content/portfolio";
import { AlertsDemo } from "./alerts-demo";
import { RiskDemo } from "./risk-demo";
import { ExchangeDemo } from "./exchange-demo";

export const DEMOS: Record<DemoKind, { component: () => JSX.Element; caption: string }> = {
  alerts: { component: AlertsDemo, caption: "astrosentinel / live-dashboard · simulated feed" },
  risk: { component: RiskDemo, caption: "risk-engine / monte-carlo · runs in your browser" },
  exchange: { component: ExchangeDemo, caption: "loreshire / listings + chat · sample data" },
};
