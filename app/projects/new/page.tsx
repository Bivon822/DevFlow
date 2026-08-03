import { createProject } from "@/app/projects/actions";

export default function NewProjectPage() {
  return (
    <main className="page-shell">
      <div className="panel-card mx-auto max-w-xl">
        <h1 className="text-2xl font-semibold text-aphrc-green-dark">New Project</h1>
        <p className="mt-1 text-sm text-muted">Create a fresh project space for your team.</p>

        <form action={createProject} className="mt-6 space-y-4">
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-aphrc-green-dark">
              Project name
            </label>
            <input id="name" name="name" required className="input" />
          </div>
          <div>
            <label htmlFor="description" className="mb-1 block text-sm font-medium text-aphrc-green-dark">
              Description (optional)
            </label>
            <textarea id="description" name="description" rows={3} className="input" />
          </div>
          <button type="submit" className="btn mt-2">
            Create Project
          </button>
        </form>
      </div>
    </main>
  );
}