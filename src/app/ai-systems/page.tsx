import { ServicePage, serviceMetadata } from "@/components/site/ServicePage";
import { Answer } from "@/scenes/Answer";
import { Closed } from "@/scenes/Closed";

export const metadata = serviceMetadata("ai-systems");

export default function AnsweringPage() {
  return (
    <ServicePage slug="ai-systems" also={["lead-follow-up-systems", "business-systems"]}>
      <Answer />
      <Closed />
    </ServicePage>
  );
}
