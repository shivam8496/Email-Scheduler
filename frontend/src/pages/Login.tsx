import { GoogleLogin } from "@react-oauth/google";
import {jwtDecode} from "jwt-decode";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-xl shadow w-[400px]">
        <h1 className="text-xl font-semibold mb-4 text-center">
          Login to ReachInbox
        </h1>

        <GoogleLogin
          onSuccess={(credentialResponse) => {
            const decoded: any = jwtDecode(
              credentialResponse.credential!
            );

            login({
              name: decoded.name,
              email: decoded.email,
              picture: decoded.picture,
            });

            navigate("/dashboard");
          }}
          onError={() => alert("Login Failed")}
        />
      </div>
    </div>
  );
}
