import { CommentItem } from "@/components/detail/CommentItem";
import type { TicketCommentDto } from "@/types/ticketTypes";

interface CommentListProps {
  comments: TicketCommentDto[];
}

export function CommentList({ comments }: CommentListProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="text-base font-semibold text-slate-900">
        Comments ({comments.length})
      </h2>

      {comments.length === 0 ? (
        <p className="mt-3 text-sm italic text-slate-500">
          No comments recorded for this ticket yet.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))}
        </ul>
      )}
    </section>
  );
}
