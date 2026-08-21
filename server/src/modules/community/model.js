// ─────────────────────────────────────────────────
//  src/modules/community/model.js
//  Re-exports for modular compatibility
// ─────────────────────────────────────────────────

export { FORUM_CATEGORIES as POST_CATEGORIES } from "../../constants/forumConstants.js";
export { POST_STATUS, COMMENT_STATUS } from "../../constants/communityConstants.js";
export { CommunityPost as Post, CommunityPost } from "../../models/CommunityPost.js";
export { CommunityComment as Comment, CommunityComment } from "../../models/CommunityComment.js";

