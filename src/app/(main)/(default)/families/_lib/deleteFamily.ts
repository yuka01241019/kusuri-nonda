import { DeleteFamilyResponse } from "@/app/_types/family/family";
import { api } from "@/utils/api";

export const deleteFamily = async (
  id: number,
): Promise<DeleteFamilyResponse> => {
  return api.delete<DeleteFamilyResponse>(`/api/families/${id}`);
};
