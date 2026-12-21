"use client";

import { Dialog } from "radix-ui";
import DatePicker, { registerLocale } from "react-datepicker";
import { ja } from "date-fns/locale";
import "react-datepicker/dist/react-datepicker.css";
import { dayjs } from "@/app/_lib/dayjs";
import styles from "./MonthlyCalendarModal.module.css";
import type { Dayjs } from "dayjs";

registerLocale("ja", ja);

type MonthlyCalendarModalProps = {
  isOpen: boolean; // モーダルの開閉状態
  onClose: () => void;
  selectedDate: string;
  onDateChange: (date: string) => void;
  minDate: Dayjs;
  maxDate: Dayjs;
};

export const MonthlyCalendarModal: React.FC<MonthlyCalendarModalProps> = ({
  isOpen,
  onClose,
  selectedDate,
  onDateChange,
  minDate,
  maxDate,
}) => {
  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/20" />
        <Dialog.Content
          className="flex flex-col items-center fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
    z-[90] w-[95%] max-w-[370px] bg-white rounded-[16px]
    p-6 shadow-lg text-small text-textMain"
        >
          <Dialog.Close
            aria-label="閉じる"
            className="absolute top-4 right-4 text-xl cursor-pointer"
          >
            ×
          </Dialog.Close>
          <Dialog.Title className="text-textMain text-heading1 font-bold mb-4">
            日付を選択
          </Dialog.Title>
          <DatePicker
            locale={"ja"}
            dateFormatCalendar="yyyy年M月"
            inline
            calendarClassName={styles.calendar}
            selected={dayjs(selectedDate).toDate()}
            onChange={(date) => {
              if (!date) return;
              const formattedDate = dayjs(date).format("YYYY-MM-DD");
              onDateChange(formattedDate);
            }}
            onSelect={onClose}
            minDate={dayjs(minDate.format("YYYY-MM-DD")).toDate()}
            maxDate={dayjs(maxDate.format("YYYY-MM-DD")).toDate()}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
