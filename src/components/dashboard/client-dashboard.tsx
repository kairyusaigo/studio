
"use client";

import { useState, useEffect } from 'react';
import Dashboard from './dashboard';

export default function ClientDashboard() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null; // Or a loading spinner
  }

  return (
      <Dashboard />
  );
}
