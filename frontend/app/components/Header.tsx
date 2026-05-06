"use client";
import Link from "next/link";
import ThemeMode from "./ThemeMode";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkLoginStatus = () => {
      setIsLoggedIn(!!localStorage.getItem("isLoggedIn"));
    };

    checkLoginStatus(); // Check initially

    // Listen for storage changes (when localStorage is modified in other tabs/windows)
    window.addEventListener('storage', checkLoginStatus);

    // Also check periodically in case of same-tab changes
    const interval = setInterval(checkLoginStatus, 1000);

    return () => {
      window.removeEventListener('storage', checkLoginStatus);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    router.push("/login");
  };

  return (
    <header className="min-h-[10vh] py-4 px-2 md:px-7 w-auto bg-base-300 flex flex-row justify-center items-center">
      <Link href="/" className="text-3xl font-bold w-[50%] my-2 me-auto">
        Smart Diet Planner
      </Link>
      <nav className="flex flex-row justify-center items-center w-[40%] ml-auto font-bold my-2 space-x-4">
        {isLoggedIn ? (
          <>
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <Link href="/dashboard" className="hover:underline">
              Dashboard
            </Link>
            <button onClick={handleLogout} className="hover:underline bg-transparent border-none cursor-pointer">
              Logout
            </button>
          </>
        ) : (
          <Link href="/login" className="hover:underline">
            Login
          </Link>
        )}
        <ThemeMode />
      </nav>
    </header>
  );
}

export default Header;
