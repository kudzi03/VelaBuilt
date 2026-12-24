import { ServicePage, serviceMetadata } from "@/components/site/ServicePage";
import { Visit } from "@/scenes/Visit";

export const metadata = serviceMetadata("website-conversion-systems");

export default function WebsitesPage() {
  return (
    <ServicePage slug="website-conversion-systems" also={["website-engine-optimization", "ai-systems"]}>
      <Visit />
    </ServicePage>
  );
}
