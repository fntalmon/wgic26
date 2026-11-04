import { redirect } from "next/navigation";

// Preserve old public URLs after retiring pre-congress travel planning.
export default function ArchivedTravelPage() {
  redirect("/about/locations");
}
