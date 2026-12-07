import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/_lib/prisma";
import { handleApiError } from "@/utils/handleApiError";
import { supabase } from "@/utils/supabase";
import { DayType, Weekday } from "@prisma/client";
import { PostMedicationScheduleResponse } from "@/app/_types/schedule/schedule";
import { createMedicationScheduleSchema } from "../../_schemas/schedule/scheduleSchema";

export type CreateMedicationScheduleRequest = {
  petId: number;
  medicationId: number;
  dayType: DayType;
  weekdays: Weekday[];
  times: string[];
};

// 薬スケジュール新規登録API
export const POST = async (request: NextRequest) => {
  const token = request.headers.get("Authorization") ?? "";
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) {
    return NextResponse.json(
      { message: "認証に失敗しました" },
      { status: 401 },
    );
  }
  try {
    const dbUser = await prisma.user.findUnique({
      where: { supabaseUserId: data.user.id },
    });
    if (!dbUser) {
      return NextResponse.json(
        { message: "ユーザーが見つかりません" },
        { status: 400 },
      );
    }
    const body = await request.json();
    const result = createMedicationScheduleSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { message: "入力内容が正しくありません" },
        { status: 400 },
      );
    }
    // Zodでバリデーション済みのデータを取り出す
    const { petId, medicationId, dayType, weekdays, times } = result.data;
    // 指定されたペットがログインユーザーのものか確認
    const pet = await prisma.pet.findFirst({
      where: { id: petId, userId: dbUser.id, deletedAt: null },
    });
    if (!pet) {
      return NextResponse.json(
        { message: "ペットが見つかりません" },
        { status: 400 },
      );
    }
    // 指定された薬がログインユーザーのものか確認
    const medication = await prisma.medication.findFirst({
      where: { id: medicationId, userId: dbUser.id, deletedAt: null },
    });
    if (!medication) {
      return NextResponse.json(
        { message: "薬が見つかりません" },
        { status: 400 },
      );
    }
    // 現在日時を取得
    const now = new Date();
    // 同じペット・薬の既存スケジュールを取得
    const existingSchedules = await prisma.medicationSchedule.findMany({
      where: {
        petId,
        OR: [{ effectiveUntil: null }, { effectiveUntil: { gt: now } }],
        medicationScheduleLinks: { some: { medicationId } },
      },
      include: { medicationScheduleTimes: true },
    });
    // 重複しているスケジュールが存在するか確認
    const hasOverlappingSchedule = existingSchedules.some((schedule) => {
      // 曜日の重複チェック
      const hasOverlappingDays =
        schedule.dayType === DayType.DAILY ||
        dayType === DayType.DAILY ||
        schedule.weekdays.some((day) => weekdays.includes(day));
      // 時間の重複チェック
      const hasOverlappingTimes = schedule.medicationScheduleTimes.some(
        (scheduleTime) => times.includes(scheduleTime.time),
      );
      return hasOverlappingDays && hasOverlappingTimes;
    });
    if (hasOverlappingSchedule) {
      return NextResponse.json(
        { message: "服薬スケジュールが重複しています" },
        { status: 409 },
      );
    }
    // timesをPrismaに渡せる形に変換
    const scheduleTimes = times.map((time) => {
      return { time };
    });
    const medicationSchedule = await prisma.medicationSchedule.create({
      data: {
        petId,
        dayType,
        weekdays,
        effectiveFrom: new Date(),
        effectiveUntil: null,
        medicationScheduleTimes: { create: scheduleTimes },
        medicationScheduleLinks: { create: { medicationId } },
      },
      select: { id: true, petId: true, dayType: true, weekdays: true },
    });
    return NextResponse.json<PostMedicationScheduleResponse>(
      { message: "服薬スケジュールを登録しました", medicationSchedule },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};
