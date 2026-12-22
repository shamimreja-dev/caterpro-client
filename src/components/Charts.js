"use client";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { STATUS_LABELS } from "@/lib/constants";

const COLORS = ["#6b1a35", "#eeb02a", "#9fba4a", "#4b7bb5", "#c2410c", "#7c3aed", "#64748b"];
const Box = ({ title, children, empty }) => (
  <div className="card p-5">
    <h3 className="mb-4 text-lg font-semibold text-wine-900">{title}</h3>
    {empty ? <p className="py-16 text-center text-sm text-ink/50">No data yet</p> : <div className="h-64">{children}</div>}
  </div>
);

export const RevenueChart = ({ data = [], title = "Monthly revenue" }) => (
  <Box title={title} empty={!data.length}>
    <ResponsiveContainer><BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} width={55} />
      <Tooltip formatter={(v) => `৳${Number(v).toLocaleString()}`} /><Bar dataKey="revenue" fill="#6b1a35" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
  </Box>
);
export const StatusChart = ({ data = [], title = "Booking status distribution" }) => (
  <Box title={title} empty={!data.length}>
    <ResponsiveContainer><PieChart><Pie data={data.map((d) => ({ ...d, name: STATUS_LABELS[d.name] || d.name }))} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>
      {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer>
  </Box>
);
export const BarList = ({ data = [], title, dataKey = "bookings", nameKey = "name", color = "#eeb02a" }) => (
  <Box title={title} empty={!data.length}>
    <ResponsiveContainer><BarChart data={data} layout="vertical" margin={{ left: 10 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" fontSize={12} allowDecimals={false} />
      <YAxis type="category" dataKey={nameKey} width={110} fontSize={11} tickFormatter={(v) => (String(v).length > 16 ? String(v).slice(0, 15) + "…" : v)} />
      <Tooltip /><Bar dataKey={dataKey} fill={color} radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer>
  </Box>
);