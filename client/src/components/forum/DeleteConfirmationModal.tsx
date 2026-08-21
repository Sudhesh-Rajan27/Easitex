import React from "react";
import { useForumStore } from "../../context/useForumStore";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { AlertTriangle } from "lucide-react";

export const DeleteConfirmationModal: React.FC = () => {
  const { deleteModal, closeDeleteModal, deletePost, deleteComment, isSubmitting } =
    useForumStore();

  if (!deleteModal?.isOpen) return null;

  const isPost = deleteModal.targetType === "POST";

  const handleConfirm = async () => {
    if (isPost) {
      await deletePost(deleteModal.targetId);
    } else {
      await deleteComment(deleteModal.targetId);
    }
  };

  return (
    <Modal
      isOpen={deleteModal.isOpen}
      onClose={closeDeleteModal}
      title={`Delete ${isPost ? "Discussion" : "Comment"}`}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3.5 bg-rose-50 border border-rose-200 rounded-[var(--r)] text-xs text-rose-900">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-rose-950">
              Are you sure you want to delete this {isPost ? "discussion topic" : "comment"}?
            </p>
            <p className="text-rose-800 leading-relaxed">
              This action cannot be undone and will remove the content from community feeds.
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-[var(--border-dk)] flex items-center justify-end gap-2">
          <Button
            variant="secondary"
            onClick={closeDeleteModal}
            disabled={isSubmitting}
            className="!py-2 !px-3 text-xs"
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirm}
            isLoading={isSubmitting}
            className="!py-2 !px-3 text-xs"
          >
            Confirm Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
};
