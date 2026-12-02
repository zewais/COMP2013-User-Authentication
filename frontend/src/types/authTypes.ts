import type { ChangeEvent } from "react";
import type { JwtPayload } from "jwt-decode";

export interface AuthFormData {
  username: string;
  password: string;
}

export type AuthMode = "login" | "register";

export interface AuthResponse {
  message: string;
  token?: string;
}

export interface UseAuthFormReturn {
  formData: AuthFormData;
  postResponse: string;
  loading: boolean;
  handleOnChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleOnSubmit: (e: ChangeEvent<HTMLFormElement>) => void;
}

export interface FormComponentProps extends UseAuthFormReturn {
  currentPage: string;
  nextPage: AuthMode;
}

export interface AuthToken extends JwtPayload {
  id: string;
  username: string;
}
