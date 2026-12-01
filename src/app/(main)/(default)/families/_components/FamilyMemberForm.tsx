"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  familyFormSchema,
  FamilyFormData,
} from "@/app/_schemas/family/familyFormSchema";
import { Family } from "@/app/_types/family/family";
import { FAMILY_COLORS } from "@/app/_constants/familyColors";
import { FormInput } from "@/app/_components/FormInput";
import { FamilyColorSelect } from "./FamilyColorSelect";
import { FormButton } from "@/app/_components/FormButton";
import { createFamily } from "../_lib/createFamily";
import toast from "react-hot-toast";
import { updateFamily } from "../_lib/updateFamily";

// 編集時に家族情報を渡す
type FamilyMemberFormProps =
  | { mode: "create"; onSuccess: () => void }
  | { mode: "edit"; family: Family; onSuccess: () => void };

export const FamilyMemberForm: React.FC<FamilyMemberFormProps> = (props) => {
  // modeによる出し分け
  const isEdit = props.mode === "edit";
  const buttonText = isEdit ? "変更を保存する" : "登録する";
  // 新規登録・編集時のカラーの初期値を検証する
  const colorResult = familyFormSchema.shape.color.safeParse(
    isEdit ? props.family.color : FAMILY_COLORS[0],
  );
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<FamilyFormData>({
    resolver: zodResolver(familyFormSchema),
    defaultValues: {
      name: isEdit ? props.family.name : "",
      // カラーの検証に失敗した場合はデフォルトのピンクを使用
      color: colorResult.success ? colorResult.data : FAMILY_COLORS[0],
    },
  });
  // 新規登録処理
  const handlePost = async (data: FamilyFormData) => {
    const toastId = toast.loading("登録中です…");
    try {
      await createFamily(data);
      toast.success("家族を登録しました！", {
        id: toastId,
      });
      props.onSuccess();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message, { id: toastId });
      } else {
        toast.error("予期せぬエラーが発生しました", { id: toastId });
      }
    }
  };
  // 編集処理
  const handleUpdate = async (familyId: number, data: FamilyFormData) => {
    const toastId = toast.loading("更新中です…");
    try {
      await updateFamily(familyId, data);
      toast.success("家族を更新しました！", {
        id: toastId,
      });
      props.onSuccess();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message, { id: toastId });
      } else {
        toast.error("予期せぬエラーが発生しました", { id: toastId });
      }
    }
  };
  const onSubmit = async (data: FamilyFormData) => {
    isEdit ? await handleUpdate(props.family.id, data) : await handlePost(data);
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FormInput
        id="name"
        label="名前"
        {...register("name")}
        error={errors.name?.message}
        disabled={isSubmitting}
      />
      <FamilyColorSelect
        label="カラー"
        value={watch("color")}
        onChange={(selectedColor) => {
          setValue("color", selectedColor);
        }}
        error={errors.color?.message}
        disabled={isSubmitting}
      />
      <div className="flex justify-center mt-4">
        <FormButton
          text={buttonText}
          variant="primaryBorderless"
          type="submit"
          disabled={isSubmitting}
        />
      </div>
    </form>
  );
};
