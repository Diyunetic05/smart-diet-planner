import { API_URL } from "@/config";
import axios from "axios";
import React, { useEffect, useState } from "react";
import Loading from "./Loading";
import DietPlan from "./DietPlan";

interface Props {
  data: object;
}

export default function Weeks({ data }: Props) {
  const [dietPlan, setDietPlan] = useState<Record<number, any[]>>({});
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(-1);
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  useEffect(() => {
    if (selected !== -1 && dietPlan[selected]) {
      console.log("[Week] Using cached diet plan for day:", selected);
      setLoading(false);
      return;
    }
    const fetchData = async () => {
      try {
        console.log("[Week] Fetching diet plan for day:", days[selected]);
        const response = await axios.post(API_URL + "diet_plan", {
          ...data,
          week: days[selected],
        });
        console.log("[Week] API Response received:", response.data);
        console.log("[Week] Response type:", Array.isArray(response.data) ? "Array" : typeof response.data);
        console.log("[Week] Response length:", Array.isArray(response.data) ? response.data.length : "N/A");
        
        // Handle different response types
        let dietPlanData = [];
        if (Array.isArray(response.data)) {
          dietPlanData = response.data;
        } else if (response.data && typeof response.data === 'object') {
          // If it's an object with an error, show user-friendly alert
          if (response.data.error) {
            console.error("[Week] API returned error:", response.data.error);
            try {
              const errMsg = typeof response.data.error === 'string' ? response.data.error : JSON.stringify(response.data.error);
              alert("Error generating diet plan: " + errMsg);
            } catch (e) {
              alert("Error generating diet plan (see console for details)");
            }
            dietPlanData = [];
          } else {
            // Try to convert object to array format
            console.warn("[Week] Response is not an array, converting...");
            dietPlanData = [response.data];
          }
        }
        
        console.log("[Week] Final diet plan data:", dietPlanData);
        setDietPlan((prevDietPlan) => ({
          ...prevDietPlan,
          [selected]: dietPlanData,
        }));
        setLoading(false);
      } catch (error) {
        console.error("[Week] Error fetching diet plan:", error);
        setLoading(false);
      }
    };
    if (selected !== -1) {
      setLoading(true);
      fetchData();
    }
  }, [selected]);

  return (
    <div className="text-center space-y-6 my-10">
      <h2 className="text-2xl md:text-3xl font-medium">
        Start meal plan each week on:
      </h2>
      <div className="flex flex-wrap justify-center gap-2">
        {days.map((day, index) => (
          <button
            key={index}
            className={`btn rounded-md ${
              selected !== index ? "btn-outline hover:" : ""
            }bg-emerald-500 shadow-md`}
            onClick={() => setSelected(index)}
          >
            {day}
          </button>
        ))}
      </div>
      {loading && <Loading />}
      {!loading && dietPlan[selected] && (
        <DietPlan plan={dietPlan[selected]} day={days[selected]} />
      )}
    </div>
  );
}
