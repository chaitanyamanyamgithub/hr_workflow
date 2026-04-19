import type { AutomationAction } from '../types/workflow';
import { AUTOMATION_ACTIONS } from '../mocks/data';

export async function fetchAutomations(): Promise<AutomationAction[]> {
  try {
    const res = await fetch('/automations');
    if (!res.ok) throw new Error('Failed to fetch automations');
    return await res.json();
  } catch (error) {
    // Bulletproof Fallback: if MSW service worker fails or is blocked, serve data directly
    console.warn('MSW interception failed, falling back to static automations data:', error);
    return AUTOMATION_ACTIONS;
  }
}
