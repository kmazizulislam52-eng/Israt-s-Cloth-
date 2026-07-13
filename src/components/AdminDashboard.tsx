/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useLanguage } from "./LanguageContext";
import { Product, Order, User } from "../types";
import { ShieldCheck, Plus, Pencil, Trash2, Check, Package, DollarSign, ShoppingBag, Eye, TrendingUp, BarChart2, Clock } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { motion, AnimatePresence } from "motion/react";

interface AdminDashboardProps {
  currentUser: User | null;
  products: Product[];
  orders: Order[];
  onRefreshAll: () => void;
  onLoginAsAdmin: () => void;
}

export default function AdminDashboard({
  currentUser,
  products,
  orders,
  onRefreshAll,
  onLoginAsAdmin,
}: AdminDashboardProps) {
  const { t, language } = useLanguage();

  // Tab state within admin: "analytics" | "products" | "orders" | "admins"
  const [adminTab, setAdminTab] = useState<"analytics" | "products" | "orders" | "admins">("analytics");

  // Analytics states
  const [analytics, setAnalytics] = useState<any>(null);

  // New product form states
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProdNameEn, setNewProdNameEn] = useState("");
  const [newProdNameBn, setNewProdNameBn] = useState("");
  const [newProdDescEn, setNewProdDescEn] = useState("");
  const [newProdDescBn, setNewProdDescBn] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdCategory, setNewProdCategory] = useState("Food & Grocery");
  const [newProdStock, setNewProdStock] = useState("");
  const [newProdImage, setNewProdImage] = useState("");

  // Edit product states
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editStock, setEditStock] = useState("");

  // Order status update states
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<Order["status"]>("pending");
  const [noteEn, setNoteEn] = useState("");
  const [noteBn, setNoteBn] = useState("");

  // Admin Management states
  const [adminList, setAdminList] = useState<any[]>([]);
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [newAdminRole, setNewAdminRole] = useState<"owner" | "moderator">("moderator");
  const [adminError, setAdminError] = useState("");
  const [adminSuccess, setAdminSuccess] = useState("");

  const fetchAnalytics = async () => {
    try {
      const res = await fetch("/api/analytics");
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAdmins = async () => {
    try {
      const res = await fetch("/api/admins");
      if (res.ok) {
        const data = await res.json();
        setAdminList(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (currentUser?.role === "admin") {
      fetchAnalytics();
      fetchAdmins();
    }
  }, [currentUser, products, orders]);

  // Handle Add Admin
  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError("");
    setAdminSuccess("");
    if (!newAdminName || !newAdminEmail || !newAdminPassword) {
      setAdminError("Please fill out all fields.");
      return;
    }

    try {
      const res = await fetch("/api/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newAdminName,
          email: newAdminEmail,
          password: newAdminPassword,
          adminRole: newAdminRole
        })
      });

      if (res.ok) {
        setNewAdminName("");
        setNewAdminEmail("");
        setNewAdminPassword("");
        setNewAdminRole("moderator");
        setAdminSuccess(language === "bn" ? "অ্যাডমিন সফলভাবে যোগ করা হয়েছে!" : "Admin added successfully!");
        fetchAdmins();
      } else {
        const data = await res.json();
        setAdminError(language === "bn" ? (data.errorBn || data.error) : data.error);
      }
    } catch (err) {
      setAdminError("Failed to connect to server.");
    }
  };

  // Handle Delete Admin
  const handleDeleteAdmin = async (id: string) => {
    if (!window.confirm(language === "bn" ? "আপনি কি নিশ্চিত যে এই অ্যাডমিনটি মুছে ফেলতে চান?" : "Are you sure you want to delete this admin?")) return;
    setAdminError("");
    setAdminSuccess("");

    try {
      const res = await fetch(`/api/admins/${id}`, {
        method: "DELETE"
      });

      if (res.ok) {
        setAdminSuccess(language === "bn" ? "অ্যাডমিন সফলভাবে মুছে ফেলা হয়েছে।" : "Admin deleted successfully.");
        fetchAdmins();
      } else {
        const data = await res.json();
        setAdminError(language === "bn" ? (data.errorBn || data.error) : data.error);
      }
    } catch (err) {
      setAdminError("Failed to delete admin.");
    }
  };

  // Handle Add Product
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdNameEn || !newProdNameBn || !newProdPrice || !newProdStock) return;

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nameEn: newProdNameEn,
          nameBn: newProdNameBn,
          descriptionEn: newProdDescEn,
          descriptionBn: newProdDescBn,
          price: Number(newProdPrice),
          category: newProdCategory,
          stock: Number(newProdStock),
          image: newProdImage,
        }),
      });

      if (res.ok) {
        setIsAddingProduct(false);
        // Clear fields
        setNewProdNameEn("");
        setNewProdNameBn("");
        setNewProdDescEn("");
        setNewProdDescBn("");
        setNewProdPrice("");
        setNewProdStock("");
        setNewProdImage("");
        onRefreshAll();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Edit Price & Stock
  const handleEditSubmit = async (id: string) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price: Number(editPrice),
          stock: Number(editStock),
        }),
      });

      if (res.ok) {
        setEditingProductId(null);
        onRefreshAll();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Delete Product
  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        onRefreshAll();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Order Status Dispatch
  const handleOrderStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updatingOrderId) return;

    try {
      const res = await fetch(`/api/orders/${updatingOrderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          noteEn,
          noteBn,
        }),
      });

      if (res.ok) {
        setUpdatingOrderId(null);
        setNoteEn("");
        setNoteBn("");
        onRefreshAll();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Guard Clause for unauthorized views
  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center" id="admin-auth-guard">
        <div className="w-12 h-12 bg-red-50 text-red-600 rounded-lg border border-red-200 flex items-center justify-center mx-auto mb-4">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">{t.unauthorizedAdmin}</h2>
        <p className="text-xs text-slate-500 leading-relaxed mb-4">
          Only registered Store Owners can enter. Log in using pre-configured admin credentials.
        </p>
        <button
          onClick={onLoginAsAdmin}
          className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-md text-xs shadow-sm transition-all focus:outline-none"
          id="admin-login-bypass-btn"
        >
          {language === "bn" ? "স্টোর মালিক হিসেবে সাইন ইন" : "Sign In as Store Owner"}
        </button>
      </div>
    );
  }

  const COLORS = ["#475569", "#64748b", "#334155", "#1e293b", "#0f172a"];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6" id="admin-dashboard-section">
      {/* Dashboard Sub Header Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-center border-b border-slate-100 pb-4 mb-6 gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-600" />
            {t.adminTitle}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.adminOverview}</p>
        </div>

        <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200" id="admin-nav-tabs">
          <button
            onClick={() => setAdminTab("analytics")}
            className={`px-3 py-1.5 rounded-md text-[11px] font-extrabold transition-all ${
              adminTab === "analytics" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            📊 {language === "bn" ? "অ্যানালিটিক্স" : "Analytics"}
          </button>
          <button
            onClick={() => setAdminTab("products")}
            className={`px-3 py-1.5 rounded-md text-[11px] font-extrabold transition-all ${
              adminTab === "products" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            📦 {language === "bn" ? "ইনভেন্টরি" : "Inventory"}
          </button>
          <button
            onClick={() => setAdminTab("orders")}
            className={`px-3 py-1.5 rounded-md text-[11px] font-extrabold transition-all ${
              adminTab === "orders" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            📝 {language === "bn" ? "অর্ডারস" : "Orders"}
          </button>
          <button
            onClick={() => setAdminTab("admins")}
            className={`px-3 py-1.5 rounded-md text-[11px] font-extrabold transition-all ${
              adminTab === "admins" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            👥 {language === "bn" ? "অ্যাডমিনস" : "Admins"}
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* TAB 1: ANALYTICS & CHARTS */}
        {adminTab === "analytics" && analytics && (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="space-y-6"
          >
            {/* Stats Cards Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="analytics-stats-row">
              {/* Stat 1 */}
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
                <div className="space-y-1 text-left">
                  <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">{t.revenue}</span>
                  <div className="text-xl font-bold text-slate-900">৳ {analytics.totalRevenue}</div>
                </div>
                <div className="w-10 h-10 bg-slate-55 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>

              {/* Stat 2 */}
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
                <div className="space-y-1 text-left">
                  <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">{t.sales}</span>
                  <div className="text-xl font-bold text-slate-900">{analytics.ordersCount}</div>
                </div>
                <div className="w-10 h-10 bg-slate-55 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700">
                  <ShoppingBag className="w-5 h-5" />
                </div>
              </div>

              {/* Stat 3 */}
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
                <div className="space-y-1 text-left">
                  <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">{t.pendingSales}</span>
                  <div className="text-xl font-bold text-slate-900">৳ {analytics.pendingRevenue}</div>
                </div>
                <div className="w-10 h-10 bg-slate-55 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              {/* Stat 4 */}
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
                <div className="space-y-1 text-left">
                  <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">{t.soldItems}</span>
                  <div className="text-xl font-bold text-slate-900">{analytics.totalProductsSold}</div>
                </div>
                <div className="w-10 h-10 bg-slate-55 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700">
                  <Package className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4" id="analytics-charts-row">
              {/* Trend Chart */}
              <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3 text-left">
                <h4 className="text-xs font-bold text-slate-950 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  {t.salesChartTitle}
                </h4>

                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.salesHistory}>
                      <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#475569" stopOpacity={0.15} />
                          <stop offset="95%" stopColor="#475569" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip />
                      <Area type="monotone" dataKey="sales" stroke="#475569" strokeWidth={1.5} fillOpacity={1} fill="url(#colorSales)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pie Chart */}
              <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3 text-left">
                <h4 className="text-xs font-bold text-slate-950 flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-indigo-600" />
                  {t.salesByCategory}
                </h4>

                <div className="h-40 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={44}
                        outerRadius={60}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {analytics.categoryData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `৳ ${value}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-1 text-[11px]">
                  {analytics.categoryData.map((cat: any, index: number) => (
                    <div key={cat.name} className="flex justify-between items-center font-medium">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                        <span className="text-slate-500">{cat.name}</span>
                      </div>
                      <span className="font-bold text-slate-800">৳{cat.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: INVENTORY & CATALOG PRODUCT CRUD */}
        {adminTab === "products" && (
          <motion.div
            key="products"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900">{t.productManagement}</h3>
              <button
                onClick={() => setIsAddingProduct(!isAddingProduct)}
                className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-xs font-bold transition-all shadow-sm focus:outline-none"
                id="add-new-product-btn"
              >
                <Plus className="w-3.5 h-3.5" />
                {t.addProducts}
              </button>
            </div>

            {/* Add product expandable form */}
            <AnimatePresence>
              {isAddingProduct && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 overflow-hidden text-left"
                >
                  <form onSubmit={handleAddProduct} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Product Name (English)</label>
                        <input
                          type="text"
                          required
                          value={newProdNameEn}
                          onChange={(e) => setNewProdNameEn(e.target.value)}
                          placeholder="e.g. Premium Honey"
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Product Name (বাংলা)</label>
                        <input
                          type="text"
                          required
                          value={newProdNameBn}
                          onChange={(e) => setNewProdNameBn(e.target.value)}
                          placeholder="উদা: সুন্দরবনের খাঁটি মধু"
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Description (English)</label>
                        <textarea
                          rows={2}
                          value={newProdDescEn}
                          onChange={(e) => setNewProdDescEn(e.target.value)}
                          placeholder="Detailed description..."
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Description (বাংলা)</label>
                        <textarea
                          rows={2}
                          value={newProdDescBn}
                          onChange={(e) => setNewProdDescBn(e.target.value)}
                          placeholder="বিস্তারিত বিবরণ..."
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Price (৳ BDT)</label>
                        <input
                          type="number"
                          required
                          value={newProdPrice}
                          onChange={(e) => setNewProdPrice(e.target.value)}
                          placeholder="650"
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Stock Level</label>
                        <input
                          type="number"
                          required
                          value={newProdStock}
                          onChange={(e) => setNewProdStock(e.target.value)}
                          placeholder="15"
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Category</label>
                        <select
                          value={newProdCategory}
                          onChange={(e) => setNewProdCategory(e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold bg-white"
                        >
                          <option value="Food & Grocery">Food & Grocery</option>
                          <option value="Clothing & Fashion">Clothing & Fashion</option>
                          <option value="Accessories">Accessories</option>
                          <option value="Home & Living">Home & Living</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Image Link (URL)</label>
                        <input
                          type="text"
                          value={newProdImage}
                          onChange={(e) => setNewProdImage(e.target.value)}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold bg-white"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-md text-xs transition-all shadow-sm focus:outline-none"
                      >
                        Submit Product
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAddingProduct(false)}
                        className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-md text-xs transition-all focus:outline-none"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Inventory list table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" id="inventory-table-container">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">
                      <th className="p-3">Product Details</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Stock</th>
                      <th className="p-3 text-center">{t.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {products.map((p) => {
                      const isEditing = editingProductId === p.id;
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <img
                                src={p.image}
                                alt={p.nameEn}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 object-cover rounded border border-slate-200"
                              />
                              <div>
                                <div className="font-bold text-slate-900">{p.nameEn}</div>
                                <div className="text-slate-400 font-semibold font-mono text-[9px]">{p.id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded bg-slate-100 font-extrabold text-slate-600 uppercase text-[9px] border border-slate-200">
                              {p.category}
                            </span>
                          </td>
                          <td className="p-3">
                            {isEditing ? (
                              <input
                                type="number"
                                value={editPrice}
                                onChange={(e) => setEditPrice(e.target.value)}
                                className="w-16 px-1.5 py-0.5 border border-slate-200 rounded text-xs focus:outline-none"
                              />
                            ) : (
                              <span className="font-bold text-slate-800">৳ {p.price}</span>
                            )}
                          </td>
                          <td className="p-3">
                            {isEditing ? (
                              <input
                                type="number"
                                value={editStock}
                                onChange={(e) => setEditStock(e.target.value)}
                                className="w-12 px-1.5 py-0.5 border border-slate-200 rounded text-xs focus:outline-none"
                              />
                            ) : (
                              <span className={`font-semibold ${p.stock <= 5 ? "text-red-500 font-bold" : "text-slate-600"}`}>
                                {p.stock} units
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {isEditing ? (
                                <>
                                  <button
                                    onClick={() => handleEditSubmit(p.id)}
                                    className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-all"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setEditingProductId(null)}
                                    className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded transition-all"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() => {
                                      setEditingProductId(p.id);
                                      setEditPrice(String(p.price));
                                      setEditStock(String(p.stock));
                                    }}
                                    className="p-1 hover:bg-slate-100 text-slate-600 rounded transition-all focus:outline-none"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  {currentUser?.adminRole === "owner" && (
                                    <button
                                      onClick={() => handleDeleteProduct(p.id)}
                                      className="p-1 hover:bg-red-50 text-red-500 rounded transition-all focus:outline-none"
                                      title="Delete Product (Owner Only)"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 3: CUSTOMER ORDER MANAGE & DISPATCH STATUS LOGS */}
        {adminTab === "orders" && (
          <motion.div
            key="orders"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="space-y-4 text-left"
          >
            <h3 className="text-sm font-bold text-slate-900">Marketplace Order Dispatch Control</h3>

            <div className="space-y-3" id="admin-orders-list">
              {orders.map((ord) => {
                const isSelectedForUpdate = updatingOrderId === ord.id;
                return (
                  <div
                    key={ord.id}
                    className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3"
                  >
                    {/* Header */}
                    <div className="flex flex-wrap justify-between items-center border-b border-slate-100 pb-2 gap-2">
                      <div>
                        <span className="text-xs font-black text-slate-700 font-mono">{ord.id}</span>
                        <span className="text-[10px] text-slate-400 ml-3">Customer: <strong>{ord.shippingName}</strong> ({ord.shippingEmail})</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                          ord.status === "delivered" ? "bg-emerald-50 text-emerald-700" :
                          ord.status === "processing" ? "bg-blue-50 text-blue-700" :
                          ord.status === "shipped" ? "bg-orange-50 text-orange-700" :
                          "bg-slate-50 text-slate-600"
                        }`}>
                          {ord.status.toUpperCase()}
                        </span>
                        {currentUser?.adminRole === "owner" ? (
                          <button
                            onClick={() => {
                              setUpdatingOrderId(ord.id);
                              setNewStatus(ord.status);
                            }}
                            className="text-[9px] text-indigo-600 font-bold underline focus:outline-none hover:text-indigo-700"
                          >
                            Dispatch Status
                          </button>
                        ) : (
                          <span className="text-[9px] text-slate-400 font-semibold italic">Owner only dispatch</span>
                        )}
                      </div>
                    </div>

                    {/* Order contents */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                      <div>
                        <span className="font-bold text-slate-400 uppercase text-[9px] block mb-1">Ordered Items</span>
                        <div className="font-semibold text-slate-700 leading-relaxed">
                          {ord.items.map(i => `${i.product.nameEn} (x${i.quantity})`).join(", ")}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-1">Address: <strong>{ord.shippingAddress}</strong> | Phone: <strong>{ord.shippingPhone}</strong></div>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="font-bold text-slate-400 uppercase text-[9px] block">Invoice Paid</span>
                        <div className="text-base font-black text-slate-900 mt-0.5">৳ {ord.total}</div>
                        <span className="text-[9px] text-emerald-600 font-semibold uppercase">{ord.paymentMethod}</span>
                      </div>
                    </div>

                    {/* Status updater sub form */}
                    <AnimatePresence>
                      {isSelectedForUpdate && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="bg-slate-100 rounded-lg p-3 border border-slate-200 overflow-hidden space-y-2.5 mt-3"
                        >
                          <form onSubmit={handleOrderStatusUpdate} className="space-y-2.5">
                            <h4 className="text-xs font-bold text-slate-900">Update Order Delivery status & Push Timeline Notification</h4>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              <div>
                                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">New Status</label>
                                <select
                                  value={newStatus}
                                  onChange={(e) => setNewStatus(e.target.value as Order["status"])}
                                  className="w-full px-2 py-1.5 border border-slate-200 rounded-md focus:outline-none text-xs bg-white font-semibold"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="processing">Processing</option>
                                  <option value="shipped">Shipped (Dispatched)</option>
                                  <option value="delivered">Delivered</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                              </div>

                              <div>
                                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Timeline Note (English)</label>
                                <input
                                  type="text"
                                  required
                                  value={noteEn}
                                  onChange={(e) => setNoteEn(e.target.value)}
                                  placeholder="e.g. Package dispatched via Pathao Courier."
                                  className="w-full px-2 py-1.5 border border-slate-200 rounded-md focus:outline-none text-xs bg-white"
                                />
                              </div>

                              <div>
                                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Timeline Note (বাংলা)</label>
                                <input
                                  type="text"
                                  required
                                  value={noteBn}
                                  onChange={(e) => setNoteBn(e.target.value)}
                                  placeholder="উদা: পণ্যটি কুরিয়ারে পাঠানো হয়েছে।"
                                  className="w-full px-2 py-1.5 border border-slate-200 rounded-md focus:outline-none text-xs bg-white"
                                />
                              </div>
                            </div>

                            <div className="flex justify-end gap-2">
                              <button
                                type="submit"
                                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-md text-[10px] transition-all"
                              >
                                Push status update
                              </button>
                              <button
                                type="button"
                                onClick={() => setUpdatingOrderId(null)}
                                className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-md text-[10px] transition-all"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* TAB 4: MULTI-ADMIN ACCOUNT MANAGEMENT */}
        {adminTab === "admins" && (
          <motion.div
            key="admins"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="space-y-6 text-left"
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {language === "bn" ? "অ্যাডমিন অ্যাকাউন্ট ম্যানেজমেন্ট" : "Admin Accounts Management"}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {language === "bn" ? "সর্বোচ্চ ৫ জন অ্যাডমিন অ্যাকাউন্ট পরিচালনা করুন।" : "Manage up to 5 total administrator/moderator accounts."}
                </p>
              </div>

              <div className="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 font-mono">
                {language === "bn" ? `মোট অ্যাডমিন: ${adminList.length} / ৫` : `Total Admins: ${adminList.length} / 5`}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Add Admin Form (Owner only) */}
              <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-4">
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
                  {language === "bn" ? "নতুন অ্যাডমিন যোগ করুন" : "Add New Administrator"}
                </h4>

                {currentUser?.adminRole === "owner" ? (
                  <form onSubmit={handleAddAdmin} className="space-y-3">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={newAdminName}
                        onChange={(e) => setNewAdminName(e.target.value)}
                        placeholder="e.g. Adnan Karim"
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">E-mail Address</label>
                      <input
                        type="email"
                        required
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        placeholder="adnan@isratscloth.com"
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Password</label>
                      <input
                        type="password"
                        required
                        value={newAdminPassword}
                        onChange={(e) => setNewAdminPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Role Type</label>
                      <select
                        value={newAdminRole}
                        onChange={(e) => setNewAdminRole(e.target.value as any)}
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold bg-white"
                      >
                        <option value="moderator">Moderator (Can manage products & view reports)</option>
                        <option value="owner">Owner (Full permissions over everything)</option>
                      </select>
                    </div>

                    {adminError && (
                      <p className="text-xs font-semibold text-red-500 bg-red-50 p-2 rounded border border-red-100">
                        {adminError}
                      </p>
                    )}

                    {adminSuccess && (
                      <p className="text-xs font-semibold text-emerald-600 bg-emerald-50 p-2 rounded border border-emerald-100">
                        {adminSuccess}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={adminList.length >= 5}
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold rounded-md text-xs shadow-sm transition-all focus:outline-none"
                    >
                      {language === "bn" ? "অ্যাডমিন সেভ করুন" : "Save Admin Account"}
                    </button>
                    {adminList.length >= 5 && (
                      <p className="text-[10px] text-amber-650 font-bold text-center leading-tight">
                        {language === "bn" ? "অ্যাকাউন্টের সর্বোচ্চ সীমা (৫) পূর্ণ হয়ে গেছে।" : "The limit of 5 admin accounts has been reached."}
                      </p>
                    )}
                  </form>
                ) : (
                  <div className="bg-amber-50 rounded-lg p-3 border border-amber-100 text-xs text-amber-700 font-medium">
                    {language === "bn"
                      ? "দুঃখিত, শুধুমাত্র ওনার (Owner) অ্যাডমিন অ্যাকাউন্ট তৈরি করতে বা পরিবর্তন করতে পারবেন।"
                      : "Only the Owner can create or edit admin accounts."}
                  </div>
                )}
              </div>

              {/* Admin Accounts Table */}
              <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">
                        <th className="p-3">Admin Name</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Access Tier</th>
                        <th className="p-3 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {adminList.map((adm) => (
                        <tr key={adm.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-3">
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              {adm.name}
                              {adm.adminRole === "owner" && (
                                <span className="w-2 h-2 rounded-full bg-indigo-500" title="Primary Owner" />
                              )}
                            </div>
                          </td>
                          <td className="p-3">
                            <span className="font-mono text-slate-500 font-semibold text-xs">{adm.email}</span>
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded font-extrabold text-[9px] border uppercase ${
                              adm.adminRole === "owner"
                                ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                                : "bg-blue-50 text-blue-700 border-blue-200"
                            }`}>
                              {adm.adminRole === "owner" ? "Owner (মালিক)" : "Moderator (মডারেটর)"}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            {adm.adminRole === "owner" ? (
                              <span className="text-[10px] text-slate-400 font-bold italic">Protected</span>
                            ) : currentUser?.adminRole === "owner" ? (
                              <button
                                onClick={() => handleDeleteAdmin(adm.id)}
                                className="p-1.5 hover:bg-red-50 text-red-500 rounded border border-transparent hover:border-red-100 transition-all focus:outline-none"
                                title="Remove Admin"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-400 italic">No access</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-auto p-4 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-500 leading-relaxed">
                  <strong>{language === "bn" ? "অ্যাক্সেস লেভেল নিয়মাবলী:" : "Access Tier Rules:"}</strong>
                  <ul className="list-disc pl-4 mt-1.5 space-y-1 text-[11px] font-medium">
                    <li>
                      <strong>Owner (মালিক)</strong>: {language === "bn" ? "সম্পূর্ণ সিস্টেম কন্ট্রোল, নতুন অ্যাডমিন যোগ ও ডিলিট করার ক্ষমতা।" : "Full system control, can create or delete any administrators."}
                    </li>
                    <li>
                      <strong>Moderator (মডারেটর)</strong>: {language === "bn" ? "ইনভেন্টরি চেক, প্রোডাক্ট রিসিভ করা ও হিসাব-নিকাশ চেক করার অনুমতি পাবেন। তবে কোনো অ্যাডমিন ডিলিট করতে বা অর্ডার ডিসপ্যাচ করতে পারবেন না।" : "Inventory checks, adding/managing products, and checking analytics accounts. Cannot delete admins or trigger order delivery dispatches."}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Simple helper icon placeholder
function X({ className }: { className: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
