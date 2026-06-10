import { getApiUserId } from '@/lib/apiTokenAuth';
import { adminDb } from '@/lib/firebase-admin';
import { PlotTimelinePoint } from '@/models/content';
import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

const VALID_ACTS = [0, 1, 2, 3, 4] as const;

function parsePlotPoint(raw: unknown): PlotTimelinePoint | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const name = typeof obj.name === 'string' ? obj.name.trim() : '';
  if (!name) return null;

  const percentageStart =
    typeof obj.percentageStart === 'number' ? obj.percentageStart : Number(obj.percentageStart);
  const percentageEnd =
    typeof obj.percentageEnd === 'number' ? obj.percentageEnd : Number(obj.percentageEnd);

  let act: number | string;
  if (typeof obj.act === 'string' && obj.act.trim().length > 0) {
    act = obj.act.trim();
  } else {
    const actNum = typeof obj.act === 'number' ? obj.act : Number(obj.act);
    act = VALID_ACTS.includes(actNum as (typeof VALID_ACTS)[number])
      ? (actNum as (typeof VALID_ACTS)[number])
      : 0;
  }

  return {
    id: typeof obj.id === 'string' ? obj.id : uuidv4(),
    name,
    description: typeof obj.description === 'string' ? obj.description : '',
    percentageStart: isNaN(percentageStart) ? 0 : Math.max(0, Math.min(100, percentageStart)),
    percentageEnd: isNaN(percentageEnd) ? 0 : Math.max(0, Math.min(100, percentageEnd)),
    act,
    notes: typeof obj.notes === 'string' ? obj.notes : undefined,
  };
}

/**
 * GET /api/books/[id]/plot-timeline
 * Get the plot timeline (Save the Cat structure).
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await getApiUserId(request);
    const { id } = await params;

    const bookRef = adminDb.collection('users').doc(userId).collection('books').doc(id);
    const bookDoc = await bookRef.get();

    if (!bookDoc.exists) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    const data = bookDoc.data();
    const plotTimeline: PlotTimelinePoint[] = data?.plotTimeline ?? [];

    return NextResponse.json(plotTimeline);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error fetching plot timeline:', error);
    return NextResponse.json({ error: 'Failed to fetch plot timeline' }, { status: 500 });
  }
}

/**
 * PUT /api/books/[id]/plot-timeline
 * Replace the plot timeline. Body: { plotTimeline: PlotTimelinePoint[] }
 * Each point: { id?, name, description?, percentageStart, percentageEnd, act, notes? }
 * act: 1 (Act 1), 2 (Act 2A), 3 (Act 2B), 4 (Act 3)
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await getApiUserId(request);
    const { id } = await params;

    let rawPoints: unknown[] = [];
    try {
      const body = await request.json();
      if (Array.isArray(body?.plotTimeline)) {
        rawPoints = body.plotTimeline;
      } else if (typeof body?.plotTimelineJson === 'string') {
        try {
          const parsed = JSON.parse(body.plotTimelineJson);
          rawPoints = Array.isArray(parsed) ? parsed : [];
        } catch {
          return NextResponse.json(
            { error: 'plotTimelineJson must be valid JSON array' },
            { status: 400 }
          );
        }
      }
    } catch (parseError: unknown) {
      const detail = parseError instanceof Error ? parseError.message : undefined;
      return NextResponse.json({ error: 'Invalid JSON body', detail }, { status: 400 });
    }

    const plotTimeline: PlotTimelinePoint[] = [];
    for (const raw of rawPoints) {
      const point = parsePlotPoint(raw);
      if (point) plotTimeline.push(point);
    }

    const bookRef = adminDb.collection('users').doc(userId).collection('books').doc(id);
    const bookDoc = await bookRef.get();

    if (!bookDoc.exists) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    await bookRef.update({ plotTimeline });

    return NextResponse.json({ ok: true, count: plotTimeline.length });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error updating plot timeline:', error);
    return NextResponse.json({ error: 'Failed to update plot timeline' }, { status: 500 });
  }
}
