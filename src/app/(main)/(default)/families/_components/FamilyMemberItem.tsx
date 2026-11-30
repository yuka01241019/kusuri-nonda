"use client";

import { Family } from "@/app/_types/family/family";
import EditIcon from "@assets/icons/edit.svg";
import TrashIcon from "@assets/icons/trash.svg";
import { useState } from "react";
import toast from "react-hot-toast";
import { deleteFamily } from "../_lib/deleteFamily";
import { AlertDialog } from "radix-ui";

type FamilyMemberItemProps = {
  family: Family;
  isLast: boolean;
  onEdit: (family: Family) => void;
  onDelete: () => void;
};

export const FamilyMemberItem: React.FC<FamilyMemberItemProps> = ({
  family,
  isLast,
  onEdit,
  onDelete,
}) => {
  // 削除確認ダイアログの開閉状態を管理
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const handleDelete = async () => {
    const toastId = toast.loading("削除中です…");
    try {
      await deleteFamily(family.id);
      onDelete();
      toast.success("家族を削除しました！", { id: toastId });
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message, { id: toastId });
      } else {
        toast.error("予期せぬエラーが発生しました", { id: toastId });
      }
    }
  };
  return (
    <div
      className={`pb-5 pt-2 ${isLast ? "" : "border-b-[1.25px] border-gray-300 "}`}
    >
      <div className="flex items-center gap-2.5">
        <div
          className="rounded-full w-9 h-9 shrink-0"
          style={{ backgroundColor: family.color }}
        />
        {family.name}
        <div className="ml-auto gap-1 flex items-center">
          <button
            type="button"
            aria-label={`${family.name}を編集する`}
            onClick={() => onEdit(family)}
            className="rounded-full p-2 hover:bg-lightPink"
          >
            <EditIcon className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsDeleteDialogOpen(true);
            }}
            aria-label={`${family.name}を削除する`}
            className="rounded-full p-2 hover:bg-lightPink"
          >
            <TrashIcon className="w-6 h-6" />
          </button>
          <AlertDialog.Root
            open={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}
          >
            <AlertDialog.Portal>
              <AlertDialog.Overlay className="fixed inset-0 z-[80] bg-black/20" />
              <AlertDialog.Content className="text-small fixed left-1/2 top-1/2 z-[90] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-[16px] bg-white p-6 shadow-lg">
                <AlertDialog.Title>
                  {family.name}を削除しますか？
                </AlertDialog.Title>
                <div className="mt-6 flex justify-center gap-4">
                  <AlertDialog.Cancel className="rounded-lg bg-gray-200 px-4 py-2 hover:opacity-80">
                    キャンセル
                  </AlertDialog.Cancel>
                  <AlertDialog.Action
                    onClick={handleDelete}
                    className="rounded-lg bg-red-400 px-4 py-2 text-white hover:opacity-80"
                  >
                    削除する
                  </AlertDialog.Action>
                </div>
              </AlertDialog.Content>
            </AlertDialog.Portal>
          </AlertDialog.Root>
        </div>
      </div>
    </div>
  );
};
