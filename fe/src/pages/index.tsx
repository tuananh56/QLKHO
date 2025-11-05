import { useEffect, useState } from "react";
import api from "../services/api";
import Link from "next/link";
import InventoryTable from "../components/InventoryTable";
import StockInTable from "../components/StockInTable";
import StockOutTable from "../components/StockOutTable";
import AlertsTable from "../components/AlertsTable";
import MonthlyChart from "../components/MonthlyChart";
import {
  InventoryItem,
  StockInItem,
  StockOutItem,
  AlertItem,
  TotalInventoryItem,
} from "../types";
import StockInList from "@/components/StockInList";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [stockIn, setStockIn] = useState<StockInItem[]>([]);
  const [stockOut, setStockOut] = useState<StockOutItem[]>([]);
  const router = useRouter();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [totalInventory, setTotalInventory] = useState<TotalInventoryItem[]>(
    []
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const invRes = await api.get<InventoryItem[]>("/inventory");
        setInventory(invRes.data);

        const stockInRes = await api.get<StockInItem[]>("/stock-in?limit=5");
        setStockIn(stockInRes.data);

        const stockOutRes = await api.get<StockOutItem[]>("/stock-out?limit=5");
        setStockOut(stockOutRes.data);

        const alertsRes = await api.get<AlertItem[]>("/alerts?threshold=10");
        setAlerts(alertsRes.data);

        const totalRes = await api.get<TotalInventoryItem[]>(
          "/total-inventory"
        );
        setTotalInventory(totalRes.data);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-10">
      <div
        className="text-center mb-10 
                bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 
                p-6 rounded-2xl shadow-lg"
      >
        <h1 className="text-white text-4xl font-extrabold">🚀 StockFlow</h1>
      </div>

      {/* Button cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Tạo phiếu nhập kho */}
        <Link href="/stock-in/StockInPage">
          <div className="group bg-white shadow-md rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer">
            <div className="flex items-center justify-center w-14 h-14 bg-blue-100 text-blue-700 rounded-full mb-4 group-hover:bg-blue-200">
              ➕
            </div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">
              Tạo phiếu nhập kho
            </h2>
            <p className="text-gray-500 text-sm">
              Nhập hàng vào kho, quản lý số lượng và nhà cung cấp.
            </p>
          </div>
        </Link>

        {/* Tạo phiếu xuất kho */}
        <Link href="/stock-out/StockOutPage">
          <div className="group bg-white shadow-md rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer">
            <div className="flex items-center justify-center w-14 h-14 bg-indigo-100 text-indigo-700 rounded-full mb-4 group-hover:bg-indigo-200">
              📤
            </div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">
              Tạo phiếu xuất kho
            </h2>
            <p className="text-gray-500 text-sm">
              Xuất hàng ra khỏi kho, theo dõi đơn xuất và khách hàng.
            </p>
          </div>
        </Link>

        {/* Xem tồn kho */}
        <Link href="/inventory/inventoryPage">
          <div className="group bg-white shadow-md rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer">
            <div className="flex items-center justify-center w-14 h-14 bg-green-100 text-green-700 rounded-full mb-4 group-hover:bg-green-200">
              📦
            </div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">
              Xem tồn kho
            </h2>
            <p className="text-gray-500 text-sm">
              Theo dõi số lượng hàng còn trong từng kho.
            </p>
          </div>
        </Link>

        {/* Kho con */}
        <Link href="/subWarehouse/subWarehousePage">
          <div className="group bg-white shadow-md rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer">
            <div className="flex items-center justify-center w-14 h-14 bg-teal-100 text-teal-700 rounded-full mb-4 group-hover:bg-teal-200">
              🏗️
            </div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">Kho con</h2>
            <p className="text-gray-500 text-sm">
              Quản lý các kho chi nhánh và kho phụ trợ.
            </p>
          </div>
        </Link>

        {/* Danh sách kho */}
        <Link href="/warehouse/warehousePage">
          <div className="group bg-white shadow-md rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer">
            <div className="flex items-center justify-center w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full mb-4 group-hover:bg-emerald-200">
              🏭
            </div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">
              Danh sách kho
            </h2>
            <p className="text-gray-500 text-sm">
              Xem danh sách và thông tin các kho hàng chính.
            </p>
          </div>
        </Link>

        {/* Chuyển kho */}
        <Link href="/warehouse-transfer/warehouseTransferPage">
          <div className="group bg-white shadow-md rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer">
            <div className="flex items-center justify-center w-14 h-14 bg-yellow-100 text-yellow-700 rounded-full mb-4 group-hover:bg-yellow-200">
              🔄
            </div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">Chuyển kho</h2>
            <p className="text-gray-500 text-sm">
              Thực hiện chuyển hàng giữa các kho trong hệ thống.
            </p>
          </div>
        </Link>

        {/* Báo cáo tháng (căn giữa) */}
        <Link href="/report/monthly">
          <div className="group bg-white shadow-md rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer col-span-full sm:col-span-2 lg:col-span-1 mx-auto">
            <div className="flex items-center justify-center w-14 h-14 bg-sky-100 text-sky-700 rounded-full mb-4 group-hover:bg-sky-200">
              📊
            </div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">
              Báo cáo tháng
            </h2>
            <p className="text-gray-500 text-sm">
              Theo dõi nhập, xuất, và tồn kho theo từng tháng.
            </p>
          </div>
        </Link>
      </div>
      {/* Footer */}
      <footer className="w-full bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600 text-white mt-12">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 md:gap-0">
          {/* Logo + Slogan */}
          <div className="flex flex-col items-start">
            <h2 className="text-3xl font-extrabold mb-2 drop-shadow-lg">
              🚀 StockFlow
            </h2>
            <p className="text-gray-200 max-w-xs font-semibold">
              Quản lý kho thông minh, theo dõi nhập xuất, tồn kho chính xác, tối
              ưu doanh nghiệp của bạn.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-col sm:flex-row gap-10">
            <div className="flex flex-col gap-2">
              <h3
                className="font-semibold text-lg mb-2 cursor-pointer hover:text-blue-600 transition"
                onClick={() => router.push("/")} // chuyển về trang chủ
              >
                Trang chính
              </h3>
              <a href="/report/monthly" className="hover:text-gray-200 transition-colors">
                Báo Cáo
              </a>
              <a
                href="/warehouse/warehousePage"
                className="hover:text-gray-200 transition-colors"
              >
                Danh sách kho
              </a>
              <a
                href="/inventory/inventoryPage"
                className="hover:text-gray-200 transition-colors"
              >
                Tồn kho
              </a>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="font-semibold text-lg mb-2">Tính năng</h3>
              <a
                href="/stock-in/StockInPage"
                className="hover:text-gray-200 transition-colors"
              >
                Phiếu nhập kho
              </a>
              <a
                href="/stock-out/StockOutPage"
                className="hover:text-gray-200 transition-colors"
              >
                Phiếu xuất kho
              </a>
              <a
                href="/warehouse-transfer/warehouseTransferPage"
                className="hover:text-gray-200 transition-colors"
              >
                Chuyển kho
              </a>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="font-semibold text-lg mb-2">Liên hệ</h3>
              <a
                href="mailto:support@qlkho.com"
                className="hover:text-gray-200 transition-colors flex items-center gap-2"
              >
                📧 Email
              </a>
              <a
                href="https://github.com/your-repo"
                target="_blank"
                className="hover:text-gray-200 transition-colors flex items-center gap-2"
              >
                💻 GitHub
              </a>
              <a
                href="/contact"
                className="hover:text-gray-200 transition-colors flex items-center gap-2"
              >
                📞 Liên hệ
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white/30 mt-6"></div>

        {/* Bottom */}
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center text-gray-300 text-sm gap-4 md:gap-0">
          <p>© {new Date().getFullYear()} QLKho. All rights reserved.</p>
          <div className="flex gap-4">
            <a
              href="https://facebook.com"
              target="_blank"
              className="hover:text-gray-200 transition-colors text-2xl"
            >
              📘
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              className="hover:text-gray-200 transition-colors text-2xl"
            >
              🐦
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              className="hover:text-gray-200 transition-colors text-2xl"
            >
              🔗
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
