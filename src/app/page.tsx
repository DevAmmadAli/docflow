import { Sidebar } from "@/components/sidebar";

export default function Home() {
  return (
    <div className="flex h-full">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <h2 className="text-xl font-medium mb-2">Welcome to DocFlow</h2>
          <p className="text-sm">
            Create a new document or select one from the sidebar.
          </p>
        </div>
      </main>
    </div>
  );
}
