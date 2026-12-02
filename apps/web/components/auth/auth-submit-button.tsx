import { LoaderCircle } from "lucide-react";

interface SubmitButtonProps {
  loading: boolean;
  label: string;
  loadingLabel: string;
}

export function AuthSubmitButton({
  loading,
  label,
  loadingLabel,
}: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="
        flex h-11 w-full items-center
        justify-center gap-2 rounded-lg
        bg-zinc-900 text-sm font-medium
        text-white transition-colors
        hover:bg-zinc-800
        disabled:cursor-not-allowed
        disabled:opacity-60
      "
    >
      {loading && (
        <LoaderCircle className="size-4 animate-spin" />
      )}

      {loading ? loadingLabel : label}
    </button>
  );
}