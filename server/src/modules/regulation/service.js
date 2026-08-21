// ─────────────────────────────────────────────────
//  src/modules/regulation/service.js
//  Regulation Center business logic (Phase 10)
// ─────────────────────────────────────────────────

import Regulation from "./model.js";
import ApiError from "../../utils/ApiError.js";
import mongoose from "mongoose";
import {
  PUBLICATION_STATUS,
  REGULATORY_STATUS,
  RAG_STATUS,
} from "../../constants/regulationConstants.js";

// ─────────────────────────────────────────────────
//  Private Helpers
// ─────────────────────────────────────────────────

/** Strip internal Mongoose fields from returned objects. */
const sanitize = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.__v;
  return obj;
};

// ─────────────────────────────────────────────────
//  RAG Sync — Fire-and-Forget to FastAPI
// ─────────────────────────────────────────────────

/**
 * Calls the FastAPI AI service to index / re-index / delete a regulation.
 * Updates ragStatus in MongoDB when complete.
 * Never blocks the HTTP response.
 *
 * @param {"index"|"reindex"|"delete"} action
 * @param {string} regulationId   MongoDB ObjectId string
 */
const syncToRAG = (action, regulationId) => {
  const aiServiceUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";

  let url    = "";
  let method = "POST";

  if (action === "index" || action === "reindex") {
    url = `${aiServiceUrl}/regulations/${action}/${regulationId}`;
  } else if (action === "delete") {
    url    = `${aiServiceUrl}/regulations/index/${regulationId}`;
    method = "DELETE";
  }

  // Mark as PENDING immediately so the UI reflects in-progress state
  Regulation.findByIdAndUpdate(regulationId, {
    $set: { ragStatus: RAG_STATUS.PENDING },
  }).catch(() => {});

  fetch(url, { method })
    .then(async (res) => {
      if (res.ok) {
        console.log(`[RAG] ✅ regulations ${action} succeeded for ${regulationId}`);
        if (action !== "delete") {
          await Regulation.findByIdAndUpdate(regulationId, {
            $set: { ragStatus: RAG_STATUS.INDEXED, ragUpdatedAt: new Date() },
          });
        }
      } else {
        const text = await res.text();
        console.warn(`[RAG] ⚠️ regulations ${action} returned ${res.status}: ${text}`);
        await Regulation.findByIdAndUpdate(regulationId, {
          $set: { ragStatus: RAG_STATUS.FAILED, ragUpdatedAt: new Date() },
        });
      }
    })
    .catch(async (err) => {
      console.warn(`[RAG] ⚠️ AI Service unreachable for regulations ${action} ${regulationId}: ${err.message}`);
      await Regulation.findByIdAndUpdate(regulationId, {
        $set: { ragStatus: RAG_STATUS.FAILED, ragUpdatedAt: new Date() },
      });
    });
};

// ─────────────────────────────────────────────────
//  Create Regulation
// ─────────────────────────────────────────────────

/**
 * Creates a new regulation record in DRAFT publication status.
 *
 * @param {object} data - Validated body (from Zod schema)
 * @returns {Promise<object>}
 */
export const createRegulation = async (data) => {
  // Prevent duplicate regulation codes
  const existing = await Regulation.findOne({
    regulationCode: data.regulationCode,
  });
  if (existing) {
    throw new ApiError(409, `Regulation code '${data.regulationCode}' already exists.`);
  }

  const regulation = await Regulation.create({
    publicationStatus: PUBLICATION_STATUS.PUBLISHED,
    ...data,
    ragStatus:         RAG_STATUS.NOT_REQUIRED,
    version:           1,
  });

  return sanitize(regulation);
};

// ─────────────────────────────────────────────────
//  List Regulations (Public)
// ─────────────────────────────────────────────────

/**
 * Paginated, searchable, filterable list of regulations.
 * Public callers receive published records by default; admins can pass adminAll=true.
 *
 * @param {object} params
 * @returns {Promise<{ regulations, pagination }>}
 */
export const listRegulations = async ({
  page           = 1,
  limit          = 12,
  search,
  jurisdiction,
  regulationType,
  regulatoryStatus,
  affectedArea,
  industry,
  tag,
  sort           = "newest",
  adminAll       = false,
}) => {
  const filter = {};

  // Public requests only see published records unless adminAll is true
  if (adminAll !== true && adminAll !== "true") {
    filter.publicationStatus = PUBLICATION_STATUS.PUBLISHED;
  }

  // Filters
  if (jurisdiction) filter.jurisdiction = jurisdiction;
  if (regulationType) filter.regulationType = regulationType;
  if (regulatoryStatus) {
    const s = String(regulatoryStatus).trim();
    if (s.toUpperCase() === "IN FORCE" || s.toUpperCase() === "ACTIVE") {
      filter.$or = [{ status: "In Force" }, { regulatoryStatus: "ACTIVE" }];
    } else {
      filter.$or = [
        { status: new RegExp(`^${s}$`, "i") },
        { regulatoryStatus: new RegExp(`^${s}$`, "i") },
      ];
    }
  }
  if (affectedArea) filter.affectedAreas = affectedArea;
  if (industry) filter.industries = industry;
  if (tag) filter.tags = tag;

  // Text search
  if (search) {
    filter.$text = { $search: search };
  }

  const skip  = (page - 1) * limit;
  const total = await Regulation.countDocuments(filter);

  const sortOptions = search
    ? { score: { $meta: "textScore" }, effectiveDate: -1 }
    : sort === "oldest"
      ? { effectiveDate: 1, createdAt: 1 }
      : sort === "title"
        ? { title: 1 }
        : { effectiveDate: -1, createdAt: -1 };

  const regulations = await Regulation.find(filter)
    .skip(skip)
    .limit(limit)
    .sort(sortOptions)
    .lean();

  return {
    regulations,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// ─────────────────────────────────────────────────
//  Get Regulation by Code (Public)
// ─────────────────────────────────────────────────

/**
 * Fetches a single PUBLISHED regulation by its code.
 * Admins may optionally pass allowDraft=true.
 *
 * @param {string}  code
 * @param {boolean} [allowDraft=false]
 * @returns {Promise<object>}
 */
export const getRegulationByCode = async (code, allowDraft = false) => {
  const filter = { regulationCode: code.toUpperCase() };
  if (!allowDraft) {
    filter.publicationStatus = PUBLICATION_STATUS.PUBLISHED;
  }

  const regulation = await Regulation.findOne(filter).lean();
  if (!regulation) {
    throw new ApiError(404, `Regulation '${code}' not found.`);
  }

  return regulation;
};

// ─────────────────────────────────────────────────
//  Get Regulation by ID (Admin)
// ─────────────────────────────────────────────────

/**
 * Fetches any regulation by MongoDB ID — regardless of publication status.
 * Used by admin update/publish/archive flows.
 *
 * @param {string} id
 * @returns {Promise<object>}
 */
export const getRegulationById = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid regulation ID format.");
  }

  const regulation = await Regulation.findById(id).lean();
  if (!regulation) {
    throw new ApiError(404, "Regulation not found.");
  }

  return regulation;
};

// ─────────────────────────────────────────────────
//  Get Related Regulations (Public)
// ─────────────────────────────────────────────────

/**
 * Returns published regulations related to the given code.
 * Relationship determined by: jurisdiction, affectedAreas, tags, industries.
 * Pure MongoDB — no AI calls.
 *
 * @param {string} code
 * @param {number} [limit=5]
 * @returns {Promise<object[]>}
 */
export const getRelatedRegulations = async (code, limit = 5) => {
  const source = await Regulation.findOne({
    regulationCode:   code.toUpperCase(),
    publicationStatus: PUBLICATION_STATUS.PUBLISHED,
  }).lean();

  if (!source) {
    throw new ApiError(404, `Regulation '${code}' not found.`);
  }

  const filter = {
    _id:               { $ne: source._id },
    publicationStatus: PUBLICATION_STATUS.PUBLISHED,
    $or:               [],
  };

  if (source.jurisdiction) {
    filter.$or.push({ jurisdiction: source.jurisdiction });
  }
  if (source.affectedAreas?.length > 0) {
    filter.$or.push({ affectedAreas: { $in: source.affectedAreas } });
  }
  if (source.tags?.length > 0) {
    filter.$or.push({ tags: { $in: source.tags } });
  }
  if (source.industries?.length > 0) {
    filter.$or.push({ industries: { $in: source.industries } });
  }

  if (filter.$or.length === 0) {
    return [];
  }

  return Regulation.find(filter)
    .limit(limit)
    .sort({ effectiveDate: -1 })
    .lean();
};

// ─────────────────────────────────────────────────
//  Update Regulation (Admin)
// ─────────────────────────────────────────────────

/**
 * Updates an existing regulation.
 * If the regulation has been published at least once, increments version
 * and triggers a RAG re-index.
 *
 * @param {string} id
 * @param {object} data - Validated body
 * @returns {Promise<object>}
 */
export const updateRegulation = async (id, data) => {
  const existing = await Regulation.findById(id);
  if (!existing) {
    throw new ApiError(404, "Regulation not found.");
  }

  // Check code conflict if code changed
  if (data.regulationCode && data.regulationCode !== existing.regulationCode) {
    const conflict = await Regulation.findOne({
      regulationCode: data.regulationCode,
      _id:            { $ne: id },
    });
    if (conflict) {
      throw new ApiError(409, `Regulation code '${data.regulationCode}' is already in use.`);
    }
  }

  // Increment version if the record has been published (ensures RAG chunks are updated)
  const wasPublished = existing.publicationStatus === PUBLICATION_STATUS.PUBLISHED;
  const updatePayload = {
    ...data,
    ...(wasPublished ? { version: existing.version + 1 } : {}),
  };

  const updated = await Regulation.findByIdAndUpdate(
    id,
    { $set: updatePayload },
    { returnDocument: "after", runValidators: true }
  );

  // Trigger re-index if currently published
  if (wasPublished) {
    syncToRAG("reindex", id.toString());
  }

  return sanitize(updated);
};

// ─────────────────────────────────────────────────
//  Publish Regulation (Admin)
// ─────────────────────────────────────────────────

/**
 * Publishes a regulation record.
 * Enforces that source.name and source.url are present before publishing.
 * Triggers RAG indexing on first publish; re-index on subsequent publishes.
 *
 * @param {string} id
 * @returns {Promise<object>}
 */
export const publishRegulation = async (id) => {
  const existing = await Regulation.findById(id);
  if (!existing) {
    throw new ApiError(404, "Regulation not found.");
  }

  // Enforce source requirement before publication
  if (!existing.source?.name || !existing.source?.url) {
    throw new ApiError(
      422,
      "Cannot publish without a verifiable source. Please provide source.name and source.url."
    );
  }

  const isFirstPublish = existing.publicationStatus !== PUBLICATION_STATUS.PUBLISHED;

  const updated = await Regulation.findByIdAndUpdate(
    id,
    {
      $set: {
        publicationStatus: PUBLICATION_STATUS.PUBLISHED,
        ...(isFirstPublish ? {} : { version: existing.version + 1 }),
      },
    },
    { returnDocument: "after", runValidators: true }
  );

  // Trigger RAG sync — index on first publish, reindex on subsequent
  const action = isFirstPublish ? "index" : "reindex";
  syncToRAG(action, id.toString());

  return sanitize(updated);
};

// ─────────────────────────────────────────────────
//  Archive Regulation (Admin)
// ─────────────────────────────────────────────────

/**
 * Archives a regulation record.
 * Hides it from public view but preserves the MongoDB record.
 * Removes its vectors from ChromaDB.
 *
 * @param {string} id
 * @returns {Promise<object>}
 */
export const archiveRegulation = async (id) => {
  const existing = await Regulation.findById(id);
  if (!existing) {
    throw new ApiError(404, "Regulation not found.");
  }

  if (existing.publicationStatus === PUBLICATION_STATUS.ARCHIVED) {
    throw new ApiError(409, "Regulation is already archived.");
  }

  const updated = await Regulation.findByIdAndUpdate(
    id,
    { $set: { publicationStatus: PUBLICATION_STATUS.ARCHIVED } },
    { returnDocument: "after", runValidators: true }
  );

  // Remove from ChromaDB
  syncToRAG("delete", id.toString());

  return sanitize(updated);
};

// ─────────────────────────────────────────────────
//  Delete Regulation (Admin)
// ─────────────────────────────────────────────────

/**
 * Hard-deletes a regulation from MongoDB.
 * Prefers archiving; use only when the record must be fully removed.
 *
 * @param {string} id
 * @returns {Promise<void>}
 */
export const deleteRegulation = async (id) => {
  const deleted = await Regulation.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, "Regulation not found.");
  }

  // Remove from ChromaDB if it was indexed
  if (deleted.ragStatus === RAG_STATUS.INDEXED) {
    syncToRAG("delete", id.toString());
  }
};

// ─────────────────────────────────────────────────
//  Migrate to Phase 10 (Admin — idempotent)
// ─────────────────────────────────────────────────

/**
 * Migrates legacy regulation documents created under the old schema
 * (pre-Phase 10) to the new Phase 10 schema by setting default values
 * for required fields that didn't previously exist.
 *
 * Idempotent — safe to call multiple times.
 * Only touches documents where publicationStatus is missing/null.
 *
 * @returns {Promise<{ matched, modified }>}
 */
export const migrateToPhase10 = async () => {
  const result = await Regulation.updateMany(
    {
      // Target: docs where publicationStatus field doesn't exist (old schema)
      // OR is explicitly null/empty
      $or: [
        { publicationStatus: { $exists: false } },
        { publicationStatus: null },
        { publicationStatus: "" },
      ],
    },
    {
      $set: {
        publicationStatus: PUBLICATION_STATUS.PUBLISHED,
        ragStatus:         RAG_STATUS.NOT_REQUIRED,
        version:           1,
        requirements:      [],
        affectedAreas:     [],
        industries:        [],
        updates:           [],
      },
    }
  );

  console.log(`[Migration] Phase 10: matched=${result.matchedCount}, modified=${result.modifiedCount}`);

  return {
    matched:  result.matchedCount,
    modified: result.modifiedCount,
  };
};


