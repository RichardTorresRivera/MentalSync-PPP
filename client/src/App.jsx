import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import Rutas from "./routes/index.routes";

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Rutas />
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
