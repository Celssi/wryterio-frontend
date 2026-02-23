import { cancelUserSubscription } from '@/lib/firebase-admin';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const success = await cancelUserSubscription(userId);

    if (success) {
      return NextResponse.json({ success: true, message: 'Subscription cancelled successfully' });
    } else {
      return NextResponse.json(
        { success: false, message: 'Failed to cancel subscription' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error in cancel-subscription API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
