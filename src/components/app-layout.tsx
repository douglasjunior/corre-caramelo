import { Outlet } from 'react-router';

export function AppLayout() {
  return (
    <main className="fixed inset-0 overflow-hidden bg-ink">
      <Outlet />
    </main>
  );
}
