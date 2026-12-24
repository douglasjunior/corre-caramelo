import { Route, Routes } from 'react-router';

import { AppLayout } from '@/components/app-layout';
import { GamePage } from '@/pages/game-page';

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="*" element={<GamePage />} />
      </Route>
    </Routes>
  );
}
