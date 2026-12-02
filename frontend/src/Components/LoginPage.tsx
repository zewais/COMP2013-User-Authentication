import FormComponent from "./FormComponent";
import useAuthForm from "../hooks/useAuthForm";

export default function LoginPage() {
  const auth = useAuthForm("login");
  return <FormComponent {...auth} currentPage="Login" nextPage="register" />;
}
