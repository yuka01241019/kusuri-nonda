"use client";

import { DashboardSchedule } from "@/app/_types/dashboard/dashboard";
import { MedicationIcon } from "@/app/_components/MedicationIcon";
import ClockIcon from "@assets/icons/dashboard/clock.svg";

type MedicationCheckItemProps = {
  schedule: DashboardSchedule;
  showBorder: boolean;
};

export const MedicationCheckItem: React.FC<MedicationCheckItemProps> = ({
  schedule,
  showBorder,
}) => {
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
      </div>
    </div>
  );
};
