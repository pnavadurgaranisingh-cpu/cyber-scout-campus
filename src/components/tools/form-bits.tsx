import { AlertCircle, Loader2, Upload } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export function FieldError({ id, message }: { id?: string; message: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm text-destructive">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

/** Loading state shown in the results column while an analysis runs. */
export function AnalyzingCard({ title, steps }: { title: string; steps: string[] }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex animate-pop flex-col items-center gap-4 rounded-2xl border border-primary/30 bg-card p-10 text-center"
    >
      <span className="relative grid size-16 place-items-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" aria-hidden />
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
      </span>
      <h3 className="text-lg font-semibold">{title}</h3>
      <ul className="space-y-1 text-sm text-muted-foreground">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>
    </div>
  );
}

/** Placeholder for the results column before anything has been analysed. */
export function EmptyResult({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground [&_svg]:size-7">{icon}</span>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{text}</p>
    </div>
  );
}

/** Click-or-drop file picker. */
export function FileDropzone({
  accept,
  label,
  hint,
  fileName,
  onFile,
  disabled,
}: {
  accept: string;
  label: string;
  hint: string;
  fileName: string | null;
  onFile: (file: File) => void;
  disabled?: boolean;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  return (
    <label
      htmlFor={inputId}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const file = event.dataTransfer.files[0];
        if (file && !disabled) onFile(file);
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors",
        dragging ? "border-primary bg-primary/10" : "border-input bg-muted/40 hover:border-primary/60 hover:bg-primary/5",
        disabled && "pointer-events-none opacity-60",
      )}
    >
      <Upload className="size-7 text-primary" aria-hidden />
      <span className="text-sm font-semibold">{label}</span>
      <span className="text-xs text-muted-foreground">{hint}</span>
      {fileName ? (
        <span className="mt-1 max-w-full truncate rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-primary">
          {fileName}
        </span>
      ) : null}
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
          event.target.value = "";
        }}
      />
    </label>
  );
}
