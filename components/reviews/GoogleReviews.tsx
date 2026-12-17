import { getGoogleRatings } from "@/lib/reviews";
import ReviewsShowcase from "./ReviewsShowcase";

/** Server wrapper: loads live Google ratings (cached for a day). */
export default async function GoogleReviews({
  className,
}: {
  className?: string;
}) {
  const ratings = await getGoogleRatings();
  return (
    <ReviewsShowcase
      className={className}
      branches={ratings.map(({ branch, data }) => ({
        id: branch.id,
        city: branch.city,
        mapUrl: branch.mapUrl,
        data,
      }))}
    />
  );
}
