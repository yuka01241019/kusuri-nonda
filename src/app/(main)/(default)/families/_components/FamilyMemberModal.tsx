"use client";

import { Dialog } from "radix-ui";
import PawIcon from "@assets/icons/paw.svg";
import { FamilyMemberForm } from "./FamilyMemberForm";
import { Family } from "@/app/_types/family/family";

type FamilyMemberModalProps = {
  isOpen: boolean;
  onSuccess: () => void;
  onClose: () => void;
  // 編集時
  family: Family | null;
};

export const FamilyMemberModal: React.FC<FamilyMemberModalProps> = ({
  isOpen,
  onSuccess,
  onClose,
  family,
}) => {
  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/20" />
        {/* 外側クリックで閉じないように制限 */}
        <Dialog.Content
          onPointerDownOutside={(e) => e.preventDefault()}
          className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[90]
          w-[95%] max-w-[370px] px-[34px]
            bg-white rounded-[16px] py-6 shadow-lg
            text-small text-textMain"
        >
          <Dialog.Close
            aria-label="閉じる"
            className="absolute top-4 right-4 text-xl cursor-pointer"
          >
            ×
          </Dialog.Close>
          <Dialog.Title
            className="text-heading1 text-center font-bold mb-6
            flex flex-row items-center justify-center gap-2"
          >
            <PawIcon
              className="text-darkPink w-[31px] h-[31px]"
              aria-hidden="true"
            />
            {family ? "メンバーを編集" : "メンバーを追加"}
          </Dialog.Title>
          {family ? (
            <FamilyMemberForm
              mode="edit"
              onSuccess={onSuccess}
              family={family}
            />
          ) : (
            <FamilyMemberForm mode="create" onSuccess={onSuccess} />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
