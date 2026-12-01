// RITNINGEN FÖR EN ANVÄNDARE. Fälten är samma som kolumnerna i tabellen users. (F4)

export type User = {
    id: number;
    username: string;
    password_hash: string;
    role: 'User' | 'Admin';
};
