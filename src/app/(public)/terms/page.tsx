import { PoliciesView } from "@/components/public/policies-tabs";

export const metadata = { title: "terms" };

export default function Page() {
  return <PoliciesView active="terms" />;
}
