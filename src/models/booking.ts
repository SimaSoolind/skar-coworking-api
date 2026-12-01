// RITNINGEN FÖR EN BOKNING. Fälten är samma som kolumnerna i tabellen bookings.

export type Booking = {
    id: number;
    user_id: number;
    room_id: number;
    start_time: Date;
    end_time: Date;
};
