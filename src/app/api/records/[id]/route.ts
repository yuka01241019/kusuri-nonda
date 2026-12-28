import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/_lib/prisma";
import { handleApiError } from "@/utils/handleApiError";
import { supabase } from "@/utils/supabase";
import { DeleteMedicationRecordResponse } from "@/app/_types/record/record";

// 服薬記録削除API
export const DELETE = async (
  request: NextRequest,
  { params }: { params: { id: string } },
) => {
  const { id } = params;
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
    const recordId = Number(id);
    if (!Number.isSafeInteger(recordId) || recordId <= 0) {
      return NextResponse.json(
        { message: "服薬記録のIDが正しくありません" },
        { status: 400 },
      );
    }
    const record = await prisma.medicationRecord.findFirst({
      where: { id: recordId, pet: { userId: dbUser.id } },
    });
    if (!record) {
      return NextResponse.json(
        { message: "服薬記録が見つかりません" },
        { status: 404 },
      );
    }
    await prisma.medicationRecord.delete({
      where: { id: recordId, pet: { userId: dbUser.id } },
    });
    return NextResponse.json<DeleteMedicationRecordResponse>(
      { message: "服薬記録を削除しました" },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};
