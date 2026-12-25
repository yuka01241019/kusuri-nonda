"use client";

import { DashboardSchedule } from "@/app/_types/dashboard/dashboard";
import { MedicationIcon } from "@/app/_components/MedicationIcon";
import ClockIcon from "@assets/icons/dashboard/clock.svg";
import CheckIcon from "@assets/icons/dashboard/check.svg";
import UncheckIcon from "@assets/icons/dashboard/uncheck.svg";
import { useState } from "react";
import { Popover } from "radix-ui";
import { FamilySelectPopover } from "./FamilySelectPopover";

type MedicationCheckItemProps = {
  schedule: DashboardSchedule;
  showBorder: boolean;
  selectedDate: string;
  petId: number;
  onSuccess: () => void;
};

export const MedicationCheckItem: React.FC<MedicationCheckItemProps> = ({
  schedule,
  showBorder,
  selectedDate,
  petId,
  onSuccess,
}) => {
  // 家族選択ポップオーバーの開閉状態を管理
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  // 服薬記録が存在する場合は服薬済みと判定する
  const isChecked = schedule.medicationRecord !== null;
  return (
    <div
      className={`py-3 ${showBorder ? "border-b-[1.25px] border-gray-300" : ""}`}
    >
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 mr-2">
          <ClockIcon />
          {schedule.time}
        </div>
        <MedicationIcon form={schedule.form} color={schedule.color} />
        {schedule.name}
        <div className="flex items-center gap-2 ml-auto shrink-0">
          {schedule.medicationRecord && (
            <div
              style={{
                backgroundColor: schedule.medicationRecord.family.color,
              }}
              className="rounded-full px-2 py-1"
            >
              {schedule.medicationRecord.family.name}
            </div>
          )}
          <Popover.Root
            open={isPopoverOpen}
            onOpenChange={setIsPopoverOpen}
            modal={true}
          >
            {isPopoverOpen && (
              <div className="fixed inset-0 z-[60] bg-black/20" />
            )}
            <Popover.Trigger asChild>
              <button
                type="button"
                className="shrink-0"
                aria-label={
                  isChecked ? "服薬チェックを取り消す" : "服薬を記録する"
                }
              >
                {isChecked ? <CheckIcon /> : <UncheckIcon />}
              </button>
            </Popover.Trigger>
            {isPopoverOpen && (
              <FamilySelectPopover
                onClose={() => setIsPopoverOpen(false)}
                selectedDate={selectedDate}
                petId={petId}
                schedule={schedule}
                onSuccess={onSuccess}
              />
            )}
          </Popover.Root>
        </div>
      </div>
    </div>
  );
};
