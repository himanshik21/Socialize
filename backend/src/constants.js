export const VIBES = ["none", "sunset", "ocean", "lime", "grape", "mono"];

export const NOTIFICATION_TYPES = [
  "like",
  "comment",
  "friend_request",
  "friend_accept",
  "poll_vote",
  "comment_like",
];

export const DEFAULT_AVATARS = [
  "https://res.cloudinary.com/datvbo0ey/image/upload/v1726651745/3d%20avatar/1_ijpza2.png",
  "https://img.freepik.com/premium-photo/3d-avatar-boy-character_914455-603.jpg",
  "https://res.cloudinary.com/datvbo0ey/image/upload/v1726651746/3d%20avatar/8_ff3tta.png",
  "https://res.cloudinary.com/datvbo0ey/image/upload/v1726651745/3d%20avatar/3_bmxh2t.png",
  "https://res.cloudinary.com/datvbo0ey/image/upload/v1726651746/3d%20avatar/9_s4mvtd.png",
  "https://res.cloudinary.com/datvbo0ey/image/upload/v1726651746/3d%20avatar/7_uimci3.png",
  "https://res.cloudinary.com/datvbo0ey/image/upload/v1726651745/3d%20avatar/4_d2vuip.png",
  "https://res.cloudinary.com/datvbo0ey/image/upload/v1726651746/3d%20avatar/5_xhf1vy.png",
  "https://res.cloudinary.com/datvbo0ey/image/upload/v1726651746/3d%20avatar/6_pksp2n.png",
];

export const DEFAULT_COVERS = [
  "https://t3.ftcdn.net/jpg/05/38/74/02/360_F_538740200_HNOc2ABQarAJshNsLB4c3DXAuiCLl2QI.jpg",
  "https://t4.ftcdn.net/jpg/05/34/78/37/360_F_534783787_w337He2LnkNIgJ0J26y6CYZpmios8aUk.jpg",
  "https://img.freepik.com/free-photo/light-background-with-sunset-projector-lamp_53876-128374.jpg",
  "https://t4.ftcdn.net/jpg/08/26/27/49/360_F_826274943_kQB6Hqf5oQ4lveeRAHuqaQxHQKMYH6h0.jpg",
  "https://images.rawpixel.com/image_800/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIzLTA4L3Jhd3BpeGVsb2ZmaWNlMjBfM2RfbW9kZXJuX3dhdmVfY3VydmVfYWJzdHJhY3RfaGFsZnRvbmVfZ3JhZGllbl8xZTJhY2M3Mi1jZTU3LTQ0NjItOGQzNS1lOTI4YzI5NzcxMTdfMS5qcGc.jpg",
];

/** Single source of truth for every length / count limit. Served to the frontend via GET /api/config. */
export const LIMITS = {
  post: 500,
  feeling: 50,
  comment: 300,
  story: 100,
  bio: 160,
  location: 40,
  fullName: { min: 2, max: 50 },
  username: { min: 3, max: 20 },
  password: { min: 6, max: 100 },
  pollOption: 80,
  pollOptions: { min: 2, max: 4 },
  pollDurations: [
    { hours: 1, label: "1 hour" },
    { hours: 24, label: "1 day" },
    { hours: 72, label: "3 days" },
    { hours: 168, label: "1 week" },
  ],
  imageMB: 5,
};

export const USERNAME_REGEX = /^[a-z0-9_.]+$/;
export const PUBLIC_USER_FIELDS = "username fullName profilePicture";
export const CARD_USER_FIELDS = "username fullName profilePicture bio";
