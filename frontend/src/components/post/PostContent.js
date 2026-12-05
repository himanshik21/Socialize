import Link from "next/link";
import { tokenize } from "@/lib/format";

/** Post text with clickable #hashtags. */
export default function PostContent({ content, className = "" }) {
  if (!content) return null;
  return (
    <p className={`whitespace-pre-wrap break-words ${className}`}>
      {tokenize(content).map((part, i) =>
        part.startsWith("#") ? (
          <Link key={i} href={`/explore?tag=${encodeURIComponent(part.slice(1))}`} className="font-semibold text-brand hover:underline">{part}</Link>
        ) : <span key={i}>{part}</span>
      )}
    </p>
  );
}
