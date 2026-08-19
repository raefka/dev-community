export interface SignupCredentials {
  name: string;
  email: string;
  password: string;
}

export interface SignupResponse {
  message?: string | string[];
}