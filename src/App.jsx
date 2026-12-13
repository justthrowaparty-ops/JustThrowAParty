import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { usePlan } from './lib/store';
import Home from './pages/Home';
import Plan from './pages/Plan';
import Loading from './pages/Loading';
import Summary from './pages/Summary';
import Invite from './pages/Invite';

export default function App() {
  const [P, update, reset] = usePlan();
  const ctx = { P, update, reset };
  return (
    <Routes>
      <Route path="/" element={<Home {...ctx} />} />
      <Route path="/plan/:step" element={<Plan {...ctx} />} />
      <Route path="/loading" element={<Loading {...ctx} />} />
      <Route path="/summary" element={<Summary {...ctx} />} />
      <Route path="/invite" element={<Invite />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
