// ─────────────────────────────────────────────────
//  src/modules/knowledge/service.js
//  Knowledge Hub business logic (Phase 9)
// ─────────────────────────────────────────────────

import KnowledgeArticle, { ARTICLE_STATUS, RAG_STATUS } from "./model.js";
import ApiError from "../../utils/ApiError.js";

// ─────────────────────────────────────────────────
//  Private Helpers
// ─────────────────────────────────────────────────

/** Converts a title string to a URL-safe slug. */
const toSlug = (title) =>
  title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Guarantees slug uniqueness by appending an incrementing counter.
 * @param {string} base        - Base slug derived from the title
 * @param {string} [excludeId] - MongoDB ObjectId to exclude from the check
 */
const ensureUniqueSlug = async (base, excludeId = null) => {
  let slug    = base;
  let counter = 1;

  for (;;) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await KnowledgeArticle.findOne(query).lean();
    if (!exists) return slug;
    slug = `${base}-${counter}`;
    counter++;
  }
};

/** Estimates reading time at 200 words/min, minimum 1 minute. */
const calcReadingTime = (content) => {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
};

/** Strips Mongoose internals from the returned object. */
const sanitize = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.__v;
  return obj;
};

// ─────────────────────────────────────────────────
//  RAG Sync — Fire-and-Forget to FastAPI
// ─────────────────────────────────────────────────

/**
 * Calls the FastAPI AI service to index / re-index / delete an article.
 * Updates ragStatus in MongoDB when complete.
 * Never blocks the HTTP response.
 *
 * @param {"index"|"reindex"|"delete"} action
 * @param {string} articleId
 */
const syncToRAG = (action, articleId) => {
  const aiServiceUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";

  let url    = "";
  let method = "POST";

  if (action === "index" || action === "reindex") {
    url = `${aiServiceUrl}/knowledge/${action}/${articleId}`;
  } else if (action === "delete") {
    url    = `${aiServiceUrl}/knowledge/index/${articleId}`;
    method = "DELETE";
  }

  // Set ragStatus → PENDING immediately so the UI reflects in-progress state
  KnowledgeArticle.findByIdAndUpdate(articleId, {
    $set: { ragStatus: RAG_STATUS.PENDING },
  }).catch(() => {});

  fetch(url, { method })
    .then(async (res) => {
      if (res.ok) {
        console.log(`[RAG] ✅ ${action} succeeded for article ${articleId}`);
        if (action !== "delete") {
          await KnowledgeArticle.findByIdAndUpdate(articleId, {
            $set: { ragStatus: RAG_STATUS.INDEXED, ragUpdatedAt: new Date() },
          });
        }
      } else {
        const text = await res.text();
        console.warn(`[RAG] ⚠️ ${action} returned ${res.status}: ${text}`);
        await KnowledgeArticle.findByIdAndUpdate(articleId, {
          $set: { ragStatus: RAG_STATUS.FAILED, ragUpdatedAt: new Date() },
        });
      }
    })
    .catch(async (err) => {
      console.warn(`[RAG] ⚠️ AI Service unreachable for ${action} ${articleId}: ${err.message}`);
      await KnowledgeArticle.findByIdAndUpdate(articleId, {
        $set: { ragStatus: RAG_STATUS.FAILED, ragUpdatedAt: new Date() },
      });
    });
};

// ─────────────────────────────────────────────────
//  Create Article
// ─────────────────────────────────────────────────

/**
 * Creates a new Knowledge Hub article with DRAFT status.
 *
 * @param {object} data     - Validated body
 * @param {string} authorId - Authenticated admin user's ID
 * @param {object} [file]   - Multer file object (req.file), if any
 */
export const createArticle = async (data, authorId, file) => {
  const base = toSlug(data.title);
  const slug = await ensureUniqueSlug(base);

  const coverImage = file
    ? `/uploads/knowledge-hub/${file.filename}`
    : null;

  const article = await KnowledgeArticle.create({
    ...data,
    slug,
    authorId,
    readingTime: calcReadingTime(data.content),
    coverImage,
    status:    ARTICLE_STATUS.DRAFT,
    ragStatus: RAG_STATUS.PENDING,
  });

  return sanitize(article);
};

// ─────────────────────────────────────────────────
//  List Articles  (public — PUBLISHED only)
// ─────────────────────────────────────────────────

/**
 * Paginated, searchable, filterable article list.
 * Public access always receives only PUBLISHED articles.
 *
 * @param {{ page, limit, search, category, contentType, tags, sort }} params
 */
export const listArticles = async ({
  page        = 1,
  limit       = 12,
  search,
  category,
  contentType,
  tags,
  sort        = "newest",
}) => {
  const filter = { status: ARTICLE_STATUS.PUBLISHED };

  if (category)    filter.category    = category;
  if (contentType) filter.contentType = contentType;

  // Tag filtering — match any article that contains ALL requested tags
  if (tags && tags.length > 0) {
    filter.tags = { $all: tags };
  }

  // Full-text search
  if (search) {
    filter.$text = { $search: search };
  }

  const skip  = (page - 1) * limit;
  const total = await KnowledgeArticle.countDocuments(filter);

  const query = KnowledgeArticle.find(filter)
    .select("-content") // omit heavy field from list view
    .populate("authorId", "fullName email role profileImage")
    .skip(skip)
    .limit(limit);

  // Sorting
  if (search) {
    query.sort({ score: { $meta: "textScore" }, publishedAt: -1 });
  } else if (sort === "oldest") {
    query.sort({ publishedAt: 1, createdAt: 1 });
  } else if (sort === "title") {
    query.sort({ title: 1 });
  } else {
    query.sort({ publishedAt: -1, createdAt: -1 }); // "newest" default
  }

  const articles = await query.lean();

  return {
    articles,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage:     page < Math.ceil(total / limit),
      hasPreviousPage: page > 1,
    },
  };
};

// ─────────────────────────────────────────────────
//  Get Single Article by Slug  (public)
// ─────────────────────────────────────────────────

export const getArticleBySlug = async (slug) => {
  const article = await KnowledgeArticle.findOne({
    slug,
    status: ARTICLE_STATUS.PUBLISHED,
  })
    .populate("authorId", "fullName email role profileImage")
    .lean();

  if (!article) throw new ApiError(404, "Article not found.");

  return article;
};

// ─────────────────────────────────────────────────
//  Get Related Articles  (public)
// ─────────────────────────────────────────────────

/**
 * Returns up to 4 related published articles based on:
 * 1. Same category
 * 2. Overlapping tags
 * 3. Same content type
 * Deterministic — no AI involved.
 *
 * @param {string} articleId - The reference article's MongoDB ID
 */
export const getRelatedArticles = async (articleId) => {
  const article = await KnowledgeArticle.findById(articleId).lean();
  if (!article) throw new ApiError(404, "Article not found.");

  const related = await KnowledgeArticle.find({
    _id:      { $ne: articleId },
    status:   ARTICLE_STATUS.PUBLISHED,
    $or: [
      { category:    article.category },
      { contentType: article.contentType },
      { tags:        { $in: article.tags || [] } },
    ],
  })
    .select("-content")
    .populate("authorId", "fullName role")
    .sort({ publishedAt: -1 })
    .limit(4)
    .lean();

  return related;
};

// ─────────────────────────────────────────────────
//  Admin — Get Article by ID
// ─────────────────────────────────────────────────

export const getArticleById = async (id) => {
  const article = await KnowledgeArticle.findById(id)
    .populate("authorId", "fullName email role")
    .lean();

  if (!article) throw new ApiError(404, "Article not found.");
  return article;
};

// ─────────────────────────────────────────────────
//  Admin — List All Articles (incl. DRAFT/ARCHIVED)
// ─────────────────────────────────────────────────

export const listAllArticles = async ({
  page        = 1,
  limit       = 20,
  search,
  status,
  category,
  contentType,
}) => {
  const filter = {};

  if (status)      filter.status      = status;
  if (category)    filter.category    = category;
  if (contentType) filter.contentType = contentType;
  if (search)      filter.$text       = { $search: search };

  const skip  = (page - 1) * limit;
  const total = await KnowledgeArticle.countDocuments(filter);

  const query = KnowledgeArticle.find(filter)
    .select("-content")
    .populate("authorId", "fullName role")
    .skip(skip)
    .limit(limit);

  if (search) {
    query.sort({ score: { $meta: "textScore" }, createdAt: -1 });
  } else {
    query.sort({ createdAt: -1 });
  }

  const articles = await query.lean();

  return {
    articles,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage:     page < Math.ceil(total / limit),
      hasPreviousPage: page > 1,
    },
  };
};

// ─────────────────────────────────────────────────
//  Admin — Update Article
// ─────────────────────────────────────────────────

/**
 * Updates an article.
 * - Regenerates slug when title changes.
 * - Recalculates reading time when content changes.
 * - Increments version and schedules re-index if article is PUBLISHED.
 *
 * @param {string} id     - Article MongoDB ObjectId
 * @param {object} data   - Validated update fields
 * @param {object} [file] - Multer file (req.file)
 */
export const updateArticle = async (id, data, file) => {
  const article = await KnowledgeArticle.findById(id);
  if (!article) throw new ApiError(404, "Article not found.");

  // Regenerate slug only when title actually changes
  if (data.title && data.title !== article.title) {
    const base = toSlug(data.title);
    data.slug  = await ensureUniqueSlug(base, id);
  }

  if (data.content) {
    data.readingTime = calcReadingTime(data.content);
  }

  if (file) {
    data.coverImage = `/uploads/knowledge-hub/${file.filename}`;
  }

  // If already published, increment version and mark RAG as pending
  const wasPublished = article.status === ARTICLE_STATUS.PUBLISHED;
  if (wasPublished) {
    data.version   = (article.version || 1) + 1;
    data.ragStatus = RAG_STATUS.PENDING;
  }

  const updated = await KnowledgeArticle.findByIdAndUpdate(
    id,
    { $set: data },
    { returnDocument: "after", runValidators: true }
  ).populate("authorId", "fullName email role");

  if (wasPublished) {
    syncToRAG("reindex", id);
  }

  return sanitize(updated);
};

// ─────────────────────────────────────────────────
//  Admin — Publish Article
// ─────────────────────────────────────────────────

/**
 * Transitions status from DRAFT → PUBLISHED and triggers RAG indexing.
 * Idempotent: publishing an already-PUBLISHED article re-indexes it.
 *
 * @param {string} id
 */
export const publishArticle = async (id) => {
  const article = await KnowledgeArticle.findByIdAndUpdate(
    id,
    {
      $set: {
        status:      ARTICLE_STATUS.PUBLISHED,
        publishedAt: new Date(),
        ragStatus:   RAG_STATUS.PENDING,
      },
    },
    { returnDocument: "after", runValidators: true }
  ).populate("authorId", "fullName email role");

  if (!article) throw new ApiError(404, "Article not found.");

  syncToRAG("index", id);

  return sanitize(article);
};

// ─────────────────────────────────────────────────
//  Admin — Archive Article
// ─────────────────────────────────────────────────

/**
 * Transitions status to ARCHIVED. Removes from public listing and RAG.
 * Soft operation — content is preserved in MongoDB.
 *
 * @param {string} id
 */
export const archiveArticle = async (id) => {
  const article = await KnowledgeArticle.findByIdAndUpdate(
    id,
    {
      $set: {
        status:    ARTICLE_STATUS.ARCHIVED,
        ragStatus: RAG_STATUS.PENDING,
      },
    },
    { returnDocument: "after", runValidators: true }
  ).populate("authorId", "fullName email role");

  if (!article) throw new ApiError(404, "Article not found.");

  // Remove from ChromaDB — archived content must not influence the AI
  syncToRAG("delete", id);

  return sanitize(article);
};

// ─────────────────────────────────────────────────
//  Admin — Delete Article (soft → hard preferred)
// ─────────────────────────────────────────────────

/**
 * Hard-deletes the article document.
 * Also removes its vectors from ChromaDB.
 * Prefer archiving over deletion where data history matters.
 *
 * @param {string} id
 */
export const deleteArticle = async (id) => {
  const article = await KnowledgeArticle.findByIdAndDelete(id);
  if (!article) throw new ApiError(404, "Article not found.");

  syncToRAG("delete", id);
};
