"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAllInventory } from "../../services/inventoryService";
import { InventoryItem } from "../../types";

const InventoryPage = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [gotoPage, setGotoPage] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const itemsPerPage = 10;
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const rawData: InventoryItem[] = await getAllInventory();
        setInventory(rawData);
      } catch (error) {
        console.error("Lỗi khi load tồn kho:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading)
    return (
      <p className="text-center text-gray-500 mt-10 animate-pulse">
        Đang tải dữ liệu...
      </p>
    );

  const filteredData = inventory.filter(
    (item) =>
      item.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.warehouse.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  const handleGotoPage = () => {
    const pageNum = parseInt(gotoPage, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum);
    }
    setGotoPage("");
  };

  const renderPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1, 2);
      if (currentPage > 3) pages.push("...");
      if (currentPage > 2 && currentPage < totalPages - 1)
        pages.push(currentPage);
      if (currentPage < totalPages - 2) pages.push("...");
      pages.push(totalPages - 1, totalPages);
    }
    return pages;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-8 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-800 flex items-center gap-3">
          📦{" "}
          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg shadow-sm">
            Quản lý tồn kho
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
                onClick={() => router.push("/")}
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
                🚀 StockFlow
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
                onClick={() => router.push("/report/monthly")}
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
                📊 Báo cáo tháng
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-8 max-w-lg mx-auto w-full">
        <input
          type="text"
          placeholder="🔍 Tìm kiếm sản phẩm hoặc kho..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full px-5 py-3 rounded-xl border border-gray-300 focus:ring-4 focus:ring-blue-300 outline-none shadow-sm transition placeholder-gray-400"
        />
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto bg-white shadow-2xl rounded-2xl border border-gray-100 animate-fadeIn">
        <table className="min-w-full border-collapse rounded-xl overflow-hidden">
          <thead className="bg-gradient-to-r from-blue-100 to-blue-200">
            <tr>
              <th className="px-6 py-4 text-left text-gray-700 font-semibold uppercase tracking-wider">
                Tên sản phẩm
              </th>
              <th className="px-6 py-4 text-left text-gray-700 font-semibold uppercase tracking-wider">
                Kho
              </th>
              <th className="px-6 py-4 text-center text-gray-700 font-semibold uppercase tracking-wider">
                Số lượng hiện có
              </th>
            </tr>
          </thead>
          <tbody>
            {currentData.length > 0 ? (
              currentData.map((item, index) => {
                let color = "text-gray-800";
                let icon = "✅";

                if (item.quantity === 0) {
                  color = "text-red-600 font-bold";
                  icon = "❌";
                } else if (item.quantity < 50) {
                  color = "text-yellow-600 font-semibold";
                  icon = "⚠️";
                } else {
                  color = "text-green-600 font-semibold";
                }

                return (
                  <tr
                    key={index}
                    className={`transition duration-300 ease-in-out hover:bg-blue-50 hover:shadow-md ${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    }`}
                  >
                    <td className="px-6 py-4">{item.product}</td>
                    <td className="px-6 py-4">{item.warehouse}</td>
                    <td className={`px-6 py-4 text-center ${color}`}>
                      {item.quantity} {icon}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={3}
                  className="px-6 py-6 text-center text-gray-500 italic"
                >
                  Không có dữ liệu tồn kho 😔
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col md:flex-row justify-center items-center mt-8 gap-6 text-center">
        <div className="flex items-center space-x-2">
          <button
            className="px-3 py-1 border rounded-lg disabled:opacity-50 hover:bg-gray-200 transition"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            &lt;
          </button>

          {renderPageNumbers().map((page, i) =>
            page === "..." ? (
              <span key={i} className="px-2 text-gray-500">
                ...
              </span>
            ) : (
              <button
                key={i}
                onClick={() => setCurrentPage(page as number)}
                className={`px-3 py-1 border rounded-lg transition-all duration-200 ${
                  currentPage === page
                    ? "bg-blue-600 text-white shadow-md"
                    : "hover:bg-gray-100"
                }`}
              >
                {page}
              </button>
            )
          )}

          <button
            className="px-3 py-1 border rounded-lg disabled:opacity-50 hover:bg-gray-200 transition"
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
          >
            &gt;
          </button>
        </div>

        {/* Go to page */}
        <div className="flex items-center space-x-2 text-sm">
          <span>Đến trang</span>
          <div className="flex items-center border rounded-lg overflow-hidden">
            <input
              type="number"
              value={gotoPage}
              onChange={(e) => setGotoPage(e.target.value)}
              className="w-16 px-2 py-1 outline-none"
            />
            <button
              onClick={handleGotoPage}
              className="px-3 py-1 bg-blue-500 text-white hover:bg-blue-600 transition"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryPage;
