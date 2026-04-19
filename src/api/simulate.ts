import type { SimulateRequest, SimulateResponse } from '../types/workflow';

export async function postSimulate(payload: SimulateRequest): Promise<SimulateResponse> {
  const res = await fetch('/simulate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Simulation failed' }));
    throw new Error(err.message || 'Simulation failed');
  }
  return res.json();
}
