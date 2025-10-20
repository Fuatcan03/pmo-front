export type User = {
  id: number;
  username: string;
  email: string;
  provider: string;
  confirmed: boolean;
  blocked: boolean;
  firstName: string;
  lastName: string;
  phone?: string;
  birthDate: string;
  avatar?: any;
  department: string;
  position: string;
  isActive: boolean;
  role?: any;
  createdAt: string;
  updatedAt: string;
};