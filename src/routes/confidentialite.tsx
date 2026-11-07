import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/common/LegalPage";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/confidentialite")({
  head: () => ({
    meta: pageMeta("Politique de confidentialité — Queen Store", "Comment Queen Store protège vos données personnelles."),
  }),
  component: () => <LegalPage doc="privacy" />,
});
