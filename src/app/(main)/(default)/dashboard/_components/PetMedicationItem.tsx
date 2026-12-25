"use client";

import { DashboardPet } from "@/app/_types/dashboard/dashboard";
import { useStorageImage } from "@/app/_hooks/useStorageImage";
import Image from "next/image";
import NoImageIcon from "@assets/icons/no-image.svg";
import { MedicationCheckItem } from "./MedicationCheckItem";

type PetMedicationItemProps = {
  pet: DashboardPet;
  // 何月何日の服薬記録を登録するか(記録用)
  selectedDate: string;
  // 服薬記録の登録成功後にダッシュボード情報を再取得する
  onSuccess: () => void;
};

export const PetMedicationItem: React.FC<PetMedicationItemProps> = ({
  pet,
  selectedDate,
  onSuccess,
}) => {
  // 画像URLを取得
  const imageUrl = useStorageImage("pet-imageurl", pet.imagePath);
  return (
    <div className="w-full max-w-[350px] sm:max-w-[390px] md:max-w-[400px] lg:max-w-[420px] bg-white rounded-[16px] px-4 py-6 sm:px-6 sm:py-8 md:px-8 md:py-10 lg:px-8 lg:py-10">
      <div className="flex items-center gap-4">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={`${pet.name}の写真`}
            width={85}
            height={85}
            // Blob URLはNext.jsの画像最適化を行わず、そのまま表示する
            unoptimized
            className="w-[85px] h-[85px] object-cover rounded-full shrink-0"
          />
        ) : (
          <NoImageIcon className="w-[85px] h-[85px] shrink-0" />
        )}
        <div className="font-medium">{pet.name}</div>
      </div>
      <div className="my-[10px]">
        {pet.schedules.map((schedule, index) => {
          // 次の服薬予定を取得する（最後の服薬予定の場合はundefined）
          const nextSchedule = pet.schedules[index + 1];
          // 次の服薬予定が存在し、現在と服薬時刻が異なる場合のみ区切り線を表示する
          const showBorder =
            nextSchedule !== undefined && schedule.time !== nextSchedule.time;
          return (
            <MedicationCheckItem
              // 同じ薬を複数の時刻に服用する場合や、同じ時刻に複数の薬を服用する場合があるため、2つのIDを組み合わせてkeyの重複を防ぐ
              key={`${schedule.medicationScheduleTimeId}-${schedule.medicationId}`}
              schedule={schedule}
              showBorder={showBorder}
              selectedDate={selectedDate}
              petId={pet.id}
              onSuccess={onSuccess}
            />
          );
        })}
      </div>
    </div>
  );
};
