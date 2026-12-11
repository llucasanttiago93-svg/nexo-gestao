import { Component, type ErrorInfo, type ReactNode } from "react";

import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { reportError } from "@/lib/error-reporting";
import { SystemError } from "@/utils/errors";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

const SCREEN_FAILED = "Algo deu errado ao abrir esta tela";

/**
 * Se uma tela quebrar, mostra um aviso simples no lugar dela (o resto do sistema continua
 * funcionando) e registra o erro para o responsável.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    const detail = `${error.name}: ${error.message}\n${error.stack ?? ""}\nComponente:${info.componentStack ?? ""}`;
    reportError(new SystemError(SCREEN_FAILED, detail), "Abrir a tela");
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <ErrorPanel
        title="Esta tela teve um problema"
        error={new SystemError(SCREEN_FAILED, "")}
        onRetry={() => this.setState({ error: null })}
        showHomeLink
      />
    );
  }
}
