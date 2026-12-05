/**
 * Demo data: 15 users, friendships, posts (text / photo / poll), comments, likes and stories.
 *
 *   npm run seed            add demo data (refuses if it is already there)
 *   npm run seed -- --reset remove ONLY the demo data (users @example.com and their content), then add it again
 *
 * Every demo account uses the password below, e.g. aarav@example.com / Socialize@123
 */
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB, disconnectDB } from "../db/index.js";
import { DEFAULT_AVATARS, DEFAULT_COVERS } from "../constants.js";
import { User } from "../models/user.model.js";
import { Post } from "../models/post.model.js";
import { Comment } from "../models/comment.model.js";
import { Story } from "../models/story.model.js";
import { FriendRequest } from "../models/friendRequests.model.js";
import { Notification } from "../models/notification.model.js";

const PASSWORD = "Socialize@123";
const DOMAIN = "@example.com";
const H = 3600 * 1000;
const ago = (hours) => new Date(Date.now() - hours * H);
const img = (seed, w = 900, h = 700) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

const USERS = [
  ["aarav", "Aarav Sharma", "Bengaluru, India", "Building things on the internet. Coffee > sleep.", 1998],
  ["ananya", "Ananya Iyer", "Chennai, India", "Designer. Plants, playlists and pixel-pushing.", 2000],
  ["rohan.k", "Rohan Kapoor", "Mumbai, India", "Weekend cyclist, full-time foodie.", 1997],
  ["meera", "Meera Nair", "Kochi, India", "Chasing sunsets and good books.", 1999],
  ["kabir", "Kabir Malhotra", "Delhi, India", "Photographer. Streets, chai, repeat.", 1996],
  ["sara.khan", "Sara Khan", "Hyderabad, India", "Product manager by day, baker by night.", 1998],
  ["vihaan", "Vihaan Reddy", "Pune, India", "Gym, guitar and the occasional hackathon.", 2001],
  ["isha", "Isha Verma", "Jaipur, India", "Travel notes from the pink city and beyond.", 1999],
  ["dev.patel", "Dev Patel", "Ahmedabad, India", "Startup nerd. Cricket on weekends.", 1995],
  ["tara", "Tara Menon", "Goa, India", "Beach mornings, slow living.", 2000],
  ["arjun", "Arjun Mehta", "Gurugram, India", "Running, reading, repeating.", 1997],
  ["nisha", "Nisha Gupta", "Lucknow, India", "Home cook. Sharing recipes that actually work.", 1998],
  ["zayn", "Zayn Ali", "Kolkata, India", "Film buff. Ask me about Satyajit Ray.", 1996],
  ["priya.s", "Priya Singh", "Chandigarh, India", "Yoga teacher. Mountains are home.", 1994],
  ["himanshi.k", "Himanshi Khandelwal", "Jaipur, India", "Creator of Socialize. Share real moments.", 2000],
];

// Friendships by index pair (mutual). Pending requests: [from, to].
const FRIENDS = [
  [0, 1], [0, 2], [0, 4], [0, 8], [0, 14], [1, 3], [1, 4], [1, 14], [2, 5], [2, 6], [3, 7], [3, 9], [4, 7],
  [5, 11], [5, 8], [6, 10], [7, 9], [8, 10], [9, 13], [10, 13], [11, 12], [12, 4], [13, 3], [14, 7], [14, 9],
];
const PENDING = [[6, 0], [11, 1], [12, 0], [10, 2], [13, 14], [8, 14]];

// [author, hoursAgo, text, imageSeed?, poll?]
const POSTS = [
  [0, 1.5, "Shipped the new onboarding flow today. Three weeks of work, one very satisfying deploy. #buildinpublic #shipit", "laptop-desk"],
  [1, 2, "Color palette for a side project is finally locked in. Warm neutrals with one loud accent. Thoughts?", "palette-design"],
  [4, 3, "Golden hour on the old city streets. Nothing beats that first light. #streetphotography #goldenhour", "old-city-street"],
  [2, 4, "Sunday long ride: 62 km, two chai stops, zero regrets. #cycling", "cycling-road"],
  [5, 5, "Attempted a sourdough from scratch. It's a brick, but it's MY brick. Round two this weekend. #baking", "sourdough-bread"],
  [3, 6, "Currently reading: The Overstory. Trees might be the main characters and honestly I'm here for it. #books", "book-forest"],
  [8, 7, "Hot take: most startups don't have a growth problem, they have a retention problem.", null],
  [7, 8, "Amber Fort at sunrise. Worth every minute of the 5am alarm. #jaipur #travel", "amber-fort-sunrise"],
  [9, 9, "Slow morning, filter coffee, sea breeze. This is the whole plan for today. #goa", "beach-morning"],
  [6, 10, "New guitar strings, old songs. Tell me one song every guitarist must learn.", null],
  [10, 11, "5K PB this morning, 24:12! Small wins keep the streak alive. #running", "running-track"],
  [11, 12, "Weeknight dal tadka that takes 20 minutes and tastes like Sunday. Recipe in the comments! #homecooking", "dal-tadka-bowl"],
  [12, 13, "Rewatched Pather Panchali tonight. Some films just get better as you get older. #cinema", "vintage-cinema"],
  [13, 14, "Sunrise flow in the mountains. The air up here resets everything. #yoga #himalaya", "mountain-yoga"],
  [14, 15, "Hello from Socialize! Built this because I wanted a calmer place to share real moments. Be kind, post often.", null],
  [0, 18, "Debugging tip nobody asked for: explain the bug out loud to a rubber duck. Or a plant. The plant works too.", null],
  [1, 20, "Weekend sketchbook dump. Slowly getting back into analog.", "sketchbook-art"],
  [4, 22, "Rain on the lens. Mumbai monsoon does something to the light. #photography", "rainy-window"],
  [5, 26, "Does anyone else rewrite their to-do list three times before starting? Just me?", null],
  [7, 28, "Hawa Mahal from the cafe across the street. Best seat in the city.", "hawa-mahal-cafe"],
  [8, 30, "Cricket Sunday! Lost by 3 runs, won the chai.", "cricket-ground"],
  [2, 33, "Found the best street-side jalebi in town. Not telling where. Okay fine, DM me.", "jalebi-street"],
  [3, 36, "Library corner, rainy afternoon, a stack of books. Perfect.", "library-corner"],
  [9, 40, "Sunset surf session. Salt in my hair, no notifications.", "sunset-surf"],
  [10, 44, "Reminder: rest days are training days too.", null],
  [11, 48, "Made rasmalai from scratch for the first time. Family approved. #recipe", "rasmalai-dessert"],
  [6, 52, "Hackathon weekend was wild. 36 hours, one half-working demo, and so much pizza. #hackathon", "hackathon-night"],
  [13, 58, "New week, new intentions. Breathe in, breathe out.", null],
  [12, 64, "Film festival lineup is out and my calendar is already full.", "film-festival"],
  [14, 70, "Thank you for the amazing response on day one. The feedback has been so useful. More coming soon!", null],
];

const POLLS = [
  { author: 2, hours: 16, text: "Tea or coffee to start the day?", options: ["Chai, always", "Filter coffee", "Cold brew", "Neither, water"], votes: [[0, 1, 4, 5, 8, 11], [2, 3, 6, 9], [7, 10, 13], [12]] },
  { author: 8, hours: 38, text: "Best way to spend a Sunday?", options: ["Long ride or run", "Cooking something new", "Movie marathon", "Absolutely nothing"], votes: [[2, 10, 13], [5, 11, 7], [4, 12, 0], [1, 3, 6, 9, 14]] },
  { author: 14, hours: 55, text: "What feature should Socialize build next?", options: ["Direct messages", "Reels", "Communities", "Better search"], votes: [[0, 1, 5, 6, 9, 12], [4, 7, 10], [2, 3, 8, 11, 13], [14]] },
];

const COMMENTS = [
  "This is so good!", "Love this. Needed to see it today.", "Okay this is actually amazing.", "Saving this one.",
  "Haha same here.", "Totally agree with you on this.", "That light is unreal.", "Where is this? I need to go.",
  "Congrats! Well deserved.", "Recipe please!", "You always post the best stuff.", "This made my day.",
  "100% this.", "Beautiful shot!", "Teach me your ways.", "Count me in next time!", "Such a vibe.",
  "Can't wait to see more.", "Big mood.", "Wow, this is really well done.",
];

const STORIES = [
  [1, 1, "Studio mode on", null], [4, 2, null, "story-city-lights"], [7, 3, "Chai o'clock", null], [9, 4, null, "story-ocean-view"],
  [2, 5, "Ride day!", null], [11, 6, null, "story-kitchen"], [0, 7, "Deploy day", null], [13, 8, null, "story-mountain-sun"],
];

const pick = (arr, n, exclude = []) => {
  const pool = arr.filter((x) => !exclude.includes(x));
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
};
const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

async function reset() {
  const demo = await User.find({ email: { $regex: `${DOMAIN.replace(".", "\\.")}$` } }).select("_id");
  const ids = demo.map((u) => u._id);
  const posts = await Post.find({ user: { $in: ids } }).select("_id");
  await Promise.all([
    Comment.deleteMany({ $or: [{ user: { $in: ids } }, { post: { $in: posts.map((p) => p._id) } }] }),
    Post.deleteMany({ user: { $in: ids } }),
    Story.deleteMany({ user: { $in: ids } }),
    FriendRequest.deleteMany({ $or: [{ sender: { $in: ids } }, { receiver: { $in: ids } }] }),
    Notification.deleteMany({ $or: [{ senderUser: { $in: ids } }, { receiverUser: { $in: ids } }] }),
  ]);
  await User.updateMany({}, { $pull: { friends: { $in: ids } } });
  await User.deleteMany({ _id: { $in: ids } });
  console.log(`Removed ${ids.length} demo users and their content`);
}

async function main() {
  await connectDB();
  if (process.argv.includes("--reset")) await reset();
  if (await User.exists({ email: `aarav${DOMAIN}` })) {
    console.log("Demo data already exists. Run `npm run seed -- --reset` to rebuild it.");
    return;
  }

  const hash = await bcrypt.hash(PASSWORD, 10);
  const users = [];
  for (const [i, [username, fullName, location, bio, year]] of USERS.entries()) {
    users.push(await User.create({
      username, fullName, location, bio, password: hash, loggedInVia: "email",
      email: `${username.replace(/\./g, "")}${DOMAIN}`,
      dob: new Date(year, rand(0, 11), rand(1, 28)),
      profilePicture: DEFAULT_AVATARS[i % DEFAULT_AVATARS.length],
      coverImage: DEFAULT_COVERS[i % DEFAULT_COVERS.length],
      createdAt: ago(24 * rand(5, 30)),
    }));
  }
  const id = (i) => users[i]._id;

  // Friendships (mutual) + pending requests
  for (const [a, b] of FRIENDS) {
    await User.updateOne({ _id: id(a) }, { $addToSet: { friends: id(b) } });
    await User.updateOne({ _id: id(b) }, { $addToSet: { friends: id(a) } });
  }
  for (const [from, to] of PENDING) {
    await FriendRequest.create({ sender: id(from), receiver: id(to), createdAt: ago(rand(1, 40)) });
    await Notification.create({
      type: "friend_request", senderUser: id(from), receiverUser: id(to),
      message: `${USERS[from][1]} sent you a friend request`, navigateLink: "/friends", createdAt: ago(rand(1, 40)),
    });
  }

  // Posts
  const allIdx = users.map((_, i) => i);
  const posts = [];
  for (const [author, hrs, content, seed] of POSTS) {
    const likers = pick(allIdx, rand(2, 11), [author]).map(id);
    posts.push(await Post.create({
      user: id(author), content, image: seed ? img(seed) : undefined, likes: likers,
      createdAt: ago(hrs), updatedAt: ago(hrs),
    }));
  }
  for (const p of POLLS) {
    const options = p.options.map((text, k) => ({ text, votes: p.votes[k].map(id) }));
    posts.push(await Post.create({
      user: id(p.author), content: p.text, poll: { options, endDate: new Date(Date.now() + 48 * H), active: true },
      likes: pick(allIdx, rand(1, 6), [p.author]).map(id), createdAt: ago(p.hours), updatedAt: ago(p.hours),
    }));
  }

  // Comments (with a few comment likes) + notifications for post owners
  let commentCount = 0;
  for (const post of posts) {
    const authorIdx = users.findIndex((u) => u._id.equals(post.user));
    const n = rand(0, 5);
    for (const c of pick(allIdx, n, [authorIdx])) {
      const created = new Date(post.createdAt.getTime() + rand(5, 240) * 60 * 1000);
      if (created > new Date()) continue;
      const text = COMMENTS[rand(0, COMMENTS.length - 1)];
      const comment = await Comment.create({
        post: post._id, user: id(c), content: text, createdAt: created, updatedAt: created,
        likes: pick(allIdx, rand(0, 3), [c]).map(id),
      });
      commentCount++;
      if (commentCount % 3 === 0) {
        await Notification.create({
          type: "comment", senderUser: id(c), receiverUser: post.user, post: post._id,
          message: `${USERS[c][1]} commented: "${text.slice(0, 40)}"`, navigateLink: `/post/${post._id}`,
          isRead: Math.random() > 0.5, createdAt: created,
        });
      }
      void comment;
    }
  }

  // Stories (live for the next 24h minus their age)
  for (const [author, hrs, content, seed] of STORIES) {
    await Story.create({
      user: id(author), content: content || undefined, image: seed ? img(seed, 720, 1280) : undefined, vibe: "ocean",
      createdAt: ago(hrs), expiresAt: new Date(Date.now() + (24 - hrs) * H),
    });
  }

  console.log(`Seeded: ${users.length} users, ${posts.length} posts, ${commentCount} comments, ${STORIES.length} stories`);
  console.log(`Log in with any of them, e.g. aarav${DOMAIN} / ${PASSWORD}`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(async () => { await disconnectDB(); void mongoose; });
