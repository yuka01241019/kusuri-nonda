import { DeleteMedicationRecordResponse } from "@/app/_types/record/record";
import { api } from "@/utils/api";

export const deleteMedicationRecord = async (
  id: number,
): Promise<DeleteMedicationRecordResponse> => {
  return api.delete<DeleteMedicationRecordResponse>(`/api/records/${id}`);
};
