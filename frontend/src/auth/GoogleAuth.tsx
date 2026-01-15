import { GoogleLogin } from "@react-oauth/google";
import {jwtDecode} from "jwt-decode";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

type GoogleJwtPayload = {
  name: string;
  email: string;
  picture: string;
};

export default function GoogleAuth() {
  const { login } = useAuth();
  const navigate = useNavigate();

  return (
    <GoogleLogin
      onSuccess={(credentialResponse) => {
        if (!credentialResponse.credential) return;

        const decoded = jwtDecode<GoogleJwtPayload>(
          credentialResponse.credential
        );

        login({
          name: decoded.name,
          email: decoded.email,
          picture: decoded.picture,
        });

        navigate("/dashboard");
      }}
      onError={() => {
        alert("Google Login Failed");
      }}
    />
  );
}
