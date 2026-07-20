import { useAppStore } from "./store/appStore";
import "./App.css";

function App() {
  const booted = useAppStore((state) => state.booted);
  const setBooted = useAppStore((state) => state.setBooted);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-950 text-white gap-6">
      <h1 className="text-5xl font-bold">NebulaOS</h1>

      <p>{booted ? "Kernel Booted" : "Kernel Not Booted"}</p>

      <button
        onClick={() => setBooted(!booted)}
        className="rounded bg-blue-600 px-4 py-2"
      >
        Toggle
      </button>
    </main>
  );
}

export default App;