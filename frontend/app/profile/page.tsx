"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Profile() {
    const [user, setUser] = useState({ name: "", email: "", age: "", weight: "", height: "", goal: "", dietType: "", allergies: "" });
    const router = useRouter();

    useEffect(() => {
        if (!localStorage.getItem("isLoggedIn")) {
            router.push("/login");
            return;
        }
        // Load user data from localStorage or API
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, [router]);

    const handleSave = () => {
        localStorage.setItem("user", JSON.stringify(user));
        alert("Profile saved!");
    };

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
            <div className="bg-white bg-opacity-95 p-8 rounded-lg shadow-md w-full max-w-md">
                <h1 className="text-3xl font-bold mb-6 text-center">User Profile</h1>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Name</label>
                        <input
                            type="text"
                            value={user.name}
                            onChange={(e) => setUser({ ...user, name: e.target.value })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            value={user.email}
                            onChange={(e) => setUser({ ...user, email: e.target.value })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Age</label>
                        <input
                            type="number"
                            value={user.age}
                            onChange={(e) => setUser({ ...user, age: e.target.value })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Weight (kg)</label>
                        <input
                            type="number"
                            value={user.weight}
                            onChange={(e) => setUser({ ...user, weight: e.target.value })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Height (cm)</label>
                        <input
                            type="number"
                            value={user.height}
                            onChange={(e) => setUser({ ...user, height: e.target.value })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Fitness Goal</label>
                        <select
                            value={user.goal}
                            onChange={(e) => setUser({ ...user, goal: e.target.value })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="">Select a goal</option>
                            <option value="Weight Loss">Weight Loss</option>
                            <option value="Weight Gain">Weight Gain</option>
                            <option value="Muscle Gain">Muscle Gain</option>
                            <option value="Maintain Weight">Maintain Weight</option>
                            <option value="Improve Health">Improve Health</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Diet Type</label>
                        <select
                            value={user.dietType}
                            onChange={(e) => setUser({ ...user, dietType: e.target.value })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="">Select diet type</option>
                            <option value="Vegetarian">Vegetarian</option>
                            <option value="Vegan">Vegan</option>
                            <option value="Keto">Keto</option>
                            <option value="Paleo">Paleo</option>
                            <option value="Mediterranean">Mediterranean</option>
                            <option value="Low Carb">Low Carb</option>
                            <option value="Gluten Free">Gluten Free</option>
                            <option value="Regular">Regular (No restrictions)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Allergies/Food Restrictions</label>
                        <textarea
                            value={user.allergies}
                            onChange={(e) => setUser({ ...user, allergies: e.target.value })}
                            placeholder="e.g., nuts, dairy, gluten, etc. (leave empty if none)"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            rows={3}
                        />
                    </div>
                </div>

                <div className="mt-6 space-y-4">
                    <button
                        onClick={handleSave}
                        className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700"
                    >
                        Save Profile
                    </button>
                    <Link href="/" className="block w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 text-center">
                        Back to Home
                    </Link>
                </div>
            </div>
        </main>
    );
}