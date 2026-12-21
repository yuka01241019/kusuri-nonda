"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { dayjs } from "@/app/_lib/dayjs";
import CalendarIcon from "@assets/icons/dashboard/calendar.svg";
import { useState, useRef } from "react";
import { MonthlyCalendarModal } from "./MonthlyCalendarModal";
import type { Dayjs } from "dayjs";
import { Virtual } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";

type DateCalendarProps = {
  selectedDate: string;
  onDateChange: (date: string) => void;
  minDate: Dayjs;
  maxDate: Dayjs;
};

export const DateCalendar: React.FC<DateCalendarProps> = ({
  selectedDate,
  onDateChange,
  minDate,
  maxDate,
}) => {
  // 月間カレンダー開閉管理
  const [isCalendarOpen, setIsCalendarOpen] = useState<boolean>(false);
  // Swiperのインスタンスを保持
  const swiperRef = useRef<SwiperType | null>(null);
  // アカウント登録日から本日の10日後までの日付配列を生成
  const totalDays = maxDate.diff(minDate, "day") + 1;
  // 日付配列を生成する
  const dates = Array.from({ length: totalDays }, (_, index) =>
    minDate.add(index, "day"),
  );
  // 選択中の日付に対応するSwiperの初期表示位置を取得
  const initialIndex = dayjs.tz(selectedDate).diff(minDate, "day");
  // 一週間分の曜日の配列を定義
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  // 選択中の日付から表示用の月を取得
  const selectedMonth = dayjs.tz(selectedDate).format("M月");
  // 月間カレンダー日付変更用　Swiperを指定の日付まで移動させる
  const handleMonthlyDateChange = (date: string) => {
    const index = dayjs.tz(date).diff(minDate, "day");
    swiperRef.current?.slideTo(index);
  };
  return (
    <div className=" text-textMain bg-darkPink font-medium sticky top-[80px] z-40">
      <div className="grid grid-cols-7 items-center mb-2">
        <div className="col-start-6 justify-self-center">{selectedMonth}</div>
        <button
          type="button"
          className="col-start-7 justify-self-center"
          aria-label="カレンダーを開く"
          onClick={() => {
            setIsCalendarOpen(true);
          }}
        >
          <CalendarIcon />
        </button>
      </div>
      <Swiper
        slidesPerView={7}
        centeredSlides={true}
        initialSlide={initialIndex}
        slideToClickedSlide={true}
        // Virtualモジュールを読み込む
        modules={[Virtual]}
        // 仮想スライド機能を有効にする
        virtual={true}
        // Dashboardの選択中の日付を更新する
        onSlideChange={(swiper) => {
          const index = swiper.activeIndex;
          const date = dates[index].format("YYYY-MM-DD");
          onDateChange(date);
        }}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
      >
        {dates.map((date, index) => {
          return (
            <SwiperSlide key={date.format("YYYY-MM-DD")} virtualIndex={index}>
              <div className="text-small flex flex-col gap-1 pb-1 items-center">
                <div
                  className={
                    date.day() === 0
                      ? "text-red-500"
                      : date.day() === 6
                        ? "text-blue-500"
                        : "text-textMain"
                  }
                >
                  {weekdays[date.day()]}
                </div>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full ${
                    selectedDate === date.format("YYYY-MM-DD")
                      ? "bg-white"
                      : "bg-transparent"
                  }`}
                >
                  {" "}
                  {date.format("D")}
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
      <MonthlyCalendarModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        selectedDate={selectedDate}
        onDateChange={handleMonthlyDateChange}
        minDate={minDate}
        maxDate={maxDate}
      />
    </div>
  );
};
