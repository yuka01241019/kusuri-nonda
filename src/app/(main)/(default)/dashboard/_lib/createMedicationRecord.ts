import { PostMedicationRecordResponse } from "@/app/_types/record/record";
import { CreateMedicationRecordRequest } from "@/app/api/records/route";
import { api } from "@/utils/api";

export const createMedicationRecord = async (
  data: CreateMedicationRecordRequest,
): Promise<PostMedicationRecordResponse> => {
  return api.post<PostMedicationRecordResponse, CreateMedicationRecordRequest>(
    "/api/records",
    data,
  );
};
