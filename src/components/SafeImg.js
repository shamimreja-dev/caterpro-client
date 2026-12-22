"use client";
import { useState } from "react";
import { UtensilsCrossed } from "lucide-react";

export default function SafeImg({ src, alt = "", className = "" }) {
  const [bad, setBad] = useState(false);
  if (!src || bad)
    return <div className={`flex items-center justify-center bg-wine-100 text-wine-700 ${className}`}><UtensilsCrossed className="h-8 w-8" /></div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} className={`object-cover ${className}`} />;
}