"use client";

import { useState } from "react";
import { dayjs } from "@/app/_lib/dayjs";
import { DateCalendar } from "./DateCalendar";
import { useFetch } from "@/app/_hooks/useFetch";
import { GetUserResponse } from "@/app/_types/user/CreateUser";
import { GetDashboardResponse } from "@/app/_types/dashboard/dashboard";
import { LoadingSpinner } from "@/app/_components/LoadingSpinner";
import { PetMedicationItem } from "./PetMedicationItem";
import { EmptyState } from "@/app/_components/EmptyState";
import PawIcon from "@assets/icons/paw.svg";

export const Dashboard: React.FC = () => {
  // 本日の日付を日本時間で取得
  const today = dayjs().tz().startOf("day");
  // 選択している日付の状態を管理
  const [selectedDate, setSelectedDate] = useState<string>(
    today.format("YYYY-MM-DD"),
  );
  // ユーザ情報のcreatedAtを取得
  const {
    data: userData,
    isLoading: isUserLoading,
    error: userError,
  } = useFetch<GetUserResponse>(`/api/users/`);
  // 選択日のダッシュボード情報を取得
  const {
    data: dashboardData,
    isLoading: isDashboardLoading,
    error: dashboardError,
    mutate: mutateDashboard,
  } = useFetch<GetDashboardResponse>(`/api/dashboard?date=${selectedDate}`);
  if (isUserLoading) {
    return <LoadingSpinner />;
  }
  if (userError) {
    return <p>ユーザー情報の取得に失敗しました。</p>;
  }
  if (!userData) {
    return <p>ユーザー情報が見つかりません。</p>;
  }
  // 登録日を日本時間で取得
  const minDate = dayjs(userData.user.createdAt).tz().startOf("day");
  // 未来の日付に変換（todayから10日後まで）
  const maxDate = today.add(10, "day");
  return (
    <div>
      <DateCalendar
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        minDate={minDate}
        maxDate={maxDate}
      />
      {isDashboardLoading ? (
        <LoadingSpinner />
      ) : dashboardError ? (
        <p>服薬情報の取得に失敗しました。</p>
      ) : !dashboardData ? (
        <p>服薬情報が見つかりません。</p>
      ) : dashboardData.pets.length === 0 ? (
        <EmptyState
          icon={<PawIcon />}
          title="まだペットが登録されていません。"
          description="ペットを登録して服薬管理を始めましょう。"
          buttonText="ペットを登録"
          href="/pets/new"
        />
      ) : (
        <div className="w-full flex flex-col items-center gap-6 py-10 text-textMain text-small">
          {dashboardData.pets.map((pet) => {
            return (
              <PetMedicationItem
                key={pet.id}
                pet={pet}
                selectedDate={selectedDate}
                onSuccess={mutateDashboard}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
