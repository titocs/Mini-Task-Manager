import { FormEvent, useState } from "react";

type TaskFormProps = {
  isSubmitting: boolean;
  onSubmit: (values: { title: string; description: string }) => Promise<void>;
};

export function TaskForm({ isSubmitting, onSubmit }: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await onSubmit({ title, description });
      setTitle("");
      setDescription("");
    } catch {
    }
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <p className="eyebrow">Create Task</p>
      </div>

      <form className="task-form" onSubmit={handleSubmit}>
        <label>
          <span>Title</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Prepare release notes"
            required
          />
        </label>

        <label>
          <span>Description</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add any useful context for the task"
            rows={4}
          />
        </label>

        <button className="create-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Create task"}
        </button>
      </form>
    </section>
  );
}
