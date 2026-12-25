"use client";

import { Popover, RadioGroup } from "radix-ui";
import { useFetch } from "@/app/_hooks/useFetch";
import { GetFamiliesResponse } from "@/app/_types/family/family";
import { useState, useId } from "react";
import { LoadingSpinner } from "@/app/_components/LoadingSpinner";
import Link from "next/link";
import { createMedicationRecord } from "../_lib/createMedicationRecord";
import { DashboardSchedule } from "@/app/_types/dashboard/dashboard";
import toast from "react-hot-toast";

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
  // 服薬記録の登録処理中かどうかを管理
  const [isSubmitting, setIsSubmitting] = useState(false);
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
  return (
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
        {data && data.families.length > 0 && (
          <div className="font-medium text-center">誰があげた？</div>
        )}
        {isLoading ? (
          <LoadingSpinner />
        ) : error || !data ? (
          <p>家族メンバーの取得に失敗しました。</p>
        ) : data.families.length === 0 ? (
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
              value={selectedFamilyId}
              onValueChange={setSelectedFamilyId}
              className="flex flex-col gap-2"
            >
              {data.families.map((family) => (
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
            {/* 家族が未選択、または登録処理中の場合は押せないようにする */}
            <button
              type="button"
              disabled={selectedFamilyId === "" || isSubmitting}
              className="w-full rounded-full py-1 font-medium text-white bg-submitBtn disabled:bg-gray-300 disabled:cursor-not-allowed"
              onClick={handlePost}
            >
              OK
            </button>
          </>
        )}
      </Popover.Content>
    </Popover.Portal>
  );
};
