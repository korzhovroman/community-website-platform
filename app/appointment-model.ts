export type AppointmentHost = {
  id: string;
  displayName: string;
  roleLabel: string;
  description: string;
  bookingUrl: string;
  active: boolean;
  sortOrder: number;
};

export const emptyAppointmentHost = (): AppointmentHost => ({
  id: crypto.randomUUID(),
  displayName: "",
  roleLabel: "Pastor",
  description: "",
  bookingUrl: "",
  active: false,
  sortOrder: 0,
});
