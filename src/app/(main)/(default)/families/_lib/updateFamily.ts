import { FamilyFormData } from "@/app/_schemas/family/familyFormSchema";
import { PutFamilyResponse } from "@/app/_types/family/family";
import { api } from "@/utils/api";

export const updateFamily = async (
  id: number,
  data: FamilyFormData,
): Promise<PutFamilyResponse> => {
  return api.put<PutFamilyResponse, FamilyFormData>(
    `/api/families/${id}`,
    data,
  );
};
