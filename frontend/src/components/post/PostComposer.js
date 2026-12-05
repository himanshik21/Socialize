"use client";
import { useEffect, useRef, useState } from "react";
import { BarChart3, ImagePlus, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import Modal from "@/components/ui/Modal";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useAuth } from "@/hooks/useAuth";
import { useConfig, useImageCheck } from "@/services/config";
import { useCreatePost } from "@/services/posts";

export default function PostComposer({ open, onClose, mode }) {
  const { user } = useAuth();
  const confirm = useConfirm();
  const { limits } = useConfig();
  const checkImage = useImageCheck();
  const fileRef = useRef(null);
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [poll, setPoll] = useState(null); // null | string[]
  const [duration, setDuration] = useState(null);
  const durations = limits?.pollDurations || [];
  const pollHours = duration ?? (durations.find((d) => d.hours === 24) || durations[0])?.hours;

  const reset = () => { setContent(""); setImage(null); setPoll(null); setDuration(null); };
  const create = useCreatePost({ onDone: () => { reset(); onClose(); } });

  // Opened from the "Poll" shortcut → start with a poll.
  useEffect(() => { if (open && mode === "poll") setPoll((p) => p || ["", ""]); }, [open, mode]);

  const dirty = !!(content.trim() || image || (poll && poll.some((o) => o.trim())));
  const close = async () => {
    if (create.isPending) return;
    if (dirty && !(await confirm({ title: "Discard this post?", text: "What you've written will be lost.", confirmLabel: "Discard", danger: true }))) return;
    reset();
    onClose();
  };

  useEffect(() => {
    if (!image) return setPreview(null);
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const pickImage = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const problem = checkImage(file);
    if (problem) return toast.error(problem);
    setImage(file);
  };

  const pollValid = !poll || poll.filter((o) => o.trim()).length >= (limits?.pollOptions.min ?? 2);
  const canPost = (content.trim() || image) && pollValid && !create.isPending;

  const submit = () => canPost && create.mutate({
    content: content.trim(), image,
    poll: poll ? { options: poll.map((o) => o.trim()).filter(Boolean), duration: pollHours } : undefined,
  });

  return (
    <Modal open={open} onClose={close} title="New post" className="sm:max-w-xl">
      <div className="flex gap-3">
        <Avatar src={user?.profilePicture} name={user?.fullName} />
        <div className="min-w-0 flex-1">
          <p className="font-bold leading-5">{user?.fullName}</p>
          <p className="text-sm text-muted">@{user?.username}</p>
        </div>
      </div>

      <textarea
        value={content} onChange={(e) => setContent(e.target.value)} maxLength={limits?.post} autoFocus rows={4}
        placeholder="Share something with your people…" aria-label="Post text"
        className="mt-4 w-full resize-none bg-transparent text-xl font-medium placeholder:text-muted/60 focus:outline-none"
      />

      {!preview && mode === "photo" && (
        <button type="button" onClick={() => fileRef.current?.click()}
          className="mt-2 flex h-36 w-full flex-col items-center justify-center gap-2 rounded-[22px] border-2 border-dashed border-line text-muted transition hover:border-brand hover:text-brand">
          <ImagePlus size={26} /><span className="text-sm font-bold">Add a photo</span><span className="text-xs">JPG, PNG or WebP{limits && ` · up to ${limits.imageMB}MB`}</span>
        </button>
      )}

      {preview && (
        <div className="relative mt-2">
          <img src={preview} alt="Selected" className="max-h-72 w-full rounded-[22px] object-cover" />
          <IconButton label="Remove image" size="sm" onClick={() => setImage(null)} className="absolute right-3 top-3 !bg-black/60 !text-white"><X size={16} /></IconButton>
        </div>
      )}

      {poll && (
        <div className="mt-3 space-y-2 rounded-3xl bg-surface-2/70 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold">Poll</p>
            <IconButton size="sm" label="Remove poll" onClick={() => setPoll(null)}><X size={16} /></IconButton>
          </div>
          {poll.map((o, i) => (
            <input key={i} value={o} maxLength={limits?.pollOption} placeholder={`Option ${i + 1}`} aria-label={`Poll option ${i + 1}`}
              onChange={(e) => setPoll((p) => p.map((x, j) => (j === i ? e.target.value : x)))}
              className="h-11 w-full rounded-2xl bg-surface px-4 text-sm focus:outline-none focus:ring-4 focus:ring-brand/10" />
          ))}
          <div className="flex items-center justify-between pt-1">
            {poll.length < (limits?.pollOptions.max ?? 4) ? <button onClick={() => setPoll((p) => [...p, ""])} className="flex items-center gap-1 text-sm font-bold text-brand"><Plus size={15} />Add option</button> : <span />}
            <select value={pollHours ?? ""} onChange={(e) => setDuration(+e.target.value)} aria-label="Poll duration" className="rounded-full bg-surface px-3 py-1.5 text-sm focus:outline-none">
              {durations.map((d) => <option key={d.hours} value={d.hours}>{d.label}</option>)}
            </select>
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
        <div className="flex items-center gap-1">
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickImage} />
          <IconButton label="Add photo" onClick={() => fileRef.current?.click()} active={!!image}><ImagePlus size={22} /></IconButton>
          <IconButton label="Add poll" onClick={() => setPoll((p) => (p ? null : ["", ""]))} active={!!poll}><BarChart3 size={22} /></IconButton>
        </div>
        <div className="flex items-center gap-3">
          {limits && <span className={cn("text-xs", content.length > limits.post - 30 ? "text-danger" : "text-muted")}>{content.length}/{limits.post}</span>}
          <Button onClick={submit} disabled={!canPost} loading={create.isPending}>Post</Button>
        </div>
      </div>
    </Modal>
  );
}
