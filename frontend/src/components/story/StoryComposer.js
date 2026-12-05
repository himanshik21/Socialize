"use client";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useConfig, useImageCheck } from "@/services/config";
import { useCreateStory } from "@/services/stories";

export default function StoryComposer({ open, onClose }) {
  const confirm = useConfirm();
  const { limits } = useConfig();
  const checkImage = useImageCheck();
  const fileRef = useRef(null);
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const create = useCreateStory({ onDone: () => { setContent(""); setImage(null); onClose(); } });

  useEffect(() => {
    if (!image) return setPreview(null);
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const pick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const problem = checkImage(file);
    if (problem) return toast.error(problem);
    setImage(file);
  };

  const close = async () => {
    if (create.isPending) return;
    if ((content.trim() || image) && !(await confirm({ title: "Discard this story?", text: "What you've added will be lost.", confirmLabel: "Discard", danger: true }))) return;
    setContent(""); setImage(null);
    onClose();
  };

  const canPost = (content.trim() || image) && !create.isPending;

  return (
    <Modal open={open} onClose={close} title="Add to your story" className="sm:max-w-sm">
      <div className={cn("relative grid aspect-[9/14] w-full place-items-center overflow-hidden rounded-[28px]", !preview && "hero-mesh")}>
        {preview && <img src={preview} alt="Story preview" className="absolute inset-0 h-full w-full object-cover" />}
        <textarea value={content} onChange={(e) => setContent(e.target.value)} maxLength={limits?.story} rows={4} aria-label="Story text"
          placeholder={image ? "Add a caption…" : "Type something…"}
          className={cn("relative w-full resize-none bg-transparent px-6 text-center text-2xl font-extrabold text-white placeholder:text-white/70 focus:outline-none",
            image && "absolute bottom-6 text-lg drop-shadow-lg")} />
        {preview && <IconButton label="Remove image" size="sm" onClick={() => setImage(null)} className="absolute right-3 top-3 !bg-black/60 !text-white"><X size={16} /></IconButton>}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />
        <IconButton label="Add photo" active={!!image} onClick={() => fileRef.current?.click()}><ImagePlus size={22} /></IconButton>
        <Button onClick={() => create.mutate({ content: content.trim(), image })} disabled={!canPost} loading={create.isPending}>Share story</Button>
      </div>
      <p className="mt-3 text-center text-xs text-muted">Stories disappear after 24 hours.</p>
    </Modal>
  );
}
