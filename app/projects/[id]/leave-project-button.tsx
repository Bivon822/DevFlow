"use client";

export function LeaveProjectButton() {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!confirm("Leave this project? You'll lose access to it.")) {
          e.preventDefault();
        }
      }}
      className="btn btn-danger px-4 py-2 text-sm"
    >
      Leave project
    </button>
  );
}