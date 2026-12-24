import { handle, need, stateFor } from '@/lib/server';
export const POST = handle(async (b) => {
  const { w, viewer } = await need(b.slug, b.team === true);
  return stateFor(w, viewer);
});
