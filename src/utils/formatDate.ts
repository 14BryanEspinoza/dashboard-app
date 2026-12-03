const MANAGUA_TIME_ZONE = "America/Managua";

const dateFormatter = new Intl.DateTimeFormat("es-NI", {
  timeZone: MANAGUA_TIME_ZONE,
  dateStyle: "medium",
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-NI", {
  timeZone: MANAGUA_TIME_ZONE,
  dateStyle: "medium",
  timeStyle: "short",
});

export const formatDate = (value: string | Date): string =>
  dateFormatter.format(typeof value === "string" ? new Date(value) : value);

export const formatDateTime = (value: string | Date): string =>
  dateTimeFormatter.format(typeof value === "string" ? new Date(value) : value);
