import type { Comment } from "../../backend";
import { Card, CardContent } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";

interface CommentListProps {
  comments: Comment[];
  postId: bigint | null;
}

export default function CommentList({ comments }: CommentListProps) {
  const sortedComments = [...comments].sort(
    (a, b) => Number(b.timestamp) - Number(a.timestamp)
  );

  return (
    <div className="space-y-3">
      {sortedComments.map((comment) => {
        const timestamp = new Date(Number(comment.timestamp) / 1000000);
        const timeAgo = formatDistanceToNow(timestamp, { addSuffix: true });

        return (
          <Card
            key={comment.id.toString()}
            className="border border-border/50 shadow-sm hover:border-border transition-colors"
          >
            <CardContent className="pt-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <span className="font-semibold text-sm">{comment.user}</span>
                  <span className="text-xs text-muted-foreground ml-2">
                    {timeAgo}
                  </span>
                </div>
              </div>
              <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
