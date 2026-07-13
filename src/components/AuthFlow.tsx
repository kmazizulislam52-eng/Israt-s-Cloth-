/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useLanguage } from "./LanguageContext";
import { User, Order } from "../types";
import { UserCheck, ShieldCheck, Mail, Lock, LogOut, Package, MapPin, Phone } from "lucide-react";
import { motion } from "motion/react";

interface AuthFlowProps {
  currentUser: User | null;
  onLogin: (user: User) => void;
  onLogout: () => void;
  orders: Order[];
  onSelectOrder: (orderId: string) => void;
}

export default function AuthFlow({ currentUser, onLogin, onLogout, orders, onSelectOrder }: AuthFlowProps) {
  const { t, language } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Customer custom profile state (local storage backed)
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (currentUser) {
      const savedPhone = localStorage.getItem(`ab_phone_${currentUser.id}`) || currentUser.phone || "";
      const savedAddress = localStorage.getItem(`ab_addr_${currentUser.id}`) || currentUser.address || "";
      setPhone(savedPhone);
      setAddress(savedAddress);
    }
  }, [currentUser]);

  const handleSaveProfile = () => {
    if (currentUser) {
      localStorage.setItem(`ab_phone_${currentUser.id}`, phone);
      localStorage.setItem(`ab_addr_${currentUser.id}`, address);
      // Mock update to current state
      const updatedUser: User = { ...currentUser, phone, address };
      onLogin(updatedUser);
      setIsEditing(false);
    }
  };

  const handleMockLogin = async (type: "admin" | "customer") => {
    const demoEmail = type === "admin" ? "kmazizulislam52@gmail.com" : "customer@isratscloth.com";
    const demoPassword = type === "admin" ? "2926" : "customer123";
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: demoPassword })
      });
      if (res.ok) {
        const data = await res.json();
        onLogin(data.user);
        setError("");
      } else {
        setError(language === "bn" ? "ভুল ইমেইল অথবা পাসওয়ার্ড!" : "Invalid email or password!");
      }
    } catch (err) {
      setError(language === "bn" ? "সার্ভার ত্রুটি, আবার চেষ্টা করুন।" : "Server error, please try again.");
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        onLogin(data.user);
        setError("");
      } else {
        setError(language === "bn" ? "ভুল ইমেইল অথবা পাসওয়ার্ড!" : "Invalid email or password!");
      }
    } catch (err) {
      setError(language === "bn" ? "সার্ভার ত্রুটি, আবার চেষ্টা করুন।" : "Server error, please try again.");
    }
  };

  const customerOrders = orders.filter(
    (o) => o.shippingEmail.toLowerCase() === currentUser?.email.toLowerCase()
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6" id="auth-flow-section">
      {!currentUser ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden max-w-lg mx-auto">
          {/* Form */}
          <div className="p-6">
            <div className="text-center mb-6">
              <div className="mx-auto w-12 h-12 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center mb-3">
                <UserCheck className="w-6 h-6 text-slate-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900" id="login-heading">{t.loginTitle}</h2>
              <p className="text-xs text-slate-500 mt-1">{t.loginDesc}</p>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">{t.email}</label>
                <div className="relative">
                  <Mail className="w-4.5 h-4.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@mail.com"
                    required
                    className="w-full pl-9 pr-3 py-1.5 rounded-md border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-semibold"
                    id="login-email-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4.5 h-4.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full pl-9 pr-3 py-1.5 rounded-md border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-semibold"
                    id="login-password-input"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs font-semibold text-red-500 bg-red-50 p-2 rounded-md border border-red-100">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-md shadow-sm transition-all text-xs"
                id="login-submit-btn"
              >
                {t.loginBtn}
              </button>
            </form>

            <div className="relative my-6 text-center">
              <span className="relative z-10 px-3 bg-white text-[9px] font-bold text-slate-400 uppercase">
                {language === "bn" ? "অথবা এক ক্লিকে সাইন ইন" : "Or Demo Quick Sign In"}
              </span>
              <div className="absolute inset-y-1/2 left-0 right-0 h-[1px] bg-slate-100 z-0"></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => handleMockLogin("customer")}
                className="flex items-center justify-center gap-2 p-2 border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 rounded-md transition-all text-xs font-medium"
                id="demo-customer-btn"
              >
                <UserCheck className="w-4 h-4 text-slate-600" />
                <div className="text-left leading-tight">
                  <div className="font-bold text-xs">Customer Profile</div>
                  <div className="text-[9px] text-slate-500 font-mono">customer@isratscloth.com</div>
                </div>
              </button>

              <button
                onClick={() => handleMockLogin("admin")}
                className="flex items-center justify-center gap-2 p-2 border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 rounded-md transition-all text-xs font-medium"
                id="demo-admin-btn"
              >
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <div className="text-left leading-tight">
                  <div className="font-bold text-xs">Store Owner (Admin)</div>
                  <div className="text-[9px] text-indigo-600 font-mono">kmazizulislam52@gmail.com</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Header Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center md:text-left flex-col md:flex-row">
              <div className="w-12 h-12 bg-slate-100 text-slate-800 border border-slate-200 font-bold text-xl flex items-center justify-center rounded-lg">
                {currentUser.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {t.welcomeBack}, {currentUser.name}!
                </h2>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-1 text-xs text-slate-500">
                  <span className="flex items-center gap-1 font-mono">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {currentUser.email}
                  </span>
                  <span className="h-3 w-[1px] bg-slate-200 hidden sm:inline" />
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold flex items-center gap-1 uppercase ${
                    currentUser.role === "admin" ? "bg-indigo-50 text-indigo-700 border border-indigo-100" : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                  }`}>
                    {currentUser.role === "admin" ? <ShieldCheck className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                    {currentUser.role === "admin" ? "Admin" : "Customer"}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="flex items-center gap-1 px-4 py-1.5 text-xs font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100/70 border border-red-100 rounded-md transition-all focus:outline-none"
              id="logout-btn"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t.logoutBtn}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Delivery address details for customers */}
            {currentUser.role === "customer" && (
              <div className="md:col-span-4 bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                  <MapPin className="w-4.5 h-4.5 text-emerald-600" />
                  {t.profileTitle}
                </h3>
                <p className="text-[11px] text-slate-500 leading-relaxed">{t.profileDesc}</p>

                {isEditing ? (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">{t.phone}</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-medium bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">{t.fullAddress}</label>
                      <textarea
                        rows={2}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-medium bg-white"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleSaveProfile}
                        className="flex-1 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-md text-xs transition-all shadow-sm"
                      >
                        {t.save}
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-md text-xs transition-all"
                      >
                        {t.close}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-start gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 mt-0.5" />
                      <div>
                        <div className="text-[9px] font-bold text-slate-400 uppercase">{t.phone}</div>
                        <div className="text-xs font-semibold text-slate-800">{phone || (language === "bn" ? "দেওয়া হয়নি" : "Not Provided")}</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5" />
                      <div>
                        <div className="text-[9px] font-bold text-slate-400 uppercase">{t.fullAddress}</div>
                        <div className="text-xs font-semibold text-slate-800 leading-relaxed">
                          {address || (language === "bn" ? "দেওয়া হয়নি" : "Not Provided")}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setIsEditing(true)}
                      className="w-full py-1.5 border border-slate-200 text-slate-700 bg-slate-50 hover:bg-slate-100 font-semibold rounded-md text-xs transition-all"
                    >
                      {language === "bn" ? "প্রোফাইল আপডেট করুন" : "Edit Profile Details"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Admin Info Card */}
            {currentUser.role === "admin" && (
              <div className="md:col-span-4 bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                  <ShieldCheck className="w-4.5 h-4.5 text-indigo-600" />
                  Store Manager
                </h3>
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg text-[11px] text-slate-700 leading-relaxed space-y-2">
                  <p><strong>Permissions:</strong> Full Access to products, orders, dispatch status, real-time tracking notes, and revenue charts.</p>
                  <p>Navigate to the <strong>{t.tabAdmin}</strong> tab from the main header navigation menu to manage catalog and update customer orders.</p>
                </div>
              </div>
            )}

            {/* Historic Orders */}
            <div className="md:col-span-8 bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2 mb-3">
                <Package className="w-4.5 h-4.5 text-emerald-600" />
                {currentUser.role === "customer" ? t.orderHistory : "Recent Marketplace Orders"}
              </h3>

              <div className="space-y-2">
                {(currentUser.role === "customer" ? customerOrders : orders).length === 0 ? (
                  <div className="py-12 text-center text-slate-400 text-xs font-semibold">
                    {t.noOrdersYet}
                  </div>
                ) : (
                  (currentUser.role === "customer" ? customerOrders : orders).map((ord) => (
                    <div
                      key={ord.id}
                      className="border border-slate-100 rounded-lg p-3 hover:border-slate-300 hover:bg-slate-50 transition-all shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-2">
                        <div>
                          <span className="text-xs font-bold text-emerald-700 font-mono">
                            {ord.id}
                          </span>
                          <span className="text-[10px] text-slate-400 block sm:inline sm:ml-2">
                            {new Date(ord.date).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                            ord.status === "delivered" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                            ord.status === "processing" ? "bg-blue-50 text-blue-700 border border-blue-100" :
                            ord.status === "shipped" ? "bg-orange-50 text-orange-700 border border-orange-100" :
                            "bg-gray-50 text-gray-600 border border-gray-100"
                          }`}>
                            {ord.status.toUpperCase()}
                          </span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                            ord.paymentStatus === "paid" ? "bg-green-50 text-green-700 border border-green-100" : "bg-red-50 text-red-700 border border-red-100"
                          }`}>
                            {ord.paymentStatus.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-xs text-slate-600">
                          {ord.items.map(item => `${language === "bn" ? item.product.nameBn : item.product.nameEn} (x${item.quantity})`).join(", ")}
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-slate-800">৳ {ord.total}</div>
                          <button
                            onClick={() => onSelectOrder(ord.id)}
                            className="text-[10px] text-emerald-600 font-semibold underline hover:text-emerald-700 mt-1"
                          >
                            {language === "bn" ? "ট্র্যাক করুন" : "Track Shipment"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
