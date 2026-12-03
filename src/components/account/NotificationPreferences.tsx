"use client";

import { PanelError, PanelLoading } from "@/components/pb/QueryState";
import { useNotificationPreferences, useUpdateNotificationPreferences } from "./hooks/useAccount";
import { SettingsCard } from "./SettingsCard";
import { notifications } from "./data";

export default function NotificationPreferences() {
  const q = useNotificationPreferences();
  const update = useUpdateNotificationPreferences();
  const toggles = q.data?.toggles ?? {};

  return (
    <SettingsCard title="Notification preferences" subtitle="The same controls appear on the Alerts screen.">
      {q.isLoading ? (
        <PanelLoading rows={4} />
      ) : q.isError ? (
        <PanelError message={q.error?.message} onRetry={() => q.refetch()} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {notifications.map((n) => {
            const on = !!toggles[n.id];
            return (
              <div key={n.id} className="flex items-center justify-between rounded-lg bg-[#293033] p-4">
                <label htmlFor={n.id} className="text-[18px] font-semibold leading-[1.2] text-pb-text">
                  {n.label}
                </label>
                <button
                  id={n.id}
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onClick={() => update.mutate({ toggles: { [n.id]: !on } })}
                  className={`inline-flex h-8 w-14 shrink-0 items-center rounded-full border border-pb-gold-dark transition-colors ${
                    on ? "bg-[linear-gradient(90deg,#4a4f4a_0%,#8a7430_100%)]" : "bg-[#101415]"
                  }`}
                >
                  <span
                    className={`ml-[3px] block size-6 rounded-full bg-[linear-gradient(135deg,#A48226_0%,#E7C042_38%,#FFF5CA_55%,#D5AB29_75%,#A78424_100%)] transition-transform ${
                      on ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </SettingsCard>
  );
}
