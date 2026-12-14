import { z } from "zod";
import { dayjs } from "@/app/_lib/dayjs";

// 安全な整数の範囲内にある、0より大きい数値だけ許可する
const positiveIntegerSchema = z.number().int().safe().positive();

export const medicationRecordSchema = z.object({
  familyId: positiveIntegerSchema,
  petId: positiveIntegerSchema,
  medicationId: positiveIntegerSchema,
  scheduledDate: z
    .string()
    .refine((date) => dayjs(date, "YYYY-MM-DD", true).isValid(), {
      message: "日付はYYYY-MM-DD形式で正しい日付を指定してください",
    }),
  medicationScheduleTimeId: positiveIntegerSchema,
});
