"use client";

import { useActionState } from "react";
import { inviteMember } from "./actions";

export function InviteForm({ projectId }: { projectId: string }) {
  const [state, formAction, isPending] = useActionState(inviteMember, undefined);

  return (
    <form action={formAction} className="mt-2 flex flex-wrap items-center gap-2">
      <input type="hidden" name="projectId" value={projectId} />
      <input
        name="email"
        type="email"
        placeholder="teammate@example.com"
        required
        className="input max-w-[280px]"
      />
      <button type="submit" disabled={isPending} className="btn px-4 py-2">
        {isPending ? "Inviting..." : "Invite"}
      </button>
      {state?.error && <p className="w-full text-sm text-red-600">{state.error}</p>}
    </form>
  );
}