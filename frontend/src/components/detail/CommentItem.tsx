import type { TicketCommentDto } from "@/types/ticketTypes";
import { formatLocalDateTime } from "@/utils/date";

interface CommentItemProps {
  comment: TicketCommentDto;
}

export function CommentItem({ comment }: CommentItemProps) {
  return (
    <li className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span className="font-semibold text-slate-800">
          {comment.author.name}
        </span>
        <time dateTime={comment.createdAt}>
          {formatLocalDateTime(comment.createdAt)}
        </time>
      </div>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
        {comment.body}
      </p>
    </li>
  );
}
