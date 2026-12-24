import { dailyClean, fail, Stop } from '@/lib/server';
import { same } from '@/lib/sign';
export const maxDuration = 60;
export async function GET(req: Request) {
  try {
    const s = process.env.CRON_SECRET;
    if (!s || !same(req.headers.get('authorization') ?? '', `Bearer ${s}`)) throw new Stop('sign_in', 401);
    return Response.json(await dailyClean());
  } catch (e) { return fail(e); }
}
