import React from "react";
import { signInWithGooglePopup } from "../firebase.utils";

const SignIn: React.FC = () => {
  const logGoogleUser = async () => {
    try {
      await signInWithGooglePopup();
    } catch (error) {
      console.error("Error signing in with Google:", error);
    }
  };

  return (
    <div className="flex h-full w-full items-center justify-center bg-primaryColor">
      <button
        className="rounded-lg bg-secondaryColor from-tertiaryColor to-accentColor px-4 py-4 text-white  hover:bg-gradient-to-r hover:text-primaryColor"
        onClick={logGoogleUser}
      >
        Sign In With Google
      </button>
    </div>
  );
};

export default SignIn;
