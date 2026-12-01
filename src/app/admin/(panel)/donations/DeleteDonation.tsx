"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { buttonClass } from "../../_components/form";

export default function DeleteDonation({ action, receiptNo }: { action: () => Promise<void>; receiptNo: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      className={buttonClass.danger}
      onClick={() => {
        if (window.confirm(`Delete donation ${receiptNo}? This cannot be undone.`)) startTransition(action);
      }}
    >
      <Trash2 className="size-4" /> {pending ? "Deleting…" : "Delete donation"}
    </button>
  );
}
