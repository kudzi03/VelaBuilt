import { ServicePage, serviceMetadata } from "@/components/site/ServicePage";
import { Sorted } from "@/scenes/Sorted";

export const metadata = serviceMetadata("business-systems");

export default function KeepingTrackPage() {
  return (
    <ServicePage slug="business-systems" also={["lead-follow-up-systems"]}>
      <Sorted />
    </ServicePage>
  );
}
