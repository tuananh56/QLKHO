"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import api from "../../services/api";

interface SubWarehouseSummary {
  name: string;
  quantity: number;
}

interface WarehouseDisplay {
  warehouse: string;
  total_quantity: number;
  sub_warehouses: SubWarehouseSummary[];
}

export default function WarehousePage() {
  const [warehouses, setWarehouses] = useState<WarehouseDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchWarehouses = async () => {
    try {
      setLoading(true);
      const res = await api.get<any[]>("../warehouses/summary");
      const rawData = res.data;

      // Gom nhóm dữ liệu theo warehouse
      const grouped: Record<string, WarehouseDisplay> = {};
      rawData.forEach((item: any) => {
        if (!grouped[item.warehouse]) {
          grouped[item.warehouse] = {
            warehouse: item.warehouse,
            total_quantity: Number(item.quantity_in_warehouse),
            sub_warehouses: [],
          };
        }
        grouped[item.warehouse].sub_warehouses.push({
          name: item.sub_name || "Không có kho con",
          quantity: Number(item.quantity_in_sub || 0),
        });
      });

      // Lọc theo search
      let filtered = Object.values(grouped);
      if (debouncedSearch.trim() !== "") {
        const keyword = debouncedSearch.toLowerCase();
        filtered = filtered
          .map((w) => ({
            ...w,
            sub_warehouses: w.sub_warehouses.filter((sub) =>
              sub.name.toLowerCase().includes(keyword)
            ),
          }))
          .filter(
            (w) =>
              w.warehouse.toLowerCase().includes(keyword) ||
              w.sub_warehouses.length > 0
          );
      }

      setWarehouses(filtered);
      setCurrentPage(1); // reset page
      setError(null);
    } catch (err: any) {
      setError(err.message || "Error fetching warehouse data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarehouses();
  }, [debouncedSearch]);

  // Pagination
  const totalPages = Math.ceil(warehouses.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentWarehouses = warehouses.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const renderPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxPagesToShow = 2;

    if (totalPages <= 4) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > maxPagesToShow + 1) pages.push("...");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - maxPagesToShow) pages.push("...");
      pages.push(totalPages);
    }

    return pages.map((p, idx) =>
      p === "..." ? (
        <span key={idx} className="px-2">
          ...
        </span>
      ) : (
        <button
          key={idx}
          onClick={() => handlePageChange(Number(p))}
          style={{
            padding: "3px 8px",
            border:
              Number(p) === currentPage ? "1px solid blue" : "1px solid gray",
            backgroundColor: Number(p) === currentPage ? "#e0f0ff" : "#fff",
            cursor: "pointer",
          }}
        >
          {p}
        </button>
      )
    );
  };

  if (loading) return <p className="p-4">Loading...</p>;
  if (error) return <p className="p-4 text-red-500">{error}</p>;

  return (
    <div className="p-6 bg-gradient-to-br from-blue-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 bg-white p-5 rounded-2xl shadow-md border border-gray-200">
        <h1 className="text-4xl font-extrabold flex items-center gap-3">
          <span className="text-5xl">🏬</span>
          <span className="bg-gradient-to-r from-blue-600 to-sky-400 bg-clip-text text-transparent drop-shadow-sm">
            Danh sách kho
          </span>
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
                onClick={() => router.push("/")}
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
                🚀 StockFlow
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
                onClick={() => router.push("/report/monthly")}
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
                📊 Báo cáo tháng
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Search & Reset */}
      <div className="bg-white shadow-md rounded-2xl p-5 mb-6 flex flex-wrap gap-3 items-center border border-gray-100">
        <input
          type="text"
          placeholder="🔍 Tìm kiếm kho hoặc kho con..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 flex-1 focus:ring-2 focus:ring-blue-400 outline-none"
        />

        <button
          onClick={() => setSearch("")}
          className="bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-700 hover:to-rose-600 text-white px-5 py-2 rounded-lg shadow transition-all duration-300"
        >
          ❌ Reset
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white shadow-lg rounded-2xl border border-gray-200">
        <table className="min-w-full rounded-2xl overflow-hidden text-center">
          <thead className="bg-gradient-to-r from-blue-100 to-blue-200 text-blue-900 font-semibold text-sm uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3 border">Kho</th>
              <th className="px-4 py-3 border">Tổng số lượng</th>
              <th className="px-4 py-3 border">Kho con</th>
              <th className="px-4 py-3 border">Số lượng sản phẩm kho con</th>
            </tr>
          </thead>

          <tbody>
            {currentWarehouses.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-gray-500 text-lg">
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              currentWarehouses.map((w) =>
                w.sub_warehouses.map((sub, idx) => (
                  <tr
                    key={w.warehouse + idx}
                    className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="border px-4 py-2">{w.warehouse}</td>
                    <td className="border px-4 py-2">{w.total_quantity}</td>
                    <td className="border px-4 py-2">{sub.name}</td>
                    <td className="border px-4 py-2">{sub.quantity}</td>
                  </tr>
                ))
              )
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex flex-col sm:flex-row justify-center items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 border rounded-lg bg-white hover:bg-gray-100 disabled:opacity-40"
            >
              {"<"}
            </button>

            {renderPageNumbers()}

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 border rounded-lg bg-white hover:bg-gray-100 disabled:opacity-40"
            >
              {">"}
            </button>
          </div>

          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm">
            <span className="text-sm text-gray-700">Đến trang</span>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={currentPage}
              onChange={(e) => setCurrentPage(Number(e.target.value))}
              className="border px-2 py-1 w-16 rounded"
            />
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg transition"
              onClick={() => {
                if (currentPage >= 1 && currentPage <= totalPages) {
                  setCurrentPage(currentPage);
                }
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
