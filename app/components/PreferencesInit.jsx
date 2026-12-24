'use client';

import { useEffect } from 'react';
import { loadUiPreferences, applyUiPreferences } from '../lib/ui-preferences';

export default function PreferencesInit() {
  useEffect(() => {
    const prefs = loadUiPreferences();
    applyUiPreferences(prefs);
  }, []);

  return null;
}
