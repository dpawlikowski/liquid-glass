import { useState, useEffect } from "react";

const DAYS   = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function snapshot() {
  const now = new Date();
  return {
    hh:   now.getHours().toString().padStart(2, "0"),
    mm:   now.getMinutes().toString().padStart(2, "0"),
    ss:   now.getSeconds().toString().padStart(2, "0"),
    date: `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`,
    now,
  };
}

export function useClock() {
  const [tick, setTick] = useState(snapshot);

  useEffect(() => {
    const id = setInterval(() => setTick(snapshot()), 1000);
    return () => clearInterval(id);
  }, []);

  return tick;
}
