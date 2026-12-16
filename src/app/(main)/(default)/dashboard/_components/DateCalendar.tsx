"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { dayjs } from "@/app/_lib/dayjs";

type DateCalendarProps = {};

export const DateCalendar: React.FC = () => {
  // 本慈雨の時間に変換
  const today = dayjs().tz();
  // 配列を生成する
  const dates = Array.from({ length: 15 }, (_, index) =>
    today.add(index - 7, "day"),
  );
  // 一週間分の曜日の配列を定義
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  return (
    <Swiper slidesPerView={7} centeredSlides={true} initialSlide={7}>
      {dates.map((date) => {
        return (
          <SwiperSlide key={date.format("YYYY-MM-DD")}>
            <div className="flex flex-col items-center">
              <div
                className={
                  date.day() === 0
                    ? "text-red-500"
                    : date.day() === 6
                      ? "text-blue-500"
                      : "text-black"
                }
              >
                {weekdays[date.day()]}
              </div>
              <div> {date.format("D")}</div>
            </div>
          </SwiperSlide>
        );
      })}
    </Swiper>
  );
};
