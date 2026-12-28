"use client";

import { Popover, RadioGroup, AlertDialog } from "radix-ui";
import { useFetch } from "@/app/_hooks/useFetch";
import { GetFamiliesResponse } from "@/app/_types/family/family";
import { useState, useId } from "react";
import { LoadingSpinner } from "@/app/_components/LoadingSpinner";
import Link from "next/link";
import { createMedicationRecord } from "../_lib/createMedicationRecord";
import { DashboardSchedule } from "@/app/_types/dashboard/dashboard";
import toast from "react-hot-toast";
import BackIcon from "@assets/icons/dashboard/back.svg";
import { deleteMedicationRecord } from "../_lib/deleteMedicationRecord";

type FamilySelectPopoverProps = {
  onClose: () => void;
  selectedDate: string;
  petId: number;
  schedule: DashboardSchedule;
  onSuccess: () => void;
};

export const FamilySelectPopover: React.FC<FamilySelectPopoverProps> = ({
  onClose,
  selectedDate,
  petId,
  schedule,
  onSuccess,
}) => {
  // 選択した家族メンバーのIDを管理
  const [selectedFamilyId, setSelectedFamilyId] = useState("");
  // 服薬記録の登録・削除処理中かどうかを管理
  const [isSubmitting, setIsSubmitting] = useState(false);
  // 服薬記録の取り消し確認ダイアログの開閉状態を管理
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const { data, isLoading, error } =
    useFetch<GetFamiliesResponse>(`/api/families/`);
  // ラジオボタンとラベルを紐付ける際のIDの重複を防ぐ
  const radioGroupId = useId();
  // 服薬記録の登録処理（OKボタンから直接呼び出す）
  const handlePost = async () => {
    // 家族が未選択、服薬記録が登録済み、または登録処理中の場合は処理を終了する
    if (
      selectedFamilyId === "" ||
      schedule.medicationRecord !== null ||
      isSubmitting
    )
      return;
    setIsSubmitting(true);
    const toastId = toast.loading("登録中です…");
    try {
      await createMedicationRecord({
        familyId: Number(selectedFamilyId),
        petId: petId,
        medicationId: schedule.medicationId,
        scheduledDate: selectedDate,
        medicationScheduleTimeId: schedule.medicationScheduleTimeId,
      });
      toast.success("服薬記録を登録しました！", {
        id: toastId,
      });
      // ダッシュボード情報を再取得する
      onSuccess();
      // ポップオーバーを閉じる
      onClose();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message, { id: toastId });
      } else {
        toast.error("予期せぬエラーが発生しました", { id: toastId });
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  // 服薬記録が存在する場合は服薬済みと判定する
  const isChecked = schedule.medicationRecord !== null;
  // 現在登録されている家族メンバー一覧
  const families = data?.families ?? [];
  // 服薬記録に登録されている担当家族メンバー
  const recordedFamily = schedule.medicationRecord?.family;
  // 服薬記録の担当家族が現在の家族一覧に存在しない場合は、表示用の配列に追加する
  const displayFamilies =
    recordedFamily &&
    !families.some((family) => family.id === recordedFamily.id)
      ? [...families, recordedFamily]
      : families;
  const handleDelete = async () => {
    // 削除対象の服薬記録が存在しない、処理中の場合は二重実行を防ぐために終了する
    if (schedule.medicationRecord === null || isSubmitting) return;
    setIsSubmitting(true);
    const toastId = toast.loading("取り消し中です…");
    try {
      await deleteMedicationRecord(schedule.medicationRecord.id);
      toast.success("服薬記録を取り消しました！", {
        id: toastId,
      });
      // ダッシュボード情報を再取得する
      onSuccess();
      // 確認ダイアログを閉じる
      setIsAlertDialogOpen(false);
      // ポップオーバーを閉じる
      onClose();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message, { id: toastId });
      } else {
        toast.error("予期せぬエラーが発生しました", { id: toastId });
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <>
      <Popover.Portal>
        <Popover.Content
          aria-label="服薬担当者の選択"
          side="bottom"
          align="end"
          sideOffset={5}
          className="relative text-small text-textMain z-[70] w-[180px] space-y-2 rounded-[16px] bg-white p-6 shadow-lg"
        >
          <Popover.Close
            aria-label="閉じる"
            className="absolute top-2 right-3 text-xl cursor-pointer"
          >
            ×
          </Popover.Close>
          {displayFamilies.length > 0 && (
            <div className="font-medium text-center">誰があげた？</div>
          )}
          {/* 未服薬の場合のみ家族一覧の取得中・取得失敗時の表示を行う */}
          {!isChecked && isLoading ? (
            <LoadingSpinner />
          ) : !isChecked && (error || !data) ? (
            <p>家族メンバーの取得に失敗しました。</p>
          ) : displayFamilies.length === 0 ? (
            <div className="flex flex-col items-center gap-7 pt-3 pb-10">
              <p className="text-center font-medium">
                まだ家族が登録されていません。
              </p>
              <Link
                href="/families"
                onClick={onClose}
                className="w-full rounded-full py-1 text-center font-medium text-white bg-submitBtn"
              >
                メンバー登録
              </Link>
            </div>
          ) : (
            <>
              <RadioGroup.Root
                // 服薬済みの場合は登録済みの家族ID、未服薬の場合は選択中の家族IDを使用する
                value={
                  isChecked
                    ? String(schedule.medicationRecord?.family.id)
                    : selectedFamilyId
                }
                onValueChange={setSelectedFamilyId}
                disabled={isChecked}
                className="flex flex-col gap-2"
              >
                {displayFamilies.map((family) => (
                  <div key={family.id} className="flex items-center gap-2">
                    <RadioGroup.Item
                      id={`${radioGroupId}-${family.id}`}
                      value={String(family.id)}
                      className="w-4 h-4 rounded-full border border-gray-400 shrink-0 cursor-pointer data-[state=checked]:bg-darkPink data-[state=checked]:border-transparent"
                    >
                      <RadioGroup.Indicator className="flex items-center justify-center w-full h-full">
                        <span className="w-[6px] h-[10px] border-r-2 border-b-2 border-white rotate-45 -translate-y-[1px]" />
                      </RadioGroup.Indicator>
                    </RadioGroup.Item>
                    <label
                      htmlFor={`${radioGroupId}-${family.id}`}
                      className="cursor-pointer"
                    >
                      {family.name}
                    </label>
                  </div>
                ))}
              </RadioGroup.Root>
              {/* 服薬状態に応じて登録ボタンと取り消しボタンを切り替える */}
              {isChecked ? (
                <button
                  type="button"
                  onClick={() => setIsAlertDialogOpen(true)}
                  className="w-full flex items-center justify-center gap-1 underline text-gray-500 cursor-pointer text-[12px] whitespace-nowrap"
                >
                  <BackIcon className="shrink-0" />
                  服薬記録を取り消す
                </button>
              ) : (
                <button
                  type="button"
                  disabled={selectedFamilyId === "" || isSubmitting}
                  className="w-full rounded-full py-1 font-medium text-white bg-submitBtn disabled:bg-gray-300 disabled:cursor-not-allowed"
                  onClick={handlePost}
                >
                  OK
                </button>
              )}
            </>
          )}
        </Popover.Content>
      </Popover.Portal>
      <AlertDialog.Root
        open={isAlertDialogOpen}
        onOpenChange={setIsAlertDialogOpen}
      >
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 z-[80] bg-black/20" />
          <AlertDialog.Content
            // Escキーによる閉じる操作を防ぐ
            onEscapeKeyDown={(e) => {
              if (isSubmitting) {
                e.preventDefault();
              }
            }}
            className="text-small fixed left-1/2 top-1/2 z-[90] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-[16px] bg-white p-6 shadow-lg"
          >
            <AlertDialog.Title>服薬記録を取り消しますか？</AlertDialog.Title>
            <AlertDialog.Description className="mt-3 text-center">
              登録した服薬記録が削除され、未服薬の状態に戻ります。
            </AlertDialog.Description>
            <div className="mt-6 flex justify-center gap-4">
              <AlertDialog.Cancel
                disabled={isSubmitting}
                className="rounded-lg bg-gray-200 px-4 py-2 hover:opacity-80 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                キャンセル
              </AlertDialog.Cancel>
              <AlertDialog.Action
                onClick={(e) => {
                  e.preventDefault();
                  handleDelete();
                }}
                disabled={isSubmitting}
                className="rounded-lg bg-red-400 px-4 py-2 text-white hover:opacity-80 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                取り消す
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  );
};
