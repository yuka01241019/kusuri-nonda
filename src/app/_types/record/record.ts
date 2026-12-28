import { Family } from "@prisma/client";

// 服薬記録登録APIのレスポンス
export type PostMedicationRecordResponse = {
  id: number;
  family: {
    id: number;
    name: string;
    color: string;
  };
};

// DELETEのレスポンス
export type DeleteMedicationRecordResponse = {
  message: string;
};
