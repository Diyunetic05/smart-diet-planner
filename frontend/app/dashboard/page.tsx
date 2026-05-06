"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Dashboard() {
    // Mock data for demonstration
    const [user, setUser] = useState({
        name: "",
        email: "",
        age: "",
        weight: "",
        height: "",
        goal: "",
        dietType: "",
        allergies: ""
    });
    const router = useRouter();

    useEffect(() => {
        if (!localStorage.getItem("isLoggedIn")) {
            router.push("/login");
            return;
        }

        // Load user data from localStorage
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, [router]);

    return (
        <main
            className="flex flex-col justify-center items-center min-h-screen p-4"
            style={{
                backgroundImage: "url('/smart_diet.jpg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                backgroundAttachment: "fixed"
            }}
        >
            <div className="bg-white bg-opacity-95 p-8 rounded-lg shadow-md w-full max-w-4xl">
                <h1 className="text-3xl font-bold mb-6 text-center">Dashboard</h1>

                {/* User Profile Section */}
                <div className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">User Profile</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="text-lg font-medium text-gray-700">Name</h3>
                            <p className="text-xl font-semibold">{user.name || "Not set"}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="text-lg font-medium text-gray-700">Age</h3>
                            <p className="text-xl font-semibold">{user.age || "Not set"}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="text-lg font-medium text-gray-700">Weight</h3>
                            <p className="text-xl font-semibold">{user.weight ? `${user.weight} kg` : "Not set"}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="text-lg font-medium text-gray-700">Height</h3>
                            <p className="text-xl font-semibold">{user.height ? `${user.height} cm` : "Not set"}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="text-lg font-medium text-gray-700">Goal</h3>
                            <p className="text-xl font-semibold">{user.goal || "Not set"}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="text-lg font-medium text-gray-700">Diet Type</h3>
                            <p className="text-xl font-semibold">{user.dietType || "Not set"}</p>
                        </div>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h3 className="text-lg font-medium text-gray-700">Allergies</h3>
                        <p className="text-xl font-semibold">{user.allergies || "None specified"}</p>
                    </div>
                </div>

                <div className="text-center space-x-4">
                    <Link href="/" className="bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 inline-block">
                        Back to Home
                    </Link>
                    <Link href="/profile" className="bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 inline-block">
                        Change Profile
                    </Link>
                </div>
            </div>
        </main>
    );
}