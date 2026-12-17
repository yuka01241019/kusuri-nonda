"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { dayjs } from "@/app/_lib/dayjs";
import CalendarIcon from "@assets/icons/dashboard/calendar.svg";

type DateCalendarProps = {
  selectedDate: string;
  onDateChange: (date: string) => void;
};

export const DateCalendar: React.FC<DateCalendarProps> = ({
  selectedDate,
  onDateChange,
}) => {
  // 本日の日付に変換
  const today = dayjs().tz();
  // 配列を生成する
  const dates = Array.from({ length: 15 }, (_, index) =>
    today.add(index - 7, "day"),
  );
  // 一週間分の曜日の配列を定義
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  // 選択中の日付から表示用の月を取得
  const selectedMonth = dayjs.tz(selectedDate).format("M月");
  return (
    <div className=" text-textMain bg-darkPink font-medium">
      <div className="grid grid-cols-7 items-center mb-2">
        <div className="col-start-6 justify-self-center">{selectedMonth}</div>
        <button
          type="button"
          className="col-start-7 justify-self-center"
          aria-label="カレンダーを開く"
        >
          <CalendarIcon />
        </button>
      </div>
      <Swiper
        slidesPerView={7}
        centeredSlides={true}
        initialSlide={7}
        slideToClickedSlide={true}
        onSlideChange={(swiper) => {
          const index = swiper.activeIndex;
          const date = dates[index].format("YYYY-MM-DD");
          onDateChange(date);
        }}
      >
        {dates.map((date) => {
          return (
            <SwiperSlide key={date.format("YYYY-MM-DD")}>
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
    </div>
  );
};
