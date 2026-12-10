import { DayType, Weekday, Prisma } from "@prisma/client";

// 服薬時間のリレーションを含む服薬スケジュールの型
type MedicationScheduleWithTimes = Prisma.MedicationScheduleGetPayload<{
  include: {
    medicationScheduleTimes: true;
  };
}>;

// 重複しているスケジュールが存在するか確認
export const hasOverlappingSchedule = (
  existingSchedules: MedicationScheduleWithTimes[],
  dayType: DayType,
  weekdays: Weekday[],
  times: string[],
) => {
  return existingSchedules.some((existing) => {
    // 曜日の重複チェック
    const hasOverlappingDays =
      existing.dayType === DayType.DAILY ||
      dayType === DayType.DAILY ||
      existing.weekdays.some((day) => weekdays.includes(day));
    // 時間の重複チェック
    const hasOverlappingTimes = existing.medicationScheduleTimes.some(
      (scheduleTime) => times.includes(scheduleTime.time),
    );
    return hasOverlappingDays && hasOverlappingTimes;
  });
};
