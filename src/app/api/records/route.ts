import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/_lib/prisma";
import { handleApiError } from "@/utils/handleApiError";
import { supabase } from "@/utils/supabase";
import { medicationRecordSchema } from "@/app/_schemas/record/medicationRecordSchema";
import { dayjs } from "@/app/_lib/dayjs";
import { Weekday } from "@prisma/client";
import { PostMedicationRecordResponse } from "@/app/_types/record/record";

export type CreateMedicationRecordRequest = {
  familyId: number;
  petId: number;
  medicationId: number;
  scheduledDate: string;
  medicationScheduleTimeId: number;
};

// 服薬記録登録API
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
    const body: CreateMedicationRecordRequest = await request.json();
    const result = medicationRecordSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { message: "入力内容が正しくありません" },
        { status: 400 },
      );
    }
    // Zodでバリデーション済みのデータを取り出す
    const {
      petId,
      familyId,
      medicationId,
      medicationScheduleTimeId,
      scheduledDate,
    } = result.data;
    const pet = await prisma.pet.findFirst({
      where: { id: petId, userId: dbUser.id },
    });
    if (!pet) {
      return NextResponse.json(
        { message: "ペットが見つかりません" },
        { status: 400 },
      );
    }
    const family = await prisma.family.findFirst({
      where: { id: familyId, userId: dbUser.id, deletedAt: null },
    });
    if (!family) {
      return NextResponse.json(
        { message: "家族が見つかりません" },
        { status: 400 },
      );
    }
    // 指定された薬がログインユーザーのものか確認
    const medication = await prisma.medication.findFirst({
      where: { id: medicationId, userId: dbUser.id },
    });
    if (!medication) {
      return NextResponse.json(
        { message: "薬が見つかりません" },
        { status: 400 },
      );
    }
    const scheduleTime = await prisma.medicationScheduleTime.findFirst({
      where: {
        id: medicationScheduleTimeId,
        medicationSchedule: {
          petId: petId,
          medicationScheduleLinks: { some: { medicationId: medicationId } },
        },
      },
      // 服薬予定日時の有効性チェックに必要な情報を取得
      include: {
        medicationSchedule: {
          select: {
            dayType: true,
            weekdays: true,
            effectiveFrom: true,
            effectiveUntil: true,
          },
        },
      },
    });
    if (!scheduleTime) {
      return NextResponse.json(
        { message: "スケジュールが見つかりません" },
        { status: 400 },
      );
    }
    // 指定日と服薬時間を組み合わせてDate型に変換
    const scheduledAt = dayjs
      .tz(`${scheduledDate} ${scheduleTime.time}`)
      .toDate();
    // 服薬予定日時が有効開始日時よりも前の場合にエラーを返す
    if (scheduledAt < scheduleTime.medicationSchedule.effectiveFrom) {
      return NextResponse.json(
        { message: "服薬予定日時がスケジュールの有効開始前です" },
        { status: 400 },
      );
    }
    // 有効終了日時が設定されており、服薬予定日時が有効終了日時以降の場合はエラー
    if (
      scheduleTime.medicationSchedule.effectiveUntil !== null &&
      scheduledAt >= scheduleTime.medicationSchedule.effectiveUntil
    ) {
      return NextResponse.json(
        { message: "服薬予定日時がスケジュールの有効期間外です" },
        { status: 400 },
      );
    }
    // ペットが削除されており、服薬予定日時が削除日時以降の場合はエラー
    if (pet.deletedAt !== null && scheduledAt >= pet.deletedAt) {
      return NextResponse.json(
        { message: "服薬予定日時がペットの削除日時以降です" },
        { status: 400 },
      );
    }
    // 薬が削除されており、服薬予定日時が削除日時以降の場合はエラー
    if (medication.deletedAt !== null && scheduledAt >= medication.deletedAt) {
      return NextResponse.json(
        { message: "服薬予定日時が薬の削除日時以降です" },
        { status: 400 },
      );
    }
    // 指定日の曜日を数値（0〜6）で取得
    const dayIndex = dayjs.tz(scheduledDate).day();
    // Day.jsの曜日番号に対応するPrismaのWeekday型の配列を定義
    const weekdays: Weekday[] = [
      "SUN",
      "MON",
      "TUE",
      "WED",
      "THU",
      "FRI",
      "SAT",
    ];

    // 指定日の曜日をPrismaのWeekday型に変換
    const selectedWeekday = weekdays[dayIndex];
    // 曜日指定のスケジュールで、指定日が服薬曜日に含まれていない場合はエラー
    if (
      scheduleTime.medicationSchedule.dayType === "WEEKLY" &&
      !scheduleTime.medicationSchedule.weekdays.includes(selectedWeekday)
    ) {
      return NextResponse.json(
        { message: "指定日は服薬対象の曜日ではありません" },
        { status: 400 },
      );
    }
    // 服薬予定日をDBの検索・登録に使用するDate型に変換
    const recordDate = dayjs.utc(scheduledDate).toDate();
    // 同じ服薬予定に対する服薬記録が存在するか確認
    const existingRecord = await prisma.medicationRecord.findFirst({
      where: {
        medicationId,
        medicationScheduleTimeId,
        scheduledDate: recordDate,
      },
      select: { id: true },
    });
    // すでに服薬記録が登録されている場合はエラー
    if (existingRecord) {
      return NextResponse.json(
        { message: "すでに服薬記録が登録されています" },
        { status: 400 },
      );
    }
    // 服薬記録を登録
    const medicationRecord = await prisma.medicationRecord.create({
      data: {
        familyId,
        medicationId,
        petId,
        medicationScheduleTimeId,
        scheduledDate: recordDate,
      },
      select: {
        id: true,
        family: { select: { id: true, name: true, color: true } },
      },
    });
    return NextResponse.json<PostMedicationRecordResponse>(medicationRecord, {
      status: 200,
    });
  } catch (error) {
    return handleApiError(error);
  }
};
