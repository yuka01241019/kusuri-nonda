import { prisma } from "@/app/_lib/prisma";
import { handleApiError } from "@/utils/handleApiError";
import { supabase } from "@/utils/supabase";
import { NextRequest, NextResponse } from "next/server";
import { Form, Color } from "@prisma/client";
import {
  GetMedicationResponse,
  PutMedicationResponse,
  DeleteMedicationResponse,
} from "@/app/_types/medication/medication";

export type UpdateMedicationRequest = {
  name: string;
  form?: Form;
  color?: Color;
};

// 薬削除API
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
        {
          message: "ユーザーが見つかりません",
        },
        { status: 400 },
      );
    }
    //  薬のIDを数値に変換し、正しいIDか確認する
    const medicationId = Number(id);
    if (!Number.isSafeInteger(medicationId) || medicationId <= 0) {
      return NextResponse.json(
        { message: "薬のIDが正しくありません" },
        { status: 400 },
      );
    }
    // ログインユーザーが所有する未削除の薬を論理削除
    const result = await prisma.medication.updateMany({
      where: { id: medicationId, userId: dbUser.id, deletedAt: null },
      data: { deletedAt: new Date() },
    });
    // 更新件数が0件だったらエラーを返す
    if (result.count === 0) {
      return NextResponse.json(
        { message: "薬が見つかりません" },
        { status: 404 },
      );
    }
    return NextResponse.json<DeleteMedicationResponse>({
      message: "薬を削除しました",
    });
  } catch (error) {
    return handleApiError(error);
  }
};

// 薬編集API
export const PUT = async (
  request: NextRequest,
  { params }: { params: { id: string } },
) => {
  const { id } = params;
  const { name, form, color }: UpdateMedicationRequest = await request.json();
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
    const medicationId = Number(id);
    if (!Number.isSafeInteger(medicationId) || medicationId <= 0) {
      return NextResponse.json(
        { message: "薬のIDが正しくありません" },
        { status: 400 },
      );
    }
    const medication = await prisma.medication.update({
      // ログインユーザーが所有する未削除の薬のみ更新
      where: { id: medicationId, userId: dbUser.id, deletedAt: null },
      data: {
        name,
        form,
        color: form === Form.TABLET || form === Form.ROUNDTABLET ? color : null,
      },
      select: { id: true, name: true, form: true, color: true },
    });
    return NextResponse.json<PutMedicationResponse>(
      { message: "薬を編集しました", medication },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};

// 薬個別取得API
export const GET = async (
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
    const medicationId = Number(id);
    if (!Number.isSafeInteger(medicationId) || medicationId <= 0) {
      return NextResponse.json(
        { message: "薬のIDが正しくありません" },
        { status: 400 },
      );
    }
    const medication = await prisma.medication.findUnique({
      // 論理削除されていない薬のみ取得
      where: { id: medicationId, userId: dbUser.id, deletedAt: null },
      // DBからレスポンスに必要な項目のみ取得
      select: { id: true, name: true, form: true, color: true }, // id,name,form,colorを取得する
    });
    if (!medication) {
      return NextResponse.json(
        { message: "薬が見つかりません" },
        { status: 404 },
      );
    }
    return NextResponse.json<GetMedicationResponse>(
      { message: "薬を取得しました", medication },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};
