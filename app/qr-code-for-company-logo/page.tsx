import {
  buildUseCaseMetadata,
  UseCasePage,
} from "@/components/catalog/use-case-page";

export const metadata = buildUseCaseMetadata("company-logo");

export default function CompanyLogoQrPage() {
  return <UseCasePage useCaseId="company-logo" />;
}
