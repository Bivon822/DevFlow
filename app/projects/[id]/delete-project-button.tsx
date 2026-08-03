"use client";

export function DeleteProjectButton() {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (
          !confirm(
            "Delete this entire project? All tasks, comments, and members will be permanently removed. This can't be undone."
          )
        ) {
          e.preventDefault();
        }
      }}
      className="btn btn-danger px-4 py-2 text-sm"
    >
      Delete project
    </button>
  );
}