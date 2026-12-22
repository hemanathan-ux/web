import { PoliciesView } from "@/components/public/policies-tabs";

export const metadata = { title: "refunds" };

export default function Page() {
  return <PoliciesView active="refunds" />;
}
