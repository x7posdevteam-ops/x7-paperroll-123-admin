export type User = null | {
  id: number;
  email: string;
  role: string;
  scope: string;
  name?: string;
  // ...Other fields
};
