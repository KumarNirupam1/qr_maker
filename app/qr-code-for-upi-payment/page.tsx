import {
  buildUseCaseMetadata,
  UseCasePage,
} from "@/components/catalog/use-case-page";

export const metadata = buildUseCaseMetadata("upi-payment");

export default function UpiPaymentQrPage() {
  return <UseCasePage useCaseId="upi-payment" />;
}
