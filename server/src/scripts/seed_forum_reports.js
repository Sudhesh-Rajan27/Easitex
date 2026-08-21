import mongoose from "mongoose";
import User from "../models/User.js";
import CommunityPost from "../models/CommunityPost.js";
import ForumReport from "../models/forumReportModel.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function run() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  const admin = await User.findOne({ role: "ADMIN" });
  const normalUser = await User.findOne({ role: { $ne: "ADMIN" } }) || admin;

  if (!normalUser) {
    console.error("No user found!");
    process.exit(1);
  }

  // 1. Create a Pending Review Community Post
  const pendingPost = await CommunityPost.create({
    author: normalUser._id,
    title: "Request for Peer Verification: Low-Impact Dyeing Performance Data",
    content: "We have conducted factory trials for cold-pad-batch reactive dyeing on organic cotton jersey knit fabrics. Initial findings indicate a 45% reduction in thermal energy and 50% water savings compared to traditional exhaust dyeing. Requesting review from verified textile auditors.",
    category: "LCA",
    tags: ["Dyeing", "Water Efficiency", "LCA Data"],
    status: "PENDING_REVIEW",
    isPinned: false,
    commentCount: 0,
    likes: [],
  });
  console.log("Created pending post:", pendingPost._id);

  // 2. Create a Published Post and a Report against it
  const publishedPost = await CommunityPost.create({
    author: normalUser._id,
    title: "Unverified Fiber Certification Claim Discussion",
    content: "Claiming 100% GOTS certification without providing Transaction Certificate numbers is acceptable under EU ESPR guidelines. (Note: Flagged for compliance misinformation review).",
    category: "COMPLIANCE",
    tags: ["ESPR", "GOTS", "Compliance"],
    status: "PUBLISHED",
    publishedAt: new Date(),
    isPinned: false,
    commentCount: 0,
    likes: [],
  });

  const report = await ForumReport.create({
    reporterId: admin._id,
    targetType: "POST",
    targetId: publishedPost._id,
    reason: "MISINFORMATION",
    description: "Post makes false regulatory claims stating TC numbers are not required for GOTS compliance.",
    status: "PENDING",
  });

  console.log("Created reported post:", publishedPost._id, "with report:", report._id);
  console.log("✅ Seed completed successfully!");
  process.exit(0);
}

run().catch((err) => {
  console.error("Error seeding forum reports:", err);
  process.exit(1);
});
