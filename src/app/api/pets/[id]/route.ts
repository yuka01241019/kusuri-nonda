import { prisma } from "@/app/_lib/prisma";
import { supabase } from "@/utils/supabase";
import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/utils/handleApiError";
import {
  DeletePetResponse,
  GetPetResponse,
  PutPetResponse,
} from "@/app/_types/pet/pet";

export type UpdatePetRequest = {
  name: string;
  species: string;
  gender: "おとこのこ♂" | "おんなのこ♀" | null;
  birthday: string | null;
  adoptedAt: string | null;
  imagePath?: string | null;
};

// ペット個別取得API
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
    const petId = Number(id);
    if (!Number.isSafeInteger(petId) || petId <= 0) {
      return NextResponse.json(
        { message: "ペットのIDが正しくありません" },
        { status: 400 },
      );
    }
    const pet = await prisma.pet.findUnique({
      // 論理削除されていないペットのみ取得
      where: { id: petId, userId: dbUser.id, deletedAt: null },
      select: {
        id: true,
        name: true,
        species: true,
        gender: true,
        birthday: true,
        adoptedAt: true,
        imagePath: true,
      },
    });
    if (!pet) {
      return NextResponse.json(
        { message: "ペット情報が見つかりません" },
        { status: 404 },
      );
    }
    const responsePet = {
      ...pet,
      birthday: pet.birthday?.toISOString() ?? null,
      adoptedAt: pet.adoptedAt?.toISOString() ?? null,
    };
    return NextResponse.json<GetPetResponse>(
      { message: "ペット情報を取得しました", pet: responsePet },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};

// ペット情報編集API
export const PUT = async (
  request: NextRequest,
  { params }: { params: { id: string } },
) => {
  const { id } = params;
  const {
    name,
    species,
    gender,
    birthday,
    adoptedAt,
    imagePath,
  }: UpdatePetRequest = await request.json();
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
    const petId = Number(id);
    if (!Number.isSafeInteger(petId) || petId <= 0) {
      return NextResponse.json(
        { message: "ペットのIDが正しくありません" },
        { status: 400 },
      );
    }
    // ログインユーザーが所有する未削除のペットか確認（PUT APIにリクエスト時）
    const pet = await prisma.pet.findFirst({
      where: { id: petId, userId: dbUser.id, deletedAt: null },
    });
    if (!pet) {
      return NextResponse.json(
        { message: "ペットが見つかりません" },
        { status: 404 },
      );
    }
    const updatedPet = await prisma.pet.update({
      where: { id: petId, userId: dbUser.id, deletedAt: null },
      data: {
        name,
        species,
        gender,
        birthday: birthday ? new Date(birthday) : null,
        adoptedAt: adoptedAt ? new Date(adoptedAt) : null,
        imagePath,
      },
      select: {
        id: true,
        name: true,
        species: true,
        gender: true,
        birthday: true,
        adoptedAt: true,
        imagePath: true,
      },
    });
    const responsePet = {
      ...updatedPet,
      birthday: updatedPet.birthday?.toISOString() ?? null,
      adoptedAt: updatedPet.adoptedAt?.toISOString() ?? null,
    };
    return NextResponse.json<PutPetResponse>(
      { message: "ペットを編集しました", pet: responsePet },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};

// ペット情報削除API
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
    const petId = Number(id);
    if (!Number.isSafeInteger(petId) || petId <= 0) {
      return NextResponse.json(
        { message: "ペットのIDが正しくありません" },
        { status: 400 },
      );
    }
    const pet = await prisma.pet.findFirst({
      where: { id: petId, userId: dbUser.id, deletedAt: null },
    });
    if (!pet) {
      return NextResponse.json(
        { message: "ペットが見つかりません" },
        { status: 404 },
      );
    }
    await prisma.pet.update({
      where: { id: petId, userId: dbUser.id, deletedAt: null },
      data: { deletedAt: new Date() },
    });
    return NextResponse.json<DeletePetResponse>(
      { message: "ペット情報を削除しました" },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
};
