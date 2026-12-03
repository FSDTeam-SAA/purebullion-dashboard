"use client";

import ProfileCard from "./ProfileCard";
import SecurityCard from "./SecurityCard";
import NotificationPreferences from "./NotificationPreferences";
import PrivacyCard from "./PrivacyCard";

/** Same four-card layout as the website member Settings page. */
export default function AccountPageClient() {
  return (
    <div className="pb-theme flex w-full flex-col gap-6">
      <ProfileCard />
      <SecurityCard />
      <NotificationPreferences />
      <PrivacyCard />
    </div>
  );
}
