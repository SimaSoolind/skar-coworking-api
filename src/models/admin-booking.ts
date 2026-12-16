export type AdminBooking = {
  id: number;
  user_id: number;
  username: string;
  room_id: number;
  start_time: Date;
  end_time: Date;
};