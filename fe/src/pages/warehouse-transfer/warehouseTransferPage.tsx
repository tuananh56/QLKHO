"use client";

import { useEffect, useState } from "react";
import {
  getAllWarehouse,
  Warehouse,
  getAllSubWarehouse,
  SubWarehouse,
} from "@/services/subWarehouseService";
import {
  getAllTransfers,
  createTransfer,
  WarehouseTransfer,
} from "@/services/warehousetransferService";
import { getAllProducts, Product } from "@/services/productService";
import { useRouter } from "next/navigation";

export default function WarehouseTransferPage() {
  const [transfers, setTransfers] = useState<WarehouseTransfer[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [subWarehouses, setSubWarehouses] = useState<SubWarehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const router = useRouter();
  const [formData, setFormData] = useState({
    productId: 0,
    fromWarehouseId: 0,
    toSubWarehouseId: 0,
    quantity: 0,
    note: "",
  });
  const [showForm, setShowForm] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;
  const [menuOpen, setMenuOpen] = useState(false);
  // Search & Sort
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const [gotoPage, setGotoPage] = useState(1);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [t, w, s, p] = await Promise.all([
        getAllTransfers(),
        getAllWarehouse(),
        getAllSubWarehouse(),
        getAllProducts(),
      ]);
      setTransfers(t);
      setWarehouses(w);
      setSubWarehouses(s);
      setProducts(p);
    } catch (error) {
      console.error("Lỗi fetch data:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formData.productId ||
      !formData.fromWarehouseId ||
      !formData.toSubWarehouseId ||
      formData.quantity <= 0
    ) {
      alert("Vui lòng nhập đầy đủ thông tin");
      return;
    }
    try {
      await createTransfer({
        product_id: formData.productId,
        from_warehouse_id: formData.fromWarehouseId,
        to_sub_warehouse_id: formData.toSubWarehouseId,
        quantity: formData.quantity,
        note: formData.note,
      });
      setShowForm(false);
      setFormData({
        productId: 0,
        fromWarehouseId: 0,
        toSubWarehouseId: 0,
        quantity: 0,
        note: "",
      });
      fetchData();
    } catch (error) {
      console.error(error);
      alert("Lỗi tạo chuyển kho");
    }
  };

  // Filter & Sort
  const sortedTransfers = [...transfers].sort((a, b) => {
    const dateA = new Date(a.transfer_date).getTime();
    const dateB = new Date(b.transfer_date).getTime();
    return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
  });

  const filteredTransfers = sortedTransfers.filter(
    (t) =>
      t.product.name.toLowerCase().includes(search.toLowerCase()) ||
      t.fromWarehouse.name.toLowerCase().includes(search.toLowerCase()) ||
      t.toSubWarehouse.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredTransfers.length / rowsPerPage);
  const currentData = filteredTransfers.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const renderPageNumbers = () => {
    let pages: (number | "...")[] = [];
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - 2 && i <= currentPage + 2)
      ) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== "...") {
        pages.push("...");
      }
    }
    return pages;
  };

  const handleGotoPage = () => {
    let page = Math.min(Math.max(Number(gotoPage), 1), totalPages);
    setCurrentPage(page);
  };

  return (
    <div className="p-6 bg-gradient-to-br from-blue-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 bg-white p-5 rounded-2xl shadow-md border border-gray-200">
        <h1 className="text-3xl font-extrabold flex items-center gap-3">
          <span className="text-4xl">🔄</span>
          <span className="bg-gradient-to-r from-blue-600 to-sky-400 bg-clip-text text-transparent drop-shadow-sm">
            Chuyển sản phẩm từ kho chính sang kho con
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
                onClick={() => router.push("/warehouse/warehousePage")}
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
                🏭 Danh Sách Kho
              </button>
              <button
                onClick={() => router.push("/")}
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
              >
                🚀 StockFlow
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
          placeholder="🔍 Tìm kiếm sản phẩm / kho..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="border border-gray-300 rounded-lg px-4 py-2 flex-1 focus:ring-2 focus:ring-blue-400 outline-none"
        />

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
        >
          <option value="desc">Mới nhất → Cũ nhất</option>
          <option value="asc">Cũ nhất → Mới nhất</option>
        </select>

        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg shadow transition-all duration-300"
          onClick={() => setShowForm(true)}
        >
          ➕ Thêm chuyển kho
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white shadow-lg rounded-2xl p-5 mb-6 border border-gray-200">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-1">Sản phẩm</label>
                <select
                  value={formData.productId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      productId: Number(e.target.value),
                    })
                  }
                  className="border px-3 py-2 w-full rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                >
                  <option value={0}>Chọn sản phẩm</option>
                  {products.map((p) => (
                    <option key={p.product_id} value={p.product_id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Kho chính</label>
                <select
                  value={formData.fromWarehouseId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      fromWarehouseId: Number(e.target.value),
                    })
                  }
                  className="border px-3 py-2 w-full rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                >
                  <option value={0}>Chọn kho chính</option>
                  {warehouses
                    .filter((w) => w.is_main)
                    .map((w) => (
                      <option key={w.warehouse_id} value={w.warehouse_id}>
                        {w.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Kho con</label>
                <select
                  value={formData.toSubWarehouseId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      toSubWarehouseId: Number(e.target.value),
                    })
                  }
                  className="border px-3 py-2 w-full rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                >
                  <option value={0}>Chọn kho con</option>
                  {subWarehouses.map((s) => (
                    <option key={s.sub_id} value={s.sub_id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Số lượng</label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      quantity: Number(e.target.value),
                    })
                  }
                  className="border px-3 py-2 w-full rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Ghi chú</label>
                <input
                  type="text"
                  value={formData.note}
                  onChange={(e) =>
                    setFormData({ ...formData, note: e.target.value })
                  }
                  className="border px-3 py-2 w-full rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg shadow transition-all duration-300"
              >
                Lưu
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-400 hover:bg-gray-500 text-white px-5 py-2 rounded-lg shadow transition-all duration-300"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto bg-white shadow-lg rounded-2xl border border-gray-200">
        <table className="min-w-full text-center border-collapse">
          <thead className="bg-gradient-to-r from-blue-100 to-blue-200 text-blue-900 font-semibold">
            <tr>
              <th className="border px-4 py-2">ID</th>
              <th className="border px-4 py-2">Sản phẩm</th>
              <th className="border px-4 py-2">Kho chính</th>
              <th className="border px-4 py-2">Kho con</th>
              <th className="border px-4 py-2">Số lượng</th>
              <th className="border px-4 py-2">Ngày chuyển</th>
              <th className="border px-4 py-2">Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            {currentData.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-gray-500">
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              currentData.map((t, idx) => (
                <tr
                  key={t.transfer_id}
                  className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  <td className="border px-4 py-2">{t.transfer_id}</td>
                  <td className="border px-4 py-2">{t.product.name}</td>
                  <td className="border px-4 py-2">{t.fromWarehouse.name}</td>
                  <td className="border px-4 py-2">{t.toSubWarehouse.name}</td>
                  <td className="border px-4 py-2">{t.quantity}</td>
                  <td className="border px-4 py-2">
                    {new Date(t.transfer_date).toLocaleString()}
                  </td>
                  <td className="border px-4 py-2">{t.note || "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col items-center mt-6 gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            &lt;
          </button>
          {renderPageNumbers().map((page, i) =>
            page === "..." ? (
              <span key={i} className="px-2">
                ...
              </span>
            ) : (
              <button
                key={i}
                onClick={() => setCurrentPage(page as number)}
                className={`px-3 py-1 border rounded ${
                  currentPage === page ? "bg-blue-500 text-white" : ""
                }`}
              >
                {page}
              </button>
            )
          )}
          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            &gt;
          </button>
        </div>

        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm">
          <span>Đến trang</span>
          <input
            type="number"
            value={gotoPage}
            onChange={(e) => setGotoPage(Number(e.target.value))}
            className="border px-2 py-1 w-16 text-center rounded"
          />
          <button
            onClick={handleGotoPage}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg transition"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
