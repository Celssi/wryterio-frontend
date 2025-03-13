'use client';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { WithChildren } from '@/models';

export default function EditorLayout({ children }: WithChildren) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
