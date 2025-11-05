"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useRef } from "react";

export interface StockInItem {
  stock_in_id: number;
  product: string;
  warehouse: string | null;
  quantity: number;
  date_in: string;
  manufacturer: string | null;
  note: string;
}

export default function StockInPage() {
  const router = useRouter();
  const [stockIns, setStockIns] = useState<StockInItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [sort, setSort] = useState<"asc" | "desc">("desc");

  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [menuOpen, setMenuOpen] = useState(false);

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchStockIns = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `http://localhost:4001/stock-in?search=${debouncedSearch}&sort=${sort}`
      );
      if (!res.ok) throw new Error("Failed to fetch data");
      const data: StockInItem[] = await res.json();
      setStockIns(data);
      setCurrentPage(1);
      setSelectedIds([]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStockIns();
  }, [debouncedSearch, sort]);

  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc muốn xóa phiếu nhập này?")) return;

    const res = await fetch(`http://localhost:4001/stock-in/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      alert("Xóa thất bại");
    } else {
      setStockIns(stockIns.filter((s) => s.stock_in_id !== id));
      setSelectedIds(selectedIds.filter((sid) => sid !== id));
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return alert("Chưa chọn phiếu nào");
    if (!confirm(`Bạn có chắc muốn xóa ${selectedIds.length} phiếu nhập này?`))
      return;

    try {
      await Promise.all(
        selectedIds.map((id) =>
          fetch(`http://localhost:4001/stock-in/${id}`, { method: "DELETE" })
        )
      );
      setStockIns(stockIns.filter((s) => !selectedIds.includes(s.stock_in_id)));
      setSelectedIds([]);
    } catch (err) {
      alert("Xóa thất bại");
    }
  };

  // Phân trang logic
  const totalPages = Math.ceil(stockIns.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStockIns = stockIns.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const renderPageNumbers = () => {
    const pageNumbers: (number | string)[] = [];
    const maxPagesToShow = 2;
    const total = totalPages;

    if (total <= 4) {
      for (let i = 1; i <= total; i++) pageNumbers.push(i);
    } else {
      pageNumbers.push(1);

      if (currentPage > maxPagesToShow + 1) pageNumbers.push("...");

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(total - 1, currentPage + 1);

      for (let i = start; i <= end; i++) pageNumbers.push(i);

      if (currentPage < total - maxPagesToShow) pageNumbers.push("...");

      pageNumbers.push(total);
    }

    return pageNumbers.map((p, idx) =>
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
          }}
        >
          {p}
        </button>
      )
    );
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImportExcel = async () => {
    if (!fileInputRef.current?.files?.length) return alert("Chưa chọn file");

    const file = fileInputRef.current.files[0];
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:4001/import/stock-in", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Import thất bại");
      const data = await res.json();
      alert(`Import thành công: ${data.total} phiếu nhập`);
      fetchStockIns(); // load lại danh sách sau khi import
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <p className="p-4">Loading...</p>;
  if (error) return <p className="p-4 text-red-500">Error: {error}</p>;

  return (
    <div className="p-6 bg-gradient-to-br from-blue-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 bg-white p-5 rounded-2xl shadow-md border border-gray-200">
        <h1 className="text-4xl font-extrabold flex items-center gap-3">
          <span className="text-5xl">📥</span>
          <span className="bg-gradient-to-r from-blue-600 to-sky-400 bg-clip-text text-transparent drop-shadow-sm">
            Quản lý phiếu nhập
          </span>
        </h1>

        {/* Hamburger Menu */}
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
                onClick={() => router.push("/")}
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
               🚀 StockFlow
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
                onClick={() => router.push("/warehouse-transfer/warehouseTransferPage")}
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

      {/* Toolbar */}
      <div className="bg-white shadow-md rounded-2xl p-5 mb-6 flex flex-wrap gap-3 items-center border border-gray-100">
        <input
          type="text"
          placeholder="🔍 Tìm kiếm phiếu nhập..."
          className="border border-gray-300 rounded-lg px-4 py-2 flex-1 focus:ring-2 focus:ring-blue-400 outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
          value={sort}
          onChange={(e) => setSort(e.target.value as "asc" | "desc")}
        >
          <option value="desc">Mới nhất</option>
          <option value="asc">Cũ nhất</option>
        </select>

        <button
          className="bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-700 hover:to-sky-600 text-white px-5 py-2 rounded-lg shadow transition-all duration-300"
          onClick={() => router.push("create")}
        >
          ➕ Thêm phiếu nhập
        </button>

        <button
          className="bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-700 hover:to-rose-600 text-white px-5 py-2 rounded-lg shadow transition-all duration-300"
          onClick={handleDeleteSelected}
        >
          🗑️ Xóa đã chọn
        </button>

        <input
          type="file"
          accept=".xlsx,.xls"
          ref={fileInputRef}
          style={{ display: "none" }}
          onChange={handleImportExcel}
        />

        <button
          className="bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white px-5 py-2 rounded-lg shadow transition-all duration-300"
          onClick={() => fileInputRef.current?.click()}
        >
          📂 Import Excel
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white shadow-lg rounded-2xl border border-gray-200">
        <table className="min-w-full rounded-2xl overflow-hidden">
          <thead className="bg-gradient-to-r from-blue-100 to-blue-200 text-blue-900 font-semibold text-sm uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3 text-center border">✓</th>
              <th className="px-4 py-3 border">ID</th>
              <th className="px-4 py-3 border">Sản phẩm</th>
              <th className="px-4 py-3 border">Kho</th>
              <th className="px-4 py-3 border">Số lượng</th>
              <th className="px-4 py-3 border">Ngày nhập</th>
              <th className="px-4 py-3 border">Nhà sản xuất</th>
              <th className="px-4 py-3 border">Ghi chú</th>
              <th className="px-4 py-3 border">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {currentStockIns.length > 0 ? (
              currentStockIns.map((s) => (
                <tr
                  key={s.stock_in_id}
                  className="hover:bg-blue-50 transition-all duration-200 text-center"
                >
                  <td className="border px-3 py-2">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(s.stock_in_id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIds([...selectedIds, s.stock_in_id]);
                        } else {
                          setSelectedIds(
                            selectedIds.filter((id) => id !== s.stock_in_id)
                          );
                        }
                      }}
                    />
                  </td>
                  <td className="border px-3 py-2">{s.stock_in_id}</td>
                  <td className="border px-3 py-2">{s.product}</td>
                  <td className="border px-3 py-2">{s.warehouse ?? "-"}</td>
                  <td className="border px-3 py-2">{s.quantity}</td>
                  <td className="border px-3 py-2">
                    {new Date(s.date_in).toLocaleString()}
                  </td>
                  <td className="border px-3 py-2">{s.manufacturer ?? "-"}</td>
                  <td className="border px-3 py-2">{s.note ?? "-"}</td>
                  <td className="border px-3 py-2 flex justify-center gap-3">
                    <button
                      className="text-blue-600 hover:text-blue-800 font-semibold transition"
                      onClick={() => router.push(`/stock-in/${s.stock_in_id}`)}
                    >
                      ✏️ Sửa
                    </button>
                    <button
                      className="text-red-600 hover:text-red-800 font-semibold transition"
                      onClick={() => handleDelete(s.stock_in_id)}
                    >
                      🗑️ Xóa
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={9}
                  className="text-center py-8 text-gray-500 text-lg"
                >
                  Không có dữ liệu phiếu nhập.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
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
    </div>
  );
}
