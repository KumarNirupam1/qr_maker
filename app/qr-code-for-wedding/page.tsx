import {
  buildUseCaseMetadata,
  UseCasePage,
} from "@/components/catalog/use-case-page";

export const metadata = buildUseCaseMetadata("wedding");

export default function WeddingQrPage() {
  return <UseCasePage useCaseId="wedding" />;
}
