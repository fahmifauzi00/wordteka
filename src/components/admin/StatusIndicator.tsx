'use client';

import { useSocket } from '@/components/providers/SocketProvider';

export function StatusIndicator() {
  const { comments } = useSocket();

  return (
    <div className="bg-neutral-800 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider mb-3">Live Comments</h3>
      <div className="h-48 overflow-y-auto space-y-1 text-sm">
        {comments.length === 0 ? (
          <div className="text-neutral-600 text-center py-4">No comments yet</div>
        ) : (
          comments.map((c, i) => (
            <div key={i} className="flex gap-2 py-0.5">
              <span className="text-green-400 font-medium shrink-0">{c.nickname}</span>
              <span className="text-neutral-300 break-all">{c.comment}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
