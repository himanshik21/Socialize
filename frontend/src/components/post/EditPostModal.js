"use client";
import { useState } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { useConfig } from "@/services/config";
import { useEditPost } from "@/services/posts";

export default function EditPostModal({ post, open, onClose }) {
  const { limits } = useConfig();
  const [content, setContent] = useState(post.content);
  const edit = useEditPost({ onDone: onClose });
  const unchanged = content.trim() === post.content;

  return (
    <Modal open={open} onClose={onClose} title="Edit post">
      <Textarea rows={5} value={content} maxLength={limits?.post} onChange={(e) => setContent(e.target.value)} aria-label="Post text" />
      <div className="mt-1 text-right text-xs text-muted">{limits && `${content.length}/${limits.post}`}</div>
      <div className="mt-3 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button loading={edit.isPending} disabled={unchanged || (!content.trim() && !post.image)}
          onClick={() => edit.mutate({ id: post._id, content: content.trim(), feeling: post.feeling })}>Save</Button>
      </div>
    </Modal>
  );
}
