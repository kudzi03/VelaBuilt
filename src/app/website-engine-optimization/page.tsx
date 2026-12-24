import { ServicePage, serviceMetadata } from "@/components/site/ServicePage";
import { Found } from "@/scenes/Found";

export const metadata = serviceMetadata("website-engine-optimization");

export default function GettingFoundPage() {
  return (
    <ServicePage slug="website-engine-optimization" also={["website-conversion-systems"]}>
      <Found />
    </ServicePage>
  );
}
