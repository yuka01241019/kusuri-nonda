import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/_lib/prisma";
import { handleApiError } from "@/utils/handleApiError";
import { supabase } from "@/utils/supabase";
import { dayjs } from "@/app/_lib/dayjs";
import { Weekday } from "@prisma/client";
import {
  DashboardPet,
  DashboardSchedule,
  GetDashboardResponse,
} from "@/app/_types/dashboard/dashboard";

export const GET = async (request: NextRequest) => {
  // クエリパラメータを取得
  const date = request.nextUrl.searchParams.get("date");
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
    if (!date) {
      return NextResponse.json(
        { message: "日付を指定してください" },
        { status: 400 },
      );
    }
    // 日付の形式チェック(YYYY-MM-DD形式)
    const isValidDate = dayjs(date, "YYYY-MM-DD", true).isValid();
    if (!isValidDate) {
      return NextResponse.json(
        { message: "日付はYYYY-MM-DD形式で正しい日付を指定してください" },
        { status: 400 },
      );
    }
    // 指定日の開始時（最後にPrismaで使えるDate型に変換）
    const startOfDay = dayjs.tz(date).startOf("day").toDate();
    // 指定日の終了境界（翌日の00:00）（最後にPrismaで使えるDate型に変換）
    const endOfDay = dayjs.tz(date).add(1, "day").toDate();
    // 指定日の曜日を数値（0〜6）で取得
    const dayIndex = dayjs.tz(date).day();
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
    // 服薬記録の検索用に指定日をUTCの00:00のDate型に変換
    const scheduledDate = dayjs.utc(date).toDate();
    const pets = await prisma.pet.findMany({
      where: {
        userId: dbUser.id,
        OR: [{ deletedAt: null }, { deletedAt: { gt: startOfDay } }],
        createdAt: { lt: endOfDay },
      },
      select: {
        id: true,
        name: true,
        imagePath: true,
        deletedAt: true,
        // 曜日に関係なく、指定日に有効な服薬スケジュールの件数を取得
        _count: {
          select: {
            medicationSchedules: {
              where: {
                effectiveFrom: { lt: endOfDay },
                OR: [
                  { effectiveUntil: null },
                  { effectiveUntil: { gt: startOfDay } },
                ],
                // 指定日に削除されていない薬が1件以上紐づいていること
                medicationScheduleLinks: {
                  some: {
                    medication: {
                      OR: [
                        { deletedAt: null },
                        { deletedAt: { gt: startOfDay } },
                      ],
                    },
                  },
                },
              },
            },
          },
        },
        medicationSchedules: {
          where: {
            effectiveFrom: { lt: endOfDay },
            AND: [
              {
                OR: [
                  { effectiveUntil: null },
                  { effectiveUntil: { gt: startOfDay } },
                ],
              },
              {
                OR: [
                  { dayType: "DAILY" },
                  { dayType: "WEEKLY", weekdays: { has: selectedWeekday } },
                ],
              },
            ],
          },
          select: {
            effectiveFrom: true,
            effectiveUntil: true,
            medicationScheduleLinks: {
              where: {
                medication: {
                  OR: [{ deletedAt: null }, { deletedAt: { gt: startOfDay } }],
                },
              },
              select: {
                medication: {
                  select: {
                    id: true,
                    name: true,
                    form: true,
                    color: true,
                    deletedAt: true,
                  },
                },
              },
            },
            medicationScheduleTimes: {
              select: {
                id: true,
                time: true,
                medicationRecords: {
                  where: {
                    scheduledDate: scheduledDate,
                  },
                  select: {
                    id: true,
                    medicationId: true,
                    family: { select: { id: true, name: true, color: true } },
                  },
                },
              },
            },
          },
        },
      },
    });
    // 複数のペットの情報を格納する
    const dashboardPets: DashboardPet[] = [];
    // ペットごとの服薬スケジュールと服薬時間を取得
    for (const pet of pets) {
      // 複数のスケジュールの情報を格納する
      const schedules: DashboardSchedule[] = [];
      for (const schedule of pet.medicationSchedules) {
        for (const time of schedule.medicationScheduleTimes) {
          // 指定日と服薬時間を組み合わせてDate型に変換
          const scheduledAt = dayjs.tz(`${date} ${time.time}`).toDate();
          // スケジュールの有効開始日時より前の服薬予定を除外
          if (scheduledAt < schedule.effectiveFrom) {
            continue;
          }
          // スケジュールの有効終了日時以降の服薬予定を除外
          if (
            schedule.effectiveUntil !== null &&
            scheduledAt >= schedule.effectiveUntil
          ) {
            continue;
          }
          // ペットの削除日時以降の服薬予定を除外
          if (pet.deletedAt !== null && scheduledAt >= pet.deletedAt) {
            continue;
          }
          for (const link of schedule.medicationScheduleLinks) {
            // 薬削除日時以降の服薬予定を除外
            if (
              link.medication.deletedAt !== null &&
              scheduledAt >= link.medication.deletedAt
            ) {
              continue;
            }
            // 対象の薬に紐づく服薬記録を取得
            const medicationRecord = time.medicationRecords.find(
              (record) => record.medicationId === link.medication.id,
            );
            // 服薬予定をレスポンス型に整形して配列に追加
            schedules.push({
              medicationScheduleTimeId: time.id,
              medicationId: link.medication.id,
              time: time.time,
              name: link.medication.name,
              form: link.medication.form,
              color: link.medication.color,
              medicationRecord: medicationRecord
                ? { id: medicationRecord.id, family: medicationRecord.family }
                : null,
            });
          }
        }
      }
      // 服薬予定を服薬時間の昇順に並び替える
      schedules.sort((a, b) => a.time.localeCompare(b.time));
      // ペット情報と服薬予定をまとめてダッシュボード用の配列に追加
      dashboardPets.push({
        id: pet.id,
        name: pet.name,
        imagePath: pet.imagePath,
        // 指定日に有効な服薬スケジュールが存在するか判定
        hasSchedules: pet._count.medicationSchedules > 0,
        schedules: schedules,
      });
    }
    return NextResponse.json<GetDashboardResponse>(
      { date: date, pets: dashboardPets },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};
