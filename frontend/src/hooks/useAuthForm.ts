import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import type { ChangeEvent } from "react";
import type {
  AuthFormData,
  AuthMode,
  AuthResponse,
  UseAuthFormReturn,
} from "../types/authTypes";

export default function useAuthForm(mode: AuthMode): UseAuthFormReturn {
  //states
  const [formData, setFormData] = useState<AuthFormData>({
    username: "",
    password: "",
  });
  const [postResponse, setPostResponse] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  //Handlers
  const handleOnChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData((prevData) => ({
      ...prevData,
      [e.target.name]: e.target.value,
    }));
  };

  const handleOnSubmit = async (e: ChangeEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setPostResponse("");

    try {
      const response = await axios.post<AuthResponse>(
        `http://localhost:3000/${mode}`,
        formData,
      );
      setPostResponse(response.data.message);

      if (mode === "login") {
        if (response.data.token) {
          Cookies.set("jwt-authorization", response.data.token, {
            sameSite: "strict",
            expires: 1 / 24,
          });
          navigate("/private");
        } else {
          setPostResponse("Authentication Token Missing");
        }
      } else {
        setFormData({
          username: "",
          password: "",
        });
      }
    } catch (error) {
      if (axios.isAxiosError<{ message: string }>(error)) {
        setPostResponse(
          error.response?.data.message ??
            "Unable to connect. Please try again.",
        );
      } else {
        setPostResponse("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return { formData, postResponse, loading, handleOnChange, handleOnSubmit };
}
