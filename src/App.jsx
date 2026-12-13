import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { usePlan } from './lib/store';
import { sb } from './lib/supabase';
import { loadRemote } from './lib/data';
import { WORLDS, setWorlds } from './lib/themes';
import { track, setTrackWorld, startTracking } from './lib/track';
import Home from './pages/Home';
import Plan from './pages/Plan';
import Loading from './pages/Loading';
import Summary from './pages/Summary';
import Invite from './pages/Invite';
import Admin from './pages/Admin';

let started = false;
export default function App() {
  const [P, update, reset] = usePlan();
  const [, bump] = useState(0);
  const loc = useLocation();
  useEffect(() => { if (!started) { started = true; startTracking(); } loadRemote(sb, setWorlds).then((ok) => ok && bump((x) => x + 1)); }, []);
  useEffect(() => { setTrackWorld(WORLDS[P.world]?.id); }, [P.world]);
  useEffect(() => { if (!loc.pathname.startsWith('/admin')) track('page_view'); }, [loc.pathname]);
  const ctx = { P, update, reset };
  return (
    <Routes>
      <Route path="/" element={<Home {...ctx} />} />
      <Route path="/plan/:step" element={<Plan {...ctx} />} />
      <Route path="/loading" element={<Loading {...ctx} />} />
      <Route path="/summary" element={<Summary {...ctx} />} />
      <Route path="/invite" element={<Invite />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
