import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/common/LegalPage";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/livraison")({
  head: () => ({
    meta: pageMeta("Politique de livraison — Queen Store", "Zones, délais et frais de livraison Queen Store en Tunisie."),
  }),
  component: () => <LegalPage doc="delivery" />,
});
