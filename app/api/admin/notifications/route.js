import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { getNotifications } from '@/lib/notifications';

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  return NextResponse.json(await getNotifications());
}
