"use client";

import * as Dialog from "@radix-ui/react-alert-dialog";
import { Trash2 } from "lucide-react";
import { create } from "zustand";

type ConfirmOptions = {
  title: string;
  description: string;
  confirmLabel?: string;
};

type Request = ConfirmOptions & { resolve: (ok: boolean) => void };

const useConfirmStore = create<{ request: Request | null; open: boolean }>(() => ({ request: null, open: false }));

/** Styled replacement for window.confirm. Resolves true only when the user presses the confirm button. */
export function confirmDialog(options: ConfirmOptions) {
  useConfirmStore.getState().request?.resolve(false);
  return new Promise<boolean>((resolve) => {
    useConfirmStore.setState({ request: { ...options, resolve }, open: true });
  });
}

const answer = (ok: boolean) => {
  useConfirmStore.getState().request?.resolve(ok);
  // The request is kept so the text stays visible while the dialog closes.
  useConfirmStore.setState({ open: false });
};

/** Mounted once in MainProviders. */
export function ConfirmDialogHost() {
  const { request, open } = useConfirmStore();

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && answer(false)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[8px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[60] w-[calc(100%-2rem)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[#293033] bg-[#121719] p-6 text-center font-raleway shadow-2xl focus:outline-none">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-[#d94f59]/40 bg-[#d94f59]/15 text-[#d94f59]">
            <Trash2 className="size-6" />
          </span>
          <Dialog.Title className="mt-4 text-[22px] font-bold leading-[1.2] text-white">{request?.title}</Dialog.Title>
          <Dialog.Description className="mt-2 text-[14px] leading-[1.5] text-[#9aa5a8]">
            {request?.description}
          </Dialog.Description>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Dialog.Cancel className="h-12 cursor-pointer rounded-lg border border-[#3a4346] text-[15px] font-medium text-white hover:bg-white/5">
              Cancel
            </Dialog.Cancel>
            <button
              type="button"
              onClick={() => answer(true)}
              className="h-12 cursor-pointer rounded-lg bg-[#d94f59] text-[15px] font-semibold text-white hover:bg-[#c4434d]"
            >
              {request?.confirmLabel ?? "Delete"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
