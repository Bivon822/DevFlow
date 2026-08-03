"use client";

export function DeleteTaskButton() {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!confirm("Delete this task? This can't be undone.")) {
          e.preventDefault();
        }
      }}
      className="btn btn-danger text-sm"
    >
      Delete task
    </button>
  );
}