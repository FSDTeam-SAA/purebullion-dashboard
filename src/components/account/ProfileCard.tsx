"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/pb/button";
import { Input } from "@/components/pb/input";
import { Select } from "@base-ui/react/select";
import { ChevronDown } from "lucide-react";
import { btn, btnLight } from "./btn";
import { PanelError, PanelLoading } from "@/components/pb/QueryState";
import { useCurrentUser, useUpdateProfile, useUploadAvatar } from "./hooks/useAccount";
import { toast } from "sonner";
import { ianaToTz, timezones, tzToIana } from "./data";

const tagTone = {
  green: "border-[#20a978] bg-[rgba(32,169,120,0.1)] text-[#20a978]",
  gold: "border-[#d7a43a] bg-[rgba(215,164,58,0.1)] text-[#d7a43a]",
};

const field =
  "h-12 rounded-lg border-[#a37b3c] bg-transparent px-3 text-[16px] text-pb-muted shadow-none focus-visible:ring-0";

type Values = { fullName: string; displayName: string; email: string; timezone: string };

export default function ProfileCard() {
  const { data: user, isLoading, isError, error, refetch } = useCurrentUser();
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const fileRef = useRef<HTMLInputElement>(null);

  const initial: Values = {
    fullName: user?.name ?? "",
    displayName: user?.username ?? "",
    email: user?.email ?? "",
    timezone: ianaToTz(user?.timezone),
  };
  const [values, setValues] = useState<Values>(initial);
  const [editing, setEditing] = useState(false);
  // Re-sync the form whenever the server copy of the profile changes.
  const [syncedUser, setSyncedUser] = useState(user);
  if (user !== syncedUser) {
    setSyncedUser(user);
    setValues(initial);
  }
  const set = (k: keyof Values) => (v: string) => setValues((s) => ({ ...s, [k]: v }));

  if (isLoading) {
    return (
      <section className="overflow-hidden rounded-lg border border-pb-gold-dark bg-[#171d1f]">
        <PanelLoading rows={5} />
      </section>
    );
  }
  if (isError || !user) {
    return (
      <section className="overflow-hidden rounded-lg border border-pb-gold-dark bg-[#171d1f]">
        <PanelError message={error?.message} onRetry={() => refetch()} />
      </section>
    );
  }

  const tags: { label: string; tone: "green" | "gold" }[] = [];
  if (user.subscriptionTier) tags.push({ label: user.subscriptionTier, tone: "green" });
  if (user.isFoundingMember) {
    tags.push({ label: `Founding member${user.customUserId ? ` ${user.customUserId}` : ""}`, tone: "gold" });
  }

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error("Please choose an image file");
    if (file.size > 10 * 1024 * 1024) return void toast.error("Image must be under 10MB");
    uploadAvatar.mutate({ file, hasExisting: !!user.profileImage });
  };

  return (
    <section className="overflow-hidden rounded-lg border border-pb-gold-dark bg-[#171d1f]">
      <div className="flex flex-wrap items-center gap-4 border-b-2 border-[#293033] p-4">
        <div className="relative size-20 shrink-0">
          <Image
            src={user.profileImage || "/images/settings/avatar.png"}
            alt={user.name}
            width={80}
            height={80}
            unoptimized={!!user.profileImage}
            className="size-20 rounded-full object-cover"
          />
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
          <button
            type="button"
            aria-label="Change photo"
            onClick={() => fileRef.current?.click()}
            className="absolute left-14 top-14 flex size-7 items-center justify-center rounded-full border border-[#cbd5e1] bg-white shadow-md"
          >
            <Image src="/icons/settings/camera.svg" alt="" width={12} height={12} />
          </button>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h2 className="text-[24px] font-semibold leading-[1.2] text-pb-text">{user.name}</h2>
          <p className="text-[12px] leading-[1.2] text-pb-muted">{user.email}</p>
          <div className="flex flex-wrap items-center gap-3">
            {tags.map((t) => (
              <span key={t.label} className={`rounded-[3px] border px-[9px] py-1 text-[12px] font-medium leading-[1.2] ${tagTone[t.tone]}`}>
                {t.label}
              </span>
            ))}
          </div>
        </div>
        <Button variant="light" className={btnLight} disabled={uploadAvatar.isPending} onClick={() => fileRef.current?.click()}>
          {uploadAvatar.isPending ? "Uploading..." : "Change Photo"}
        </Button>
        {!editing && (
          <Button variant="gold" className={btn} onClick={() => setEditing(true)}>
            Edit
          </Button>
        )}
      </div>

      <form
        className="flex flex-col gap-6 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!values.fullName.trim()) return void toast.error("Full name is required");
          if (!editing) return;
          updateProfile.mutate(
            {
              name: values.fullName.trim(),
              username: values.displayName.trim(),
              timezone: tzToIana[values.timezone] ?? "America/New_York",
            },
            { onSuccess: () => setEditing(false) },
          );
        }}
        onReset={(e) => {
          e.preventDefault();
          setValues(initial);
          setEditing(false);
        }}
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="full-name" className="text-[16px] leading-[1.2] text-pb-muted">Full Name</label>
            <Input id="full-name" value={values.fullName} readOnly={!editing} onChange={(e) => set("fullName")(e.target.value)} className={`${field} ${editing ? "" : "opacity-70"}`} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="display-name" className="text-[16px] leading-[1.2] text-pb-muted">Display Name in Community</label>
            <Input id="display-name" value={values.displayName} readOnly={!editing} onChange={(e) => set("displayName")(e.target.value)} className={`${field} ${editing ? "" : "opacity-70"}`} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-[16px] leading-[1.2] text-pb-muted">Email</label>
            <Input id="email" type="email" value={values.email} readOnly className={`${field} opacity-70`} />
            <p className="text-[16px] leading-[1.2] text-pb-muted">Contact support to change your email address.</p>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="timezone" className="text-[16px] leading-[1.2] text-pb-muted">Time zone</label>
            <Select.Root items={timezones} disabled={!editing} value={values.timezone} onValueChange={(v) => v && set("timezone")(v)}>
              <Select.Trigger id="timezone" className={`${field} flex w-full items-center justify-between border text-left data-[disabled]:opacity-70`}>
                <Select.Value />
                <ChevronDown className="size-4 opacity-60" />
              </Select.Trigger>
              <Select.Portal>
                <Select.Positioner sideOffset={4} alignItemWithTrigger={false} className="z-50">
                  <Select.Popup className="w-[var(--anchor-width)] rounded-md border border-[#293033] bg-[#121719] p-1 font-raleway text-[14px] text-[#e8e8e8] shadow-md">
                    {timezones.map((z) => (
                      <Select.Item key={z.value} value={z.value} className="cursor-pointer rounded px-2 py-1.5 outline-none data-[highlighted]:bg-white/10 data-[highlighted]:text-white">
                        <Select.ItemText>{z.label}</Select.ItemText>
                      </Select.Item>
                    ))}
                  </Select.Popup>
                </Select.Positioner>
              </Select.Portal>
            </Select.Root>
          </div>
        </div>
        {editing && (
          <div className="flex items-start gap-4">
            <Button type="submit" variant="gold" className={btn} disabled={updateProfile.isPending}>
              {updateProfile.isPending ? "Saving..." : "Save Changes"}
            </Button>
            <Button type="reset" variant="light" className={`${btn} border border-white bg-[#697370] text-[#0f172a] hover:bg-[#7a8481]`}>
              Discard
            </Button>
          </div>
        )}
      </form>
    </section>
  );
}
