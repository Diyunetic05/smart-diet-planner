"use client";
import { useState, useEffect } from "react";
import Form from "./components/Form";
import Weeks from "./components/Week";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const [data, setData] = useState({});
  const router = useRouter();

  useEffect(() => {
    // Check if logged in
    if (!localStorage.getItem("isLoggedIn")) {
      router.push("/login");
    }
  }, [router]);

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundImage: "url('/smart_diet.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed"
      }}
    >
      <main className="flex flex-col justify-center items-center w-full min-h-screen">
        {/* Content above background */}
        <div className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center bg-white bg-opacity-20 p-8 rounded-lg shadow-lg backdrop-blur-sm">
          {Object.keys(data).length !== 0 ? (
            <>
              <Weeks data={data} />
              <Link href="/dashboard" className="mt-8 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700">
                Go to Dashboard
              </Link>
            </>
          ) : (
            <Form setData={setData} />
          )}
        </div>
      </main>
    </div>
  );
}
