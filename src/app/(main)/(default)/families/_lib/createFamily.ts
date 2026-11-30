import { FamilyFormData } from "@/app/_schemas/family/familyFormSchema";
import { PostFamilyResponse } from "@/app/_types/family/family";
import { api } from "@/utils/api";

export const createFamily = async (
  data: FamilyFormData,
): Promise<PostFamilyResponse> => {
  return api.post<PostFamilyResponse, FamilyFormData>("/api/families", data);
};
