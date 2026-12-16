import {
  buildUseCaseMetadata,
  UseCasePage,
} from "@/components/catalog/use-case-page";

export const metadata = buildUseCaseMetadata("restaurant-menu");

export default function RestaurantMenuQrPage() {
  return <UseCasePage useCaseId="restaurant-menu" />;
}
