import { PoliciesView } from "@/components/public/policies-tabs";

export const metadata = { title: "shipping" };

export default function Page() {
  return <PoliciesView active="shipping" />;
}
