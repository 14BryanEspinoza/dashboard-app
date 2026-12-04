import { useState } from "react";
import { formatLongDate } from "@utils";
import { SidebarToggle } from "@components/Atoms";

interface Props {
  title: string;
}

export const ScreenHeader = ({ title }: Props) => {
  const [today] = useState(() => formatLongDate(new Date()));

  return (
    <header className="mb-10 flex items-center gap-3">
      <SidebarToggle />

      <div>
        <h1 className="text-2xl font-bold text-text">{title}</h1>
        <p className="text-sm text-text-muted">{today}</p>
      </div>
    </header>
  );
};
