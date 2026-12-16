import {
  buildUseCaseMetadata,
  UseCasePage,
} from "@/components/catalog/use-case-page";

export const metadata = buildUseCaseMetadata("wifi");

export default function WifiQrPage() {
  return <UseCasePage useCaseId="wifi" />;
}
