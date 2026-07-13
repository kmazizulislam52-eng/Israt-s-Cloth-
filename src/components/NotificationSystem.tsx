/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { useLanguage } from "./LanguageContext";
import { Notification } from "../types";
import { Bell, Check, Trash } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface NotificationSystemProps {
  onSelectOrder: (orderId: string) => void;
  refreshTrigger: number;
}

export default function NotificationSystem({ onSelectOrder, refreshTrigger }: NotificationSystemProps) {
  const { t, language } = useLanguage();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (e) {
      console.error("Error fetching notifications:", e);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [refreshTrigger]);

  const markAllAsRead = async () => {
    try {
      const res = await fetch("/api/notifications/read", { method: "POST" });
      if (res.ok) {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative inline-block" id="notification-bell">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-1.5 text-slate-600 hover:text-slate-900 transition-all rounded-md hover:bg-slate-100 border border-slate-200 focus:outline-none"
        aria-label="Notifications"
        id="notification-btn"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-white animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop click cover */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="absolute right-0 mt-3 w-80 sm:w-96 rounded-xl bg-white shadow-lg border border-slate-200 z-50 overflow-hidden"
              id="notification-dropdown"
            >
              <div className="flex items-center justify-between bg-slate-50 px-3 py-2 border-b border-slate-200">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-slate-500" />
                  {t.notificationsTitle}
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5 transition-all"
                  >
                    <Check className="w-3 h-3" />
                    {t.markAllRead}
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="py-8 px-4 text-center text-gray-400 text-sm">
                    {t.noNotifications}
                  </div>
                ) : (
                  notifications.map((not) => (
                    <div
                      key={not.id}
                      onClick={() => {
                        if (not.orderId) {
                          onSelectOrder(not.orderId);
                        }
                        setIsOpen(false);
                      }}
                      className={`p-3 hover:bg-slate-50 transition-all cursor-pointer text-left border-b border-slate-100 last:border-b-0 ${
                        !not.read ? "bg-slate-50/80 font-semibold" : ""
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                          not.type === "order_status" ? "bg-blue-50 text-blue-700 border border-blue-100" : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                        }`}>
                          {not.type === "order_status" ? "ORDER" : "SYSTEM"}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {new Date(not.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {language === "bn" ? not.textBn : not.textEn}
                      </p>
                      {not.orderId && (
                        <p className="text-[10px] text-emerald-600 underline mt-1.5 font-semibold">
                          {language === "bn" ? "অর্ডার ট্র্যাক করতে ক্লিক করুন" : "Click to track order"}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
