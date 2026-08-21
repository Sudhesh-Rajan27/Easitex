import React, { useState, useEffect } from "react";
import { useForumStore } from "../../context/useForumStore";
import type { ForumCategory } from "../../services/forumService";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Card } from "../ui/Card";
import { CATEGORY_OPTIONS } from "./CategoryFilter";
import { ArrowLeft, Tag, MessageSquarePlus, AlertCircle } from "lucide-react";

export const CreateDiscussionModal: React.FC = () => {
  const {
    createPost,
    updatePost,
    editingPost,
    isSubmitting,
    error,
    clearError,
    setActiveTab,
  } = useForumStore();

  const isEdit = Boolean(editingPost);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<ForumCategory>("GENERAL");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (editingPost) {
      setTitle(editingPost.title);
      setContent(editingPost.content);
      setCategory(editingPost.category);
      setTags(editingPost.tags || []);
    } else {
      setTitle("");
      setContent("");
      setCategory("GENERAL");
      setTags([]);
    }
  }, [editingPost]);

  useEffect(() => {
    if (validationError) {
      const timer = setTimeout(() => setValidationError(null), 15000);
      return () => clearTimeout(timer);
    }
  }, [validationError]);

  const handleAddTag = () => {
    const trimmed = tagInput.trim().replace(/^#/, "");
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    clearError();

    if (title.trim().length < 3) {
      setValidationError("Title must be at least 3 characters long.");
      return;
    }
    if (content.trim().length < 10) {
      setValidationError("Content must be at least 10 characters long.");
      return;
    }

    try {
      if (isEdit && editingPost) {
        await updatePost(editingPost._id, {
          title: title.trim(),
          content: content.trim(),
          category,
          tags,
        });
      } else {
        await createPost({
          title: title.trim(),
          content: content.trim(),
          category,
          tags,
        });
      }
    } catch {
      // Error handled by store
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header Back Link */}
      <button
        onClick={() => setActiveTab(isEdit ? "detail" : "feed")}
        className="inline-flex items-center gap-1.5 text-xs text-[#5a6e5c] hover:text-[var(--ink)] font-medium transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to {isEdit ? "Discussion" : "Discussions"}</span>
      </button>

      <Card className="p-6 sm:p-8 space-y-6 border border-[var(--border-dk)] shadow-sm bg-white">
        <div className="flex items-center gap-3 pb-4 border-b border-[var(--border-dk)]">
          <div className="w-10 h-10 rounded-[var(--r-lg)] bg-[var(--ink)] text-[var(--gold)] flex items-center justify-center shrink-0">
            <MessageSquarePlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif-display text-xl text-[var(--ink)]">
              {isEdit ? "Edit Discussion" : "Create a Discussion"}
            </h2>
            <p className="text-xs text-[#5a6e5c]">
              {isEdit
                ? "Update your discussion topic and details."
                : "Ask a sustainability question or share insights with the EasiTex community."}
            </p>
          </div>
        </div>

        {(validationError || error) && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-[var(--r)] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{validationError || error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--ink)] font-sans-ui">
              Discussion Title *
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. How to prepare for EU ESPR textile regulations 2026?"
              required
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--ink)] font-sans-ui">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ForumCategory)}
              className="w-full px-3 py-2.5 bg-white border border-[var(--border-dk)] focus:border-[var(--gold)] rounded-[var(--r)] text-xs text-[var(--ink)] font-sans-ui cursor-pointer"
            >
              {CATEGORY_OPTIONS.filter((c) => c.value !== "ALL").map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Content */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--ink)] font-sans-ui">
              Content / Details *
            </label>
            <textarea
              rows={8}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Provide background context, specific questions, or relevant experience..."
              required
              className="w-full px-4 py-3 bg-white border border-[var(--border-dk)] focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/20 rounded-[var(--r-lg)] text-xs text-[var(--ink)] font-sans-ui leading-relaxed resize-y placeholder:text-[#8a9e8c]"
            />
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--ink)] font-sans-ui">
              Tags (Optional)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Type tag (e.g. ESPR, GOTS, DPP) and press Enter"
                className="flex-1 px-3 py-2 bg-white border border-[var(--border-dk)] focus:border-[var(--gold)] rounded-[var(--r)] text-xs text-[var(--ink)]"
              />
              <Button
                type="button"
                variant="secondary"
                onClick={handleAddTag}
                className="!py-2 !px-3 text-xs"
              >
                Add Tag
              </Button>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {tags.map((t, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--cream)] border border-[var(--border-dk)] text-xs text-[var(--ink)] font-medium"
                  >
                    <Tag className="w-3 h-3 text-[var(--gold)]" />
                    <span>#{t}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(t)}
                      className="text-[#5a6e5c] hover:text-rose-600 text-xs font-bold cursor-pointer ml-1"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-[var(--border-dk)] flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setActiveTab(isEdit ? "detail" : "feed")}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {isEdit ? "Update Discussion" : "Create Discussion"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
