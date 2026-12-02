"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type MonitoringTimelinePoint = {
  time: string;
  throughput: number;
  avgLatency: number;
  p95Latency: number;
  cpu: number;
  memory: number;
};

export type LatencyBarDatum = {
  percentile: string;
  duration: number;
  fill: string;
};

export type StatusPieDatum = {
  name: string;
  value: number;
  color: string;
};

export function ThroughputLatencyAreaChart({
  timeline,
}: {
  timeline: MonitoringTimelinePoint[];
}) {
  if (timeline.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-[12px] text-[#8c9196]">
        Collecting telemetry samples...
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={timeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="colorThroughput" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#008060" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#008060" stopOpacity={0.0} />
          </linearGradient>
          <linearGradient id="colorP95" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
        <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#8c9196" }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#8c9196" }} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            backgroundColor: "#ffffff",
            borderColor: "#e3e3e3",
            borderRadius: "10px",
            fontSize: "12px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
          }}
        />
        <Area
          type="monotone"
          dataKey="throughput"
          name="Throughput (req/s)"
          stroke="#008060"
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#colorThroughput)"
        />
        <Area
          type="monotone"
          dataKey="p95Latency"
          name="p95 Latency (ms)"
          stroke="#7c3aed"
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#colorP95)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function LatencyPercentilesBarChart({
  data,
}: {
  data: LatencyBarDatum[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
        <XAxis dataKey="percentile" tick={{ fontSize: 11, fill: "#8c9196" }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#8c9196" }} tickLine={false} axisLine={false} unit="ms" />
        <Tooltip
          contentStyle={{
            backgroundColor: "#ffffff",
            borderColor: "#e3e3e3",
            borderRadius: "10px",
            fontSize: "12px",
          }}
        />
        <Bar dataKey="duration" name="Duration (ms)" radius={[4, 4, 0, 0]}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatusDistributionPieChart({
  data,
}: {
  data: StatusPieDatum[];
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-[12px] text-[#8c9196]">
        No traffic recorded yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={75}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}
