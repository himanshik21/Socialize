"use client";
import { Bookmark, Heart, MessageCircle, Send, Users } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { compact } from "@/lib/format";
import { useHighlights } from "@/services/config";
import { LogoMark } from "@/components/ui/Logo";
import { APP_NAME } from "@/lib/constants";

/** Product-shot hero: dark canvas, grid lines, glowing orbs and a live preview of the real feed. */
export default function AuthHero() {
  const { data } = useHighlights();
  return (
    <section className="relative flex min-h-[310px] flex-col justify-between overflow-hidden bg-[#070b1c] p-6 pb-14 text-white lg:min-h-0 lg:p-12">
      {/* ambient light + grid */}
      <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-[#2962ff]/50 blur-[110px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 right-0 h-[380px] w-[380px] rounded-full bg-[#8b3dff]/40 blur-[110px]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.07]"
        style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "56px 56px" }} />

      {/* floating live preview: real members, real newest photo (hidden until the backend answers) */}
      {data && (
        <div className="pointer-events-none absolute inset-0 hidden lg:block">
          {!!data.people?.length && (
            <div className="absolute right-12 top-16 flex gap-3 animate-float">
              {data.people.map((p) => (
                <span key={p._id} className="story-ring rounded-full p-[3px]">
                  <span className="block rounded-full bg-[#070b1c] p-[3px]"><Avatar src={p.profilePicture} name={p.fullName} className="!h-12 !w-12" /></span>
                </span>
              ))}
            </div>
          )}

          {data.latest && (
            <div className="absolute left-[18%] top-[22%] w-[320px] -rotate-3 rounded-[28px] border border-white/15 bg-white/10 p-4 shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)] backdrop-blur-xl animate-float [animation-delay:1s]">
              <div className="flex items-center gap-3">
                <Avatar src={data.latest.author?.profilePicture} name={data.latest.author?.fullName} />
                <div className="min-w-0"><p className="truncate text-sm font-bold">{data.latest.author?.fullName}</p><p className="text-xs text-white/60">Latest on {APP_NAME}</p></div>
              </div>
              <img src={data.latest.image} alt="" className="mt-3 h-44 w-full rounded-[20px] object-cover" />
              <div className="mt-3 flex items-center gap-4 text-white/90">
                <span className="flex items-center gap-1.5 text-sm font-semibold"><Heart size={20} className="fill-[#ff3b5c] text-[#ff3b5c]" />{compact(data.latest.likesCount)}</span>
                <span className="flex items-center gap-1.5 text-sm font-semibold"><MessageCircle size={20} />{compact(data.latest.commentsCount)}</span>
                <Send size={19} /><Bookmark size={20} className="ml-auto" />
              </div>
            </div>
          )}

          {data.members > 0 && (
            <div className="absolute bottom-[30%] right-12 flex items-center gap-2 rounded-full border border-white/15 bg-white/10 py-2 pl-2 pr-4 backdrop-blur-xl animate-float [animation-delay:2s]">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#4f8cff] to-[#7c5cff]"><Users size={17} /></span>
              <span className="text-sm font-bold">{compact(data.members)} {data.members === 1 ? "member" : "members"} · {compact(data.posts)} posts</span>
            </div>
          )}
        </div>
      )}

      <div className="relative flex items-center gap-2.5 text-xl font-extrabold"><LogoMark size={38} />{APP_NAME}</div>

      <div className="relative">
        <p className="mb-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[.3em] text-[#6aa0ff]"><span className="h-px w-10 bg-[#6aa0ff]" />The new way to share</p>
        <h2 className="text-[34px] font-black uppercase leading-[.98] tracking-tight lg:text-[64px]">Share what<br /><span className="text-[#5b8cff]">you love.</span></h2>
      </div>
    </section>
  );
}
