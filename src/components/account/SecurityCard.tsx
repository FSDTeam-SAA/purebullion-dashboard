"use client";

import { useState } from "react";
import { Button } from "@/components/pb/button";
import { SettingRow, SettingsCard } from "./SettingsCard";
import { btnLight } from "./btn";
import ChangePasswordModal from "./ChangePasswordModal";

export default function SecurityCard() {
  const [open, setOpen] = useState(false);
  return (
    <SettingsCard title="Security">
      <SettingRow
        title="Password"
        description="Change the password you use to sign in."
        action={
          <Button variant="light" className={btnLight} onClick={() => setOpen(true)}>
            Change password
          </Button>
        }
      />
      {/* The backend has no session list or sign-out-others endpoint yet. */}
      <SettingRow
        title="Active sessions"
        description="Session management is not available yet."
        action={
          <Button variant="outline-gold" className="h-auto rounded-lg px-8 py-4 text-base font-medium" disabled>
            <span className="gold-gradient-text">Sign out others</span>
          </Button>
        }
      />
      <ChangePasswordModal open={open} onOpenChange={setOpen} />
    </SettingsCard>
  );
}
