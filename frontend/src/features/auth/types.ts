export type AuthenticatedUser = {
  id: number;
  name: string;
  email: string;
  token: string;
  tokenType: 'Bearer';
};

export type LoginCredentials = {
  email: string;
  password: string;
};

export type AuthSession = {
  user: AuthenticatedUser;
  token: string;
};
