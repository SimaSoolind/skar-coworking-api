// En användare utan password_hash. Det enda som får skickas till klienten.
export type PublicUser = {
  id: number;
  username: string;
  role: 'User' | 'Admin';
};