import { useEffect, useState } from "react";
import {
  getAllSubWarehouse,
  createSubWarehouse,
  updateSubWarehouse,
  deleteSubWarehouse,
  getAllWarehouse,
  SubWarehouse,
  Warehouse,
  CreateSubWarehouseDto,
  UpdateSubWarehouseDto,
} from "@/services/subWarehouseService";
import { useRouter } from "next/navigation";

export default function SubWarehousePage() {
  const [subWarehouses, setSubWarehouses] = useState<SubWarehouse[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const [editingItem, setEditingItem] = useState<SubWarehouse | null>(null);
  const [formData, setFormData] = useState<CreateSubWarehouseDto>({
    warehouse_id: 0,
    name: "",
    address: "",
  });

  // phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [gotoPage, setGotoPage] = useState("");

  useEffect(() => {
    fetchWarehouses();
    fetchSubWarehouses();
  }, []);

  const fetchWarehouses = async () => {
    try {
      const data = await getAllWarehouse();
      setWarehouses(data);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách kho cha:", error);
    }
  };

  const fetchSubWarehouses = async () => {
    try {
      const data = await getAllSubWarehouse();
      setSubWarehouses(data);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách kho con:", error);
    }
  };

  const handleEdit = (item: SubWarehouse) => {
    setEditingItem(item);
    setFormData({
      warehouse_id: item.warehouse.warehouse_id,
      name: item.name,
      address: item.address || "",
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Bạn có chắc muốn xóa kho con này?")) {
      await deleteSubWarehouse(id);
      fetchSubWarehouses();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        const payload: UpdateSubWarehouseDto = { ...formData };
        await updateSubWarehouse(editingItem.sub_id, payload);
      } else {
        await createSubWarehouse(formData);
      }
      setShowForm(false);
      setEditingItem(null);
      setFormData({ warehouse_id: 0, name: "", address: "" });
      fetchSubWarehouses();
    } catch (error) {
      console.error("Lỗi khi lưu kho con:", error);
    }
  };

  // ================= Phân trang =================
  const totalPages = Math.ceil(subWarehouses.length / itemsPerPage);

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentItems = subWarehouses.slice(indexOfFirst, indexOfLast);

  const renderPageNumbers = () => {
    const pages: (number | string)[] = [];
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - 1 && i <= currentPage + 1)
      ) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== "...") {
        pages.push("...");
      }
    }
    return pages;
  };

  const handleGotoPage = () => {
    let page = Number(gotoPage);
    if (!isNaN(page)) {
      if (page < 1) page = 1;
      if (page > totalPages) page = totalPages;
      setCurrentPage(page);
      setGotoPage("");
    }
  };

  // ==============================================

  return (
    <div className="p-6 bg-gray-50 min-h-screen font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-2xl md:text-3xl font-bold text-blue-800 flex items-center gap-2">
          🏗️ Quản lý kho con
        </h1>
        <div className="flex flex-wrap gap-3">
          <button
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-xl shadow hover:from-blue-600 hover:to-blue-700 hover:shadow-md transition-all duration-300"
            onClick={() => {
              setShowForm(true);
              setEditingItem(null);
              setFormData({ warehouse_id: 0, name: "", address: "" });
            }}
          >
            ➕ Thêm kho con
          </button>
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
                  onClick={() => router.push("/")}
                  className="block w-full text-left px-4 py-2 hover:bg-blue-50 transition"
                >
                  🚀 StockFlow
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
      </div>

      {/* Form thêm/sửa */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 bg-white p-6 rounded-2xl shadow-md border border-gray-100 animate-fadeIn"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            {editingItem ? "✏️ Chỉnh sửa kho con" : "➕ Thêm kho con mới"}
          </h2>

          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block font-medium mb-1">Kho cha</label>
              <select
                value={formData.warehouse_id}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    warehouse_id: Number(e.target.value),
                  })
                }
                className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-400 outline-none"
                required
              >
                <option value={0}>Chọn kho cha</option>
                {warehouses.map((w) => (
                  <option key={w.warehouse_id} value={w.warehouse_id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium mb-1">Tên kho con</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-400 outline-none"
                required
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Địa chỉ</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-400 outline-none"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="bg-green-500 text-white px-5 py-2 rounded-lg shadow hover:bg-green-600 transition-all duration-300"
            >
              💾 Lưu
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="bg-gray-400 text-white px-5 py-2 rounded-lg shadow hover:bg-gray-500 transition-all duration-300"
            >
              ❌ Hủy
            </button>
          </div>
        </form>
      )}

      {/* Bảng dữ liệu */}
      <div className="overflow-x-auto bg-white rounded-2xl shadow-md border border-gray-100 animate-fadeIn">
        <table className="min-w-full border-collapse">
          <thead className="bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800">
            <tr>
              <th className="border px-4 py-3 text-left">ID</th>
              <th className="border px-4 py-3 text-left">Tên kho con</th>
              <th className="border px-4 py-3 text-left">Kho cha</th>
              <th className="border px-4 py-3 text-left">Địa chỉ</th>
              <th className="border px-4 py-3 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.length > 0 ? (
              currentItems.map((sw) => (
                <tr
                  key={sw.sub_id}
                  className="hover:bg-blue-50 transition duration-200"
                >
                  <td className="border px-4 py-2">{sw.sub_id}</td>
                  <td className="border px-4 py-2">{sw.name}</td>
                  <td className="border px-4 py-2">{sw.warehouse.name}</td>
                  <td className="border px-4 py-2">{sw.address || "-"}</td>
                  <td className="border px-4 py-2 text-center flex justify-center gap-3">
                    <button
                      className="bg-yellow-400 text-white px-3 py-1 rounded-lg shadow hover:bg-yellow-500 transition"
                      onClick={() => handleEdit(sw)}
                    >
                      ✏️ Sửa
                    </button>
                    <button
                      className="bg-red-500 text-white px-3 py-1 rounded-lg shadow hover:bg-red-600 transition"
                      onClick={() => handleDelete(sw.sub_id)}
                    >
                      🗑️ Xóa
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center py-4 text-gray-500">
                  Không có dữ liệu kho con
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Phân trang */}
      <div className="flex flex-col items-center justify-center mt-8 gap-4">
        <div className="flex items-center space-x-2">
          <button
            className="px-3 py-1 border rounded-lg disabled:opacity-50 hover:bg-gray-100 transition"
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
                className={`px-3 py-1 border rounded-lg transition ${
                  currentPage === page
                    ? "bg-blue-500 text-white shadow-md"
                    : "hover:bg-gray-100"
                }`}
              >
                {page}
              </button>
            )
          )}

          <button
            className="px-3 py-1 border rounded-lg disabled:opacity-50 hover:bg-gray-100 transition"
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
          >
            &gt;
          </button>
        </div>

        {/* Đến trang */}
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

      {/* Hiệu ứng */}
      <style jsx>{`
        @keyframes fadeIn {
          0% {
            opacity: 0;
            transform: translateY(10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}
