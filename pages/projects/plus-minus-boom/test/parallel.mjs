// Run one job per level on its own core. The script calls itself as a worker for each level.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
export async function perLevel(url, count, args, job) {
  if (!isMainThread) { parentPort.postMessage(job(workerData.i, workerData.args)); return null; }
  const out = Array(count); let next = 0;
  await Promise.all([0, 1].map(async () => { while (next < count) { const i = next++; out[i] = await new Promise((ok, no) => new Worker(new URL(url), { workerData: { i, args } }).once('message', ok).once('error', no)); } }));
  return out;
}
