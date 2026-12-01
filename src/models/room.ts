// RITNINGEN FÖR ETT RUM. Fälten är samma som kolumnerna i tabellen rooms. (F4)

export type Room = {
    id: number;
    name: string;
    capacity: number;
    type: 'workspace' | 'conference';
};