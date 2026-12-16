import {
  buildUseCaseMetadata,
  UseCasePage,
} from "@/components/catalog/use-case-page";

export const metadata = buildUseCaseMetadata("link-in-bio");

export default function LinkInBioQrPage() {
  return <UseCasePage useCaseId="link-in-bio" />;
}
