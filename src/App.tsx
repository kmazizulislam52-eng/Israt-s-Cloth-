/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { LanguageProvider, useLanguage } from "./components/LanguageContext";
import NotificationSystem from "./components/NotificationSystem";
import AuthFlow from "./components/AuthFlow";
import ProductShowcase from "./components/ProductShowcase";
import Cart from "./components/Cart";
import OrderTracking from "./components/OrderTracking";
import ChatSupport from "./components/ChatSupport";
import AdminDashboard from "./components/AdminDashboard";
import { Product, CartItem, Order, User } from "./types";
import { ShoppingBag, ShoppingCart, UserCheck, ShieldCheck, HelpCircle, Truck, Globe, Bell, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

function MainAppContent() {
  const { t, language, toggleLanguage } = useLanguage();

  // Active Screen Tab
  const [activeTab, setActiveTab] = useState<"shop" | "cart" | "tracking" | "profile" | "admin">("shop");

  // State arrays synchronizing with Express backend
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Cart state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Selected Order ID for instant routing to tracking tab
  const [preSelectedOrderId, setPreSelectedOrderId] = useState("");

  // Counter to force Notification refetching
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Mobile menu control
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Initial loads
  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error("Error loading products:", e);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (e) {
      console.error("Error loading orders:", e);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();

    // Recover session user if any
    const savedUser = localStorage.getItem("ab_current_user");
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const handleRefreshAll = () => {
    fetchProducts();
    fetchOrders();
    setRefreshTrigger((prev) => prev + 1);
  };

  // Login handler
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem("ab_current_user", JSON.stringify(user));
  };

  // Logout handler
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("ab_current_user");
  };

  const handleLoginAsAdmin = () => {
    const adminUser: User = {
      id: "usr-admin",
      name: "Israt (Owner)",
      email: "kmazizulislam52@gmail.com",
      role: "admin",
      adminRole: "owner",
    };
    handleLogin(adminUser);
  };

  // Cart Management
  const handleAddToCart = (product: Product) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.product.id === product.id);
      if (existing) {
        // limit by stock
        const newQty = Math.min(product.stock, existing.quantity + 1);
        return prevItems.map((item) =>
          item.product.id === product.id ? { ...item, quantity: newQty } : item
        );
      }
      return [...prevItems, { product, quantity: 1 }];
    });

    // Animate cart tab brief
    setActiveTab("cart");
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Order Placement callback
  const handleOrderPlaced = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    // Instant routing to trace their package
    setPreSelectedOrderId(newOrder.id);
    setActiveTab("tracking");
    setRefreshTrigger((prev) => prev + 1);
  };

  // Direct trace routing from notification center or profiles list
  const handleSelectOrderTracking = (orderId: string) => {
    setPreSelectedOrderId(orderId);
    setActiveTab("tracking");
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased flex flex-col justify-between" id="app-root-container">
      {/* Header Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm" id="main-header">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between">
          {/* Brand Logo */}
          <div
            onClick={() => setActiveTab("shop")}
            className="flex items-center gap-2 cursor-pointer select-none group"
            id="brand-logo"
          >
            <div className="w-8 h-8 bg-emerald-600 group-hover:bg-emerald-700 rounded-lg flex items-center justify-center text-white font-extrabold shadow-sm transition-all">
              <ShoppingBag className="w-4.5 h-4.5" />
            </div>
            <div>
              <h1 className="text-base font-black text-slate-800 tracking-tight leading-none">
                {t.appName}
              </h1>
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block mt-0.5">
                {language === "bn" ? "খাঁটি বাজার" : "Pure Marketplace"}
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg border border-slate-200" id="desktop-nav">
            <button
              onClick={() => setActiveTab("shop")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all ${
                activeTab === "shop" ? "bg-white text-slate-950 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-950 hover:bg-slate-50"
              }`}
            >
              {t.tabShop}
            </button>
            <button
              onClick={() => setActiveTab("cart")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all relative flex items-center gap-1.5 ${
                activeTab === "cart" ? "bg-white text-slate-950 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-950 hover:bg-slate-50"
              }`}
            >
              {t.tabCart}
              {cartCount > 0 && (
                <span className="bg-emerald-600 text-white rounded px-1 py-0.5 text-[8px] font-black leading-none">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("tracking")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all flex items-center gap-1 ${
                activeTab === "tracking" ? "bg-white text-slate-950 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-950 hover:bg-slate-50"
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              {t.tabTracking}
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all flex items-center gap-1 ${
                activeTab === "profile" ? "bg-white text-slate-950 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-950 hover:bg-slate-50"
              }`}
            >
              {t.tabProfile}
              {currentUser && (
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("admin")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all flex items-center gap-1 ${
                activeTab === "admin" ? "bg-white text-slate-950 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-950 hover:bg-slate-50"
              }`}
            >
              {t.tabAdmin}
              {currentUser?.role === "admin" && (
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              )}
            </button>
          </nav>

          {/* Quick controls (Language, Notification, Mobile drawer triggers) */}
          <div className="flex items-center gap-2">
            {/* Locale switch */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md text-xs font-semibold text-slate-600 hover:text-slate-950 transition-all focus:outline-none"
              id="language-switcher-btn"
            >
              <Globe className="w-3.5 h-3.5" />
              {t.switchLang}
            </button>

            {/* Notifications system */}
            <NotificationSystem
              onSelectOrder={handleSelectOrderTracking}
              refreshTrigger={refreshTrigger}
            />

            {/* Mobile menu triggers */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-emerald-700 transition-all focus:outline-none"
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
              id="mobile-drawer"
            >
              <div className="px-4 py-4 space-y-2 text-left">
                <button
                  onClick={() => {
                    setActiveTab("shop");
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left py-2 px-3 rounded-lg text-xs font-bold block ${
                    activeTab === "shop" ? "bg-emerald-50 text-emerald-800" : "text-gray-600"
                  }`}
                >
                  🛒 {t.tabShop}
                </button>
                <button
                  onClick={() => {
                    setActiveTab("cart");
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-between ${
                    activeTab === "cart" ? "bg-emerald-50 text-emerald-800" : "text-gray-600"
                  }`}
                >
                  <span className="flex items-center gap-1">🛍️ {t.tabCart}</span>
                  {cartCount > 0 && (
                    <span className="bg-emerald-600 text-white rounded-full px-1.5 py-0.5 text-[9px] font-black">
                      {cartCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => {
                    setActiveTab("tracking");
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left py-2 px-3 rounded-lg text-xs font-bold block ${
                    activeTab === "tracking" ? "bg-emerald-50 text-emerald-800" : "text-gray-600"
                  }`}
                >
                  🚚 {t.tabTracking}
                </button>
                <button
                  onClick={() => {
                    setActiveTab("profile");
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left py-2 px-3 rounded-lg text-xs font-bold block ${
                    activeTab === "profile" ? "bg-emerald-50 text-emerald-800" : "text-gray-600"
                  }`}
                >
                  👤 {t.tabProfile}
                </button>
                <button
                  onClick={() => {
                    setActiveTab("admin");
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left py-2 px-3 rounded-lg text-xs font-bold block ${
                    activeTab === "admin" ? "bg-emerald-50 text-emerald-800" : "text-gray-600"
                  }`}
                >
                  🛡️ {t.tabAdmin}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Primary Layout Frame */}
      <main className="flex-1 bg-stone-50/50" id="main-layout-viewport">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "shop" && (
              <ProductShowcase
                products={products}
                onAddToCart={handleAddToCart}
                currentUser={currentUser}
                refreshProducts={fetchProducts}
              />
            )}

            {activeTab === "cart" && (
              <Cart
                cartItems={cartItems}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onClearCart={handleClearCart}
                currentUser={currentUser}
                onOrderPlaced={handleOrderPlaced}
              />
            )}

            {activeTab === "tracking" && (
              <OrderTracking
                orders={orders}
                preSelectedOrderId={preSelectedOrderId}
              />
            )}

            {activeTab === "profile" && (
              <AuthFlow
                currentUser={currentUser}
                onLogin={handleLogin}
                onLogout={handleLogout}
                orders={orders}
                onSelectOrder={handleSelectOrderTracking}
              />
            )}

            {activeTab === "admin" && (
              <AdminDashboard
                currentUser={currentUser}
                products={products}
                orders={orders}
                onRefreshAll={handleRefreshAll}
                onLoginAsAdmin={handleLoginAsAdmin}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Real-time Customer support chatbot float bubble */}
      <ChatSupport currentUser={currentUser} />

      {/* Standardized footer */}
      <footer className="bg-white border-t border-gray-100 py-6" id="app-footer">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-1.5">
          <p className="text-xs font-bold text-gray-500">
            &copy; 2026 {t.appName}. All Rights Reserved.
          </p>
          <p className="text-[10px] text-gray-400 font-semibold leading-relaxed">
            Authentic Organic Honey, Jamdani Sarees, Rajshahi Silks, Srimangal Teas, and leathercrafts sourced directly from regional Bangladeshi hubs.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <MainAppContent />
    </LanguageProvider>
  );
}

