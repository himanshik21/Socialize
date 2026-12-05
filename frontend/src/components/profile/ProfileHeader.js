"use client";
import { useRef } from "react";
import { Calendar, Camera, MapPin, Pencil } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import FriendButton from "@/components/people/FriendButton";
import { compact, formatDate } from "@/lib/format";
import { useUpdateMe } from "@/services/users";
import { useImageCheck } from "@/services/config";

function useImagePicker(kind) {
  const input = useRef(null);
  const upload = useUpdateMe(kind);
  const checkImage = useImageCheck();
  const onChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const problem = checkImage(file);
    if (problem) return toast.error(problem);
    upload.mutate(file);
  };
  return { input, onChange, pending: upload.isPending, open: () => input.current?.click() };
}

/** Profile card: ringed avatar with stats beside it, bio, big follow / edit actions (Connectly pattern). */
export default function ProfileHeader({ profile }) {
  const router = useRouter();
  const isSelf = profile.relationship === "self";
  const avatar = useImagePicker("avatar");
  const cover = useImagePicker("cover");

  return (
    <section className="card overflow-hidden">
      <div className="relative h-32 bg-brand-soft sm:h-44">
        {profile.coverImage && <img src={profile.coverImage} alt="" className="h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />}
        {isSelf && (
          <>
            <input ref={cover.input} type="file" accept="image/*" hidden onChange={cover.onChange} />
            <button onClick={cover.open} aria-label="Change cover photo" className="glass absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-2xl">
              {cover.pending ? <Spinner size={16} /> : <Camera size={17} />}
            </button>
          </>
        )}
      </div>

      <div className="px-5 pb-5">
        <div className="-mt-12 flex items-end justify-between gap-4">
          <div className="relative">
            <Avatar src={profile.profilePicture} name={profile.fullName} size="xl" ring="new" className="!h-24 !w-24 !text-4xl sm:!h-28 sm:!w-28" />
            {isSelf && (
              <>
                <input ref={avatar.input} type="file" accept="image/*" hidden onChange={avatar.onChange} />
                <button onClick={avatar.open} aria-label="Change profile photo" className="absolute bottom-1 right-1 grid h-9 w-9 place-items-center rounded-full border-[3px] border-surface bg-brand text-white">
                  {avatar.pending ? <Spinner size={14} /> : <Camera size={15} />}
                </button>
              </>
            )}
          </div>
          <div className="flex gap-8 pb-3 text-center">
            <div><p className="text-xl font-extrabold leading-6">{compact(profile.postsCount)}</p><p className="text-sm text-muted">Posts</p></div>
            <div><p className="text-xl font-extrabold leading-6">{compact(profile.friendsCount)}</p><p className="text-sm text-muted">Friends</p></div>
          </div>
        </div>

        <h2 className="mt-4 text-[22px] font-extrabold leading-7 tracking-tight">{profile.fullName}</h2>
        <p className="text-muted">@{profile.username}</p>
        {profile.bio && <p className="mt-3 whitespace-pre-wrap break-words">{profile.bio}</p>}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          {profile.location && <span className="flex items-center gap-1.5"><MapPin size={15} />{profile.location}</span>}
          <span className="flex items-center gap-1.5"><Calendar size={15} />Joined {formatDate(profile.createdAt)}</span>
        </div>

        <div className="mt-5 flex gap-3">
          {isSelf ? (
            <Button block size="lg" icon={Pencil} onClick={() => router.push("/settings")}>Edit profile</Button>
          ) : (
            <div className="w-full [&>button]:w-full [&>button]:!h-[52px] [&>button]:!text-base">
              <FriendButton userId={profile._id} relationship={profile.relationship} requestId={profile.requestId} name={profile.fullName} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
