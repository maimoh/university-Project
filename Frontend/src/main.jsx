import { Component, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";

function StartupMessage({ title, message, details, variant = "info" }) {
  const isError = variant === "error";

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "24px",
        background: "#f6f8fc",
        color: "#172033",
        fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
      }}
    >
      <section
        style={{
          width: "min(100%, 760px)",
          padding: "28px",
          border: `1px solid ${isError ? "#f2b8b5" : "#d8e0ec"}`,
          borderRadius: "16px",
          background: "#fff",
          boxShadow: "0 12px 36px rgba(20, 35, 60, .08)",
        }}
      >
        <p style={{ margin: "0 0 8px", color: isError ? "#b42318" : "#52647d", fontWeight: 700 }}>
          UNITRADE
        </p>
        <h1 style={{ margin: "0 0 12px", fontSize: "24px" }}>{title}</h1>
        <p style={{ margin: 0, lineHeight: 1.7 }}>{message}</p>
        {details && (
          <pre
            style={{
              marginTop: "18px",
              padding: "14px",
              overflowX: "auto",
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
              borderRadius: "8px",
              background: "#f4f6fa",
              color: "#273449",
              fontSize: "12px",
            }}
          >
            {details}
          </pre>
        )}
        {isError && (
          <p style={{ margin: "16px 0 0", color: "#52647d", fontSize: "13px" }}>
            This diagnostic message is shown instead of a blank page. Copy the error details when reporting the issue.
          </p>
        )}
      </section>
    </main>
  );
}

class AppErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[UniTrade] React render failed:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <StartupMessage
          variant="error"
          title="The page could not be rendered"
          message={this.state.error.message || "An unknown React rendering error occurred."}
          details={this.state.error.stack || "No stack trace was provided."}
        />
      );
    }

    return this.props.children;
  }
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  document.body.innerHTML = "<main style='padding:24px;font-family:system-ui;color:#b42318'>UniTrade startup error: the #root element is missing from index.html.</main>";
  throw new Error("UniTrade startup failed: #root element was not found.");
}

const root = createRoot(rootElement);
root.render(
  <StartupMessage
    title="Starting UniTrade…"
    message="The application entry point loaded. React is loading the routes and account context."
  />
);

async function startApplication() {
  try {
    // Load the application after the root has rendered a visible startup state.
    // Any failed import is caught and shown on screen instead of leaving #root empty.
    const [routerModule, appModule, authModule] = await Promise.all([
      import("react-router"),
      import("./App.jsx"),
      import("./context/AuthContext.jsx"),
    ]);

    if (!routerModule.BrowserRouter || !appModule.default || !authModule.AuthProvider) {
      throw new Error("A required application export is missing. Check the React Router, App, and AuthProvider imports.");
    }

    const { BrowserRouter } = routerModule;
    const App = appModule.default;
    const { AuthProvider } = authModule;

    root.render(
      <StrictMode>
        <AppErrorBoundary>
          <BrowserRouter>
            <AuthProvider>
              <App />
            </AuthProvider>
          </BrowserRouter>
        </AppErrorBoundary>
      </StrictMode>
    );
  } catch (error) {
    console.error("[UniTrade] Application startup failed:", error);
    root.render(
      <StartupMessage
        variant="error"
        title="UniTrade could not start"
        message={error?.message || "An unknown startup error occurred."}
        details={error?.stack || "No stack trace was provided."}
      />
    );
  }
}

startApplication();
