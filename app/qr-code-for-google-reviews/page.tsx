import {
  buildUseCaseMetadata,
  UseCasePage,
} from "@/components/catalog/use-case-page";

export const metadata = buildUseCaseMetadata("google-reviews");

export default function GoogleReviewsQrPage() {
  return <UseCasePage useCaseId="google-reviews" />;
}
