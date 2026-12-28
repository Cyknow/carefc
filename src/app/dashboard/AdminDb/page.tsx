"use client";

import React from "react";

export default function DashboardLayoutPage() {
  // Mock Metric Data Structures 
  const statisticsKPI = [
    { title: "Total Care Registries", value: "1,482", variance: "+12% vs last month", status: "up" },
    { title: "Active Gateway Webhooks", value: "99.94%", variance: "Optimal Status Node", status: "stable" },
    { title: "Dispatched OTP Logs (Brevo)", value: "329", variance: "Daily Volume Metric", status: "up" },
  ];

  const verificationLogs = [
    { id: "TXN-8842", email: "client.alpha@gmail.com", process: "OTP Authorization", time: "2 mins ago", status: "Complete" },
    { id: "TXN-8841", email: "developer.test+99@gmail.com", process: "Profile Activation", time: "14 mins ago", status: "Complete" },
    { id: "TXN-8840", email: "partner.node@werencare.dev", process: "Security Shake", time: "1 hr ago", status: "Failed" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* 1. Left Vertical Structural Sidebar */}
      <aside className="w-64 bg-blue-950 text-white flex flex-col hidden md:flex">
        <div className="p-6 border-b border-blue-900">
          <h1 className="text-xl font-black uppercase tracking-wider text-amber-400">Weren Care</h1>
          <span className="text-xs text-blue-300 font-mono">Control Management Node</span>
        </div>
        <nav className="flex-1 p-4 space-y-2 text-sm font-medium">
          <a href="#" className="block py-2.5 px-4 rounded bg-blue-900 text-white">🎛️ System Analytics</a>
          <a href="#" className="block py-2.5 px-4 rounded text-blue-100 hover:bg-blue-900 transition">👥 User Accounts</a>
          <a href="#" className="block py-2.5 px-4 rounded text-blue-100 hover:bg-blue-900 transition">📨 Brevo Email Logs</a>
          <a href="#" className="block py-2.5 px-4 rounded text-blue-100 hover:bg-blue-900 transition">⚙️ Gateway Config</a>
        </nav>
        <div className="p-4 border-t border-blue-900 text-xs text-center text-blue-400">
          System Instance: v2.4.0-Prod
        </div>
      </aside>

      {/* 2. Primary Workspace Body */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar Workspace Header strip */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8">
          <div className="text-lg font-bold text-gray-800">Operational Infrastructure Health</div>
          <div className="flex items-center gap-4">
            <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm text-gray-600 font-medium font-mono">ctsnlgroup@gmail.com</span>
            <button 
              onClick={() => window.location.href = "/auth/login"}
              className="text-xs font-semibold px-3 py-1.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Terminate Session
            </button>
          </div>
        </header>

        {/* Dynamic Metric Grid Content Viewport */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* Top KPI Blocks Row Layout */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {statisticsKPI.map((kpi, idx) => (
              <div key={idx} className="bg-white p-6 border border-gray-200 rounded-xl shadow-sm">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">{kpi.title}</div>
                <div className="text-3xl font-extrabold text-gray-950 mt-2 font-mono">{kpi.value}</div>
                <div className={`text-xs mt-2 font-medium ${kpi.status === "up" ? "text-green-600" : "text-blue-600"}`}>
                  {kpi.variance}
                </div>
              </div>
            ))}
          </div>

          {/* Detailed Structural Audit Logs Block */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Recent API Pipeline Traffic Logs</h3>
              <span className="text-xs bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full font-bold">Live Streams</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-100 text-xs font-bold uppercase text-gray-500 tracking-wider">
                  <tr>
                    <th className="px-6 py-3">Transaction ID</th>
                    <th className="px-6 py-3">Actor Target Email</th>
                    <th className="px-6 py-3">Process Pipeline Type</th>
                    <th className="px-6 py-3">Timestamp</th>
                    <th className="px-6 py-3">Delivery Response</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {verificationLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 font-mono font-bold text-gray-900">{log.id}</td>
                      <td className="px-6 py-4">{log.email}</td>
                      <td className="px-6 py-4 font-medium text-gray-800">{log.process}</td>
                      <td className="px-6 py-4 text-xs text-gray-400">{log.time}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold ${
                          log.status === "Complete" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}