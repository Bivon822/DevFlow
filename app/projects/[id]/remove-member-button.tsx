"use client";

export function RemoveMemberButton() {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!confirm("Remove this member from the project?")) {
          e.preventDefault();
        }
      }}
      className="ml-2 rounded-full border border-[#fecaca] bg-[#fff5f5] px-3 py-1.5 text-xs font-semibold text-[#b91c1c] transition-colors hover:bg-[#fee2e2]"
    >
      Remove
    </button>
  );
}