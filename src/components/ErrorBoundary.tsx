import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    let message = "An unexpected error occurred while loading your workspace.";
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed && typeof parsed.error === "string") {
        if (parsed.error.toLowerCase().includes("quota")) {
          message = "Daily database quota exceeded. Quota resets at midnight Pacific time.";
        } else if (parsed.error.toLowerCase().includes("permission")) {
          message = "You do not have permission to complete that action. Please sign in again.";
        }
      }
    } catch {
      if (error.message) {
        message = error.message;
      }
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Application error boundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex min-h-screen items-center justify-center bg-[#07061a] px-5 text-slate-200"
        >
          <div className="glass max-w-md rounded-2xl p-8 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-rose-500/15 text-rose-400">
              <AlertTriangle size={24} aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-xl font-bold text-white">Something went wrong</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: "" });
                window.location.reload();
              }}
              className="btn-primary mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07061a]"
            >
              <RotateCcw size={16} aria-hidden="true" />
              Reload application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
