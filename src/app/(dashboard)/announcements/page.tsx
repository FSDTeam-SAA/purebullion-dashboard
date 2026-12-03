import { AnnouncementsView } from "@/components/announcements/AnnouncementsView";

export const metadata = { title: "Announcements · Pure Bullion" };

export default function Page() {
  return (
    <div className="pb-theme">
      <AnnouncementsView />
    </div>
  );
}
