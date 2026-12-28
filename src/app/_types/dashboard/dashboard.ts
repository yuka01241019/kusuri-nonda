import { Form, Color } from "@prisma/client";

// サーバーから帰ってくるデータ（レスポンス）
export type GetDashboardResponse = {
  date: string;
  pets: DashboardPet[];
};

// ペット1匹分の情報
export type DashboardPet = {
  id: number;
  name: string;
  imagePath: string | null;
  hasSchedules: boolean;
  schedules: DashboardSchedule[];
};

// 1回分の服薬予定
export type DashboardSchedule = {
  medicationScheduleTimeId: number;
  medicationId: number;
  time: string;
  name: string;
  form: Form;
  color: Color | null;
  medicationRecord: DashboardMedicationRecord | null;
};

// 服薬記録
export type DashboardMedicationRecord = {
  id: number;
  family: {
    id: number;
    name: string;
    color: string;
  };
};
