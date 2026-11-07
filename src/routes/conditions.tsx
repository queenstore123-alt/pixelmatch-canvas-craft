import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/common/LegalPage";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/conditions")({
  head: () => ({
    meta: pageMeta("Conditions générales — Queen Store", "Conditions générales d'utilisation et de vente de Queen Store."),
  }),
  component: () => <LegalPage doc="terms" />,
});
