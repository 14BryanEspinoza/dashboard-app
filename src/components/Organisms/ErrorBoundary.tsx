import { Component, type ErrorInfo, type ReactNode } from "react";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";
import { Button } from "@components/Atoms";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error", error, info.componentStack);
  }

  render() {
    const { error } = this.state;

    if (!error) return this.props.children;

    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg p-6 text-text">
        <section className="w-full max-w-md rounded-2xl border border-glass-border bg-glass p-8 text-center shadow-md backdrop-blur-md">
          <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-danger/10 text-danger">
            <FiAlertTriangle aria-hidden="true" className="h-7 w-7" />
          </span>

          <h1 className="text-2xl font-bold text-text">Algo salió mal</h1>

          <p className="mt-3 text-sm text-text-muted">
            La aplicación encontró un error inesperado. Recargá la página para volver a intentarlo;
            tus datos guardados no se pierden.
          </p>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button onClick={() => window.location.reload()}>
              <FiRefreshCw aria-hidden="true" className="h-4 w-4" />
              Recargar la app
            </Button>

            <Button
              variant="secondary"
              onClick={() => {
                window.location.href = "/";
              }}
            >
              Volver al panel
            </Button>
          </div>

          <details className="mt-6 text-left text-xs text-text-muted">
            <summary className="cursor-pointer">Detalle técnico</summary>
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap">{error.message}</pre>
          </details>
        </section>
      </div>
    );
  }
}
