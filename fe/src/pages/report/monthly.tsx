"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useRouter } from "next/navigation";

interface MonthlyReport {
  month: number;
  total_quantity: number;
}

export default function MonthlyReportPage() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [stockInReport, setStockInReport] = useState<MonthlyReport[]>([]);
  const [stockOutReport, setStockOutReport] = useState<MonthlyReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    fetchReports();
  }, [year]);

  const fetchReports = async () => {
    setLoading(true);
    setError("");
    try {
      const [inRes, outRes] = await Promise.all([
        axios.get<MonthlyReport[]>(
          `http://localhost:4001/stock-in/report/monthly?year=${year}`
        ),
        axios.get<MonthlyReport[]>(
          `http://localhost:4001/stock-out/report/monthly?year=${year}`
        ),
      ]);
      setStockInReport(inRes.data);
      setStockOutReport(outRes.data);
    } catch (err: any) {
      setError(err.message || "Lỗi khi lấy dữ liệu báo cáo");
    } finally {
      setLoading(false);
    }
  };

  const chartData = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const inQty =
      stockInReport.find((r) => r.month === month)?.total_quantity || 0;
    const outQty =
      stockOutReport.find((r) => r.month === month)?.total_quantity || 0;
    return {
      month: `Tháng ${month}`,
      Nhập: inQty,
      Xuất: outQty,
      difference: inQty - outQty,
    };
  });

  const totalIn = chartData.reduce((acc, cur) => acc + cur.Nhập, 0);
  const totalOut = chartData.reduce((acc, cur) => acc + cur.Xuất, 0);
  const totalDiff = totalIn - totalOut;

  return (
    <div className="p-6 bg-gradient-to-br from-blue-50 to-gray-100 min-h-screen font-sans">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3 text-gray-800">
          📊 Báo cáo nhập/xuất theo tháng - {year}
        </h1>
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex flex-col justify-center items-center w-10 h-10 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
          >
            <span
              className={`block w-6 h-0.5 bg-gray-800 mb-1 transition-transform ${
                menuOpen ? "rotate-45 translate-y-2" : ""
              }`}
            />
            <span
              className={`block w-6 h-0.5 bg-gray-800 mb-1 transition-opacity ${
                menuOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`block w-6 h-0.5 bg-gray-800 transition-transform ${
                menuOpen ? "-rotate-45 -translate-y-2" : ""
              }`}
            />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
              <button
                onClick={() => router.push("/stock-in/StockInPage")}
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
                ➕ Tạo phiếu nhập
              </button>
              <button
                onClick={() => router.push("/stock-out/StockOutPage")}
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
                📤 Tạo phiếu xuất
              </button>
              <button
                onClick={() => router.push("/inventory/inventoryPage")}
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
                📦 Xem tồn kho
              </button>
              <button
                onClick={() => router.push("/subWarehouse/subWarehousePage")}
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
                🏗️ Kho con
              </button>
              <button
                onClick={() => router.push("/warehouse/warehousePage")}
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
                🏭 Danh Sách Kho
              </button>
              <button
                onClick={() =>
                  router.push("/warehouse-transfer/warehouseTransferPage")
                }
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
                🔄 Chuyển Kho
              </button>
              <button
                onClick={() => router.push("/")}
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
                🚀 StockFlow
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Year selector */}
      <div className="mb-6 flex items-center gap-4">
        <label className="font-semibold text-gray-700">Chọn năm:</label>
        <input
          type="number"
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="border border-gray-300 rounded-lg px-3 py-2 w-28 focus:ring-2 focus:ring-blue-400 outline-none"
        />
      </div>

      {loading && <p className="text-gray-500">Đang tải dữ liệu...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-green-600 text-white p-6 rounded-2xl shadow-lg flex flex-col items-center">
              <p className="text-lg font-medium">Tổng nhập</p>
              <p className="text-3xl font-bold mt-2">{totalIn}</p>
            </div>
            <div className="bg-red-600 text-white p-6 rounded-2xl shadow-lg flex flex-col items-center">
              <p className="text-lg font-medium">Tổng xuất</p>
              <p className="text-3xl font-bold mt-2">{totalOut}</p>
            </div>
            <div className="bg-blue-600 text-white p-6 rounded-2xl shadow-lg flex flex-col items-center">
              <p className="text-lg font-medium">Chênh lệch</p>
              <p className="text-3xl font-bold mt-2">{totalDiff}</p>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto mb-10 bg-white rounded-2xl shadow-lg border border-gray-200">
            <table className="min-w-full border-collapse text-center">
              <thead className="bg-gradient-to-r from-green-100 to-green-200 text-green-900 font-semibold">
                <tr>
                  <th className="px-5 py-3 border">Tháng</th>
                  <th className="px-5 py-3 border bg-green-100 text-green-800">
                    Nhập
                  </th>
                  <th className="px-5 py-3 border bg-red-100 text-red-800">
                    Xuất
                  </th>
                  <th className="px-5 py-3 border">Chênh lệch</th>
                </tr>
              </thead>
              <tbody>
                {chartData.map((d, idx) => (
                  <tr
                    key={d.month}
                    className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="px-5 py-3 font-medium">{d.month}</td>
                    <td className="px-5 py-3 text-green-800 font-semibold">
                      {d.Nhập}
                    </td>
                    <td className="px-5 py-3 text-red-800 font-semibold">
                      {d.Xuất}
                    </td>
                    <td
                      className={`px-5 py-3 font-semibold ${
                        d.difference > 0
                          ? "text-green-600"
                          : d.difference < 0
                          ? "text-red-600"
                          : "text-gray-500"
                      }`}
                    >
                      {d.difference > 0 ? "↗️" : d.difference < 0 ? "↘️" : "➡️"}{" "}
                      {Math.abs(d.difference)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Chart */}
          <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
            📊 Biểu đồ nhập/xuất theo tháng
          </h2>
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend verticalAlign="top" />
                {/* Cột Nhập màu xanh lá */}
                <Bar dataKey="Nhập" fill="#16a34a" />{" "}
                {/* #16a34a là xanh lá Tailwind-green-600 */}
                {/* Cột Xuất màu đỏ */}
                <Bar dataKey="Xuất" fill="#b91c1c" /> {/* Tailwind-red-700 */}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
