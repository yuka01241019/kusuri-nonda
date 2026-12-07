import { prisma } from "@/app/_lib/prisma";
import {
  DeleteMedicationScheduleResponse,
  GetMedicationScheduleResponse,
  PutMedicationScheduleResponse,
} from "@/app/_types/schedule/schedule";
import { handleApiError } from "@/utils/handleApiError";
import { supabase } from "@/utils/supabase";
import { NextRequest, NextResponse } from "next/server";
import { updateMedicationScheduleSchema } from "@/app/_schemas/schedule/scheduleSchema";
import { DayType, Weekday } from "@prisma/client";

export type UpdateMedicationScheduleRequest = {
  medicationId: number;
  dayType: DayType;
  weekdays: Weekday[];
  times: string[];
};

// 薬服用スケジュール個別削除API
export const DELETE = async (
  request: NextRequest,
  { params }: { params: { id: string; scheduleId: string } },
) => {
  const { id, scheduleId: scheduleIdParam } = params;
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
        {
          message: "ユーザーが見つかりません",
        },
        { status: 400 },
      );
    }
    const petId = Number(id);
    const scheduleId = Number(scheduleIdParam);
    if (!Number.isSafeInteger(petId) || petId <= 0) {
      return NextResponse.json(
        { message: "ペットIDが正しくありません" },
        { status: 400 },
      );
    }
    if (!Number.isSafeInteger(scheduleId) || scheduleId <= 0) {
      return NextResponse.json(
        { message: "スケジュールIDが正しくありません" },
        { status: 400 },
      );
    }
    // 現在日時を取得
    const now = new Date();
    const result = await prisma.medicationSchedule.findFirst({
      where: {
        id: scheduleId,
        petId: petId,
        effectiveUntil: null,
        effectiveFrom: { lte: now },
        medicationScheduleLinks: { some: { medication: { deletedAt: null } } },
        pet: { userId: dbUser.id, deletedAt: null },
      },
    });
    if (!result) {
      return NextResponse.json(
        { message: "スケジュールが見つかりません" },
        { status: 404 },
      );
    }
    await prisma.medicationSchedule.update({
      where: {
        id: scheduleId,
        petId: petId,
        effectiveFrom: { lte: now },
        effectiveUntil: null,
        medicationScheduleLinks: { some: { medication: { deletedAt: null } } },
        pet: { userId: dbUser.id, deletedAt: null },
      },
      data: { effectiveUntil: now },
    });
    return NextResponse.json<DeleteMedicationScheduleResponse>(
      { message: "スケジュールを削除しました" },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};

// 服薬スケジュール個別取得API
export const GET = async (
  request: NextRequest,
  { params }: { params: { id: string; scheduleId: string } },
) => {
  const { id, scheduleId: scheduleIdParam } = params;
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
        {
          message: "ユーザーが見つかりません",
        },
        { status: 400 },
      );
    }
    const petId = Number(id);
    const scheduleId = Number(scheduleIdParam);
    if (!Number.isSafeInteger(petId) || petId <= 0) {
      return NextResponse.json(
        { message: "ペットIDが正しくありません" },
        { status: 400 },
      );
    }
    if (!Number.isSafeInteger(scheduleId) || scheduleId <= 0) {
      return NextResponse.json(
        { message: "スケジュールIDが正しくありません" },
        { status: 400 },
      );
    }
    // 現在日時を取得
    const now = new Date();
    const schedule = await prisma.medicationSchedule.findFirst({
      where: {
        id: scheduleId,
        petId: petId,
        effectiveFrom: { lte: now },
        OR: [{ effectiveUntil: null }, { effectiveUntil: { gt: now } }],
        medicationScheduleLinks: { some: { medication: { deletedAt: null } } },
        pet: { userId: dbUser.id, deletedAt: null },
      },
      select: {
        id: true,
        dayType: true,
        weekdays: true,
        medicationScheduleLinks: {
          where: { medication: { deletedAt: null } },
          select: { medication: { select: { id: true, name: true } } },
        },
        medicationScheduleTimes: { select: { time: true } },
      },
    });
    if (!schedule) {
      return NextResponse.json(
        { message: "服薬スケジュールが見つかりません" },
        { status: 404 },
      );
    }
    return NextResponse.json<GetMedicationScheduleResponse>(
      { message: "服薬スケジュールを取得しました", schedule },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};

// 服薬スケジュール個別編集API
export const PUT = async (
  request: NextRequest,
  { params }: { params: { id: string; scheduleId: string } },
) => {
  const { id, scheduleId: scheduleIdParam } = params;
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
        {
          message: "ユーザーが見つかりません",
        },
        { status: 400 },
      );
    }
    const petId = Number(id);
    const scheduleId = Number(scheduleIdParam);
    if (!Number.isSafeInteger(petId) || petId <= 0) {
      return NextResponse.json(
        { message: "ペットIDが正しくありません" },
        { status: 400 },
      );
    }
    if (!Number.isSafeInteger(scheduleId) || scheduleId <= 0) {
      return NextResponse.json(
        { message: "スケジュールIDが正しくありません" },
        { status: 400 },
      );
    }
    const body = await request.json();
    const result = updateMedicationScheduleSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { message: "入力内容が正しくありません" },
        { status: 400 },
      );
    }
    const { medicationId, dayType, weekdays, times } = result.data;
    // 現在日時を取得
    const now = new Date();
    const schedule = await prisma.medicationSchedule.findFirst({
      where: {
        id: scheduleId,
        petId: petId,
        effectiveFrom: { lte: now },
        OR: [{ effectiveUntil: null }, { effectiveUntil: { gt: now } }],
        medicationScheduleLinks: { some: { medication: { deletedAt: null } } },
        pet: { userId: dbUser.id, deletedAt: null },
      },
    });
    if (!schedule) {
      return NextResponse.json(
        { message: "服薬スケジュールが見つかりません" },
        { status: 404 },
      );
    }
    // 編集後に設定する薬がログインユーザーの所有する未削除の薬か確認（PUT APIにリクエスト時）
    const medication = await prisma.medication.findFirst({
      where: { id: medicationId, userId: dbUser.id, deletedAt: null },
    });
    if (!medication) {
      return NextResponse.json(
        { message: "薬が見つかりません" },
        { status: 404 },
      );
    }
    // 同じペット・薬の既存スケジュールを取得（編集対象自身は除外）
    const existingSchedules = await prisma.medicationSchedule.findMany({
      where: {
        petId,
        OR: [{ effectiveUntil: null }, { effectiveUntil: { gt: now } }],
        medicationScheduleLinks: { some: { medicationId } },
        id: { not: scheduleId },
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
    await prisma.$transaction(async (tx) => {
      await tx.medicationSchedule.update({
        where: {
          id: scheduleId,
          effectiveFrom: { lte: now },
          effectiveUntil: null,
          petId: petId,
          medicationScheduleLinks: {
            some: { medication: { deletedAt: null } },
          },
          pet: { userId: dbUser.id, deletedAt: null },
        },
        data: { effectiveUntil: now },
      });
      // 服薬時間の配列をDB登録用のオブジェクト配列に変換する
      const scheduleTimes = times.map((time) => {
        return { time };
      });
      await tx.medicationSchedule.create({
        data: {
          petId,
          dayType,
          weekdays,
          effectiveFrom: now,
          effectiveUntil: null,
          medicationScheduleTimes: { create: scheduleTimes },
          medicationScheduleLinks: { create: { medicationId } },
        },
      });
    });
    return NextResponse.json<PutMedicationScheduleResponse>(
      { message: "服薬スケジュールを更新しました" },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};
