import { ProfileCard } from "./components/ProfileCard";
import { RouteView } from "./components/RouteView";
import { UpdateForm } from "./components/UpdateForm";
import { usePlan } from "./hooks/usePlan";

export default function App() {
  const controller = usePlan();

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-extrabold md:text-4xl">Life changed? Reroute your plan.</h1>
        <p className="mt-1 text-lg text-muted">
          Tell us what's different and see which steps change, and why.
        </p>
      </header>
      <main className="grid items-start gap-6 lg:grid-cols-[22rem_1fr]">
        <div className="space-y-4">
          <ProfileCard situation={controller.situation} />
          <UpdateForm {...controller} />
        </div>
        <RouteView {...controller} />
      </main>
    </div>
  );
}
