import { ServicePage, serviceMetadata } from "@/components/site/ServicePage";
import { Chase } from "@/scenes/Chase";

export const metadata = serviceMetadata("lead-follow-up-systems");

export default function FollowUpPage() {
  return (
    <ServicePage slug="lead-follow-up-systems" also={["ai-systems", "business-systems"]}>
      <Chase />
    </ServicePage>
  );
}
