import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';

import { Home } from './home/home';

const SolitaireKlondike = lazy(() => import('./solitaire-klondike/solitaire-klondike'));
const SignIn = lazy(() => import('./auth/sign-in'));
const SignUp = lazy(() => import('./auth/sign-up'));

export function App() {
  return (
    <Suspense>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/solitaire-klondike" element={<SolitaireKlondike />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
