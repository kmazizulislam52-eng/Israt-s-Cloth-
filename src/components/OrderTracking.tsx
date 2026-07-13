/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useLanguage } from "./LanguageContext";
import { Order, TrackingUpdate } from "../types";
import { Search, MapPin, Truck, Calendar, Wallet, CheckCircle2, Circle, Clock, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

interface OrderTrackingProps {
  orders: Order[];
  preSelectedOrderId: string;
}

export default function OrderTracking({ orders, preSelectedOrderId }: OrderTrackingProps) {
  const { t, language } = useLanguage();
  const [orderIdQuery, setOrderIdQuery] = useState(preSelectedOrderId || "");
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleTrack = (id: string) => {
    if (!id.trim()) return;
    const ord = orders.find((o) => o.id.toLowerCase() === id.trim().toLowerCase());
    if (ord) {
      setTrackedOrder(ord);
      setErrorMsg("");
    } else {
      setTrackedOrder(null);
      setErrorMsg(t.orderNotFound);
    }
  };

  useEffect(() => {
    if (preSelectedOrderId) {
      setOrderIdQuery(preSelectedOrderId);
      handleTrack(preSelectedOrderId);
    }
  }, [preSelectedOrderId, orders]);

  // Stepper status index
  const statusSteps: Array<Order["status"]> = ["pending", "processing", "shipped", "delivered"];
  const getStepIndex = (status: Order["status"]) => {
    const idx = statusSteps.indexOf(status);
    return idx === -1 ? 0 : idx;
  };

  const getStepLabel = (step: Order["status"]) => {
    switch (step) {
      case "pending": return language === "bn" ? "অর্ডার গ্রহণ" : "Order Placed";
      case "processing": return language === "bn" ? "প্যাকিং সম্পন্ন" : "Packaging";
      case "shipped": return language === "bn" ? "শিপড্" : "Dispatched";
      case "delivered": return language === "bn" ? "ডেলিভারড্" : "Delivered";
      default: return "";
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6" id="order-tracking-section">
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-4">
        <div className="text-center max-w-md mx-auto space-y-1">
          <div className="w-10 h-10 bg-slate-100 text-slate-600 rounded-lg border border-slate-200 flex items-center justify-center mx-auto mb-2">
            <Truck className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-950">{t.trackNow}</h2>
          <p className="text-xs text-slate-500 leading-relaxed">{t.enterOrderId}</p>
        </div>

        {/* Input Bar */}
        <div className="flex gap-2 max-w-md mx-auto">
          <input
            type="text"
            value={orderIdQuery}
            onChange={(e) => setOrderIdQuery(e.target.value)}
            placeholder="e.g. AB-1001"
            className="flex-1 px-3 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-semibold tracking-wider uppercase text-center"
            id="tracking-id-input"
          />
          <button
            onClick={() => handleTrack(orderIdQuery)}
            className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-md text-xs shadow-sm focus:outline-none transition-all"
            id="tracking-search-btn"
          >
            {t.trackBtn}
          </button>
        </div>

        {errorMsg && (
          <p className="text-xs font-semibold text-red-500 bg-red-50 p-2 rounded-md border border-red-100 max-w-md mx-auto text-center">
            ⚠️ {errorMsg}
          </p>
        )}

        {trackedOrder && (
          <div className="border-t border-slate-100 pt-4 space-y-6" id="tracking-output-details">
            {/* Quick stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 rounded-lg p-3 border border-slate-200">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {t.orderDate}
                </span>
                <span className="text-xs font-bold text-slate-800 mt-1 block">
                  {new Date(trackedOrder.date).toLocaleDateString()}
                </span>
              </div>

              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {t.orderStatus}
                </span>
                <span className="text-xs font-bold text-emerald-700 uppercase mt-1 block tracking-wider">
                  {trackedOrder.status}
                </span>
              </div>

              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
                  <Wallet className="w-3 h-3" />
                  {t.paymentStatus}
                </span>
                <span className="text-xs font-bold text-indigo-700 mt-1 block">
                  {trackedOrder.paymentStatus === "paid" ? t.paid : t.unpaid}
                </span>
              </div>

              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase">Grand Total</span>
                <span className="text-xs font-extrabold text-slate-950 mt-1 block">
                  ৳ {trackedOrder.total}
                </span>
              </div>
            </div>

            {/* Stepper progress */}
            <div className="relative py-2" id="tracking-stepper">
              <div className="absolute top-[26px] left-8 right-8 h-1 bg-slate-100 z-0 hidden md:block"></div>
              {/* Dynamic filled line */}
              <div
                className="absolute top-[26px] left-8 h-1 bg-emerald-500 z-0 hidden md:block transition-all duration-1000"
                style={{
                  width: `${(getStepIndex(trackedOrder.status) / (statusSteps.length - 1)) * 90}%`,
                }}
              ></div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative z-10">
                {statusSteps.map((step, idx) => {
                  const currentIdx = getStepIndex(trackedOrder.status);
                  const isCompleted = idx <= currentIdx;
                  const isActive = idx === currentIdx;

                  return (
                    <div key={step} className="flex md:flex-col items-center gap-2 text-left md:text-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                          isCompleted
                            ? "bg-emerald-500 text-white shadow-sm"
                            : "bg-white border-2 border-slate-200 text-slate-400"
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <span className="text-xs font-bold">{idx + 1}</span>
                        )}
                      </div>
                      <div>
                        <div
                          className={`text-xs font-bold ${
                            isActive ? "text-emerald-700" : isCompleted ? "text-slate-800" : "text-slate-400"
                          }`}
                        >
                          {getStepLabel(step)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Simulated Animated Road Map Visualizer */}
            <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-900 p-4 text-white text-center relative" id="tracking-map">
              {trackedOrder.status === "pending" && (
                <div className="py-6 space-y-2">
                  <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto animate-pulse">
                    <Clock className="w-6 h-6 text-emerald-400" />
                  </div>
                  <h4 className="text-sm font-bold">{language === "bn" ? "অর্ডারটি প্রসেসিং লাইনে রয়েছে" : "Order Prepared inside Assembly Queue"}</h4>
                  <p className="text-[10px] text-gray-400 max-w-sm mx-auto">We are gathering Sundarbans honey & textiles from our rural artisan collectives. Quality inspector checking weight parameters.</p>
                </div>
              )}

              {trackedOrder.status === "processing" && (
                <div className="py-6 space-y-2">
                  <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto animate-spin">
                    <Loader2 className="w-6 h-6 text-emerald-400" />
                  </div>
                  <h4 className="text-sm font-bold">{language === "bn" ? "প্যাকেজিং ও লজিস্টিকস প্রসেসিং" : "Packaging & Sealed Sorting"}</h4>
                  <p className="text-[10px] text-gray-400 max-w-sm mx-auto">Securing products inside premium bubble wraps. Dispatch invoice being attached for logistics handoff.</p>
                </div>
              )}

              {trackedOrder.status === "shipped" && (
                <div className="py-4 space-y-4">
                  <h4 className="text-sm font-bold flex items-center justify-center gap-1.5">
                    <Truck className="w-4 h-4 text-emerald-400 animate-bounce" />
                    {language === "bn" ? "পাঠাও কুরিয়ারের মাধ্যমে পাঠানো হচ্ছে" : "Transit Route: Dhaka Hub to Your Destination"}
                  </h4>

                  {/* Road graphic */}
                  <div className="relative h-12 bg-gray-800 rounded-full overflow-hidden flex items-center border border-gray-700">
                    <div className="absolute inset-x-0 h-0.5 border-t border-dashed border-gray-500 top-1/2 z-0"></div>

                    {/* Animated Delivery Van Icon */}
                    <motion.div
                      animate={{ x: ["5%", "90%"] }}
                      transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                      className="absolute z-10"
                    >
                      <Truck className="w-6 h-6 text-emerald-400" />
                    </motion.div>

                    <MapPin className="w-4 h-4 text-red-500 absolute right-4 z-10" />
                  </div>
                  <p className="text-[10px] text-gray-400">Rider matches shipping address GPS. Expect mobile phone call within a short duration!</p>
                </div>
              )}

              {trackedOrder.status === "delivered" && (
                <div className="py-6 space-y-2">
                  <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  </div>
                  <h4 className="text-sm font-bold text-emerald-400">{language === "bn" ? "ডেলিভারি সফলভাবে সম্পন্ন!" : "Package Safely Delivered!"}</h4>
                  <p className="text-[10px] text-gray-300 max-w-sm mx-auto">Handed over to consignee with secure verification code. Thank you for buying authentic Bangladeshi products at AmarBazaar.</p>
                </div>
              )}
            </div>

            {/* Shipment Timestamps logs */}
            <div className="space-y-4" id="tracking-history-timeline">
              <h3 className="text-sm font-extrabold text-gray-400 uppercase tracking-wider">
                {t.timeline}
              </h3>

              <div className="relative pl-6 border-l border-gray-100 space-y-6">
                {trackedOrder.trackingUpdates
                  .slice()
                  .reverse()
                  .map((update, index) => (
                    <div key={index} className="relative">
                      {/* Timeline Dot */}
                      <span className="absolute -left-[30px] top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white border border-emerald-500 z-10">
                        <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                      </span>

                      <div>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {new Date(update.timestamp).toLocaleString()}
                        </span>
                        <div className="text-xs font-bold text-gray-800 mt-0.5">
                          {language === "bn" ? update.noteBn : update.noteEn}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Delivery address brief */}
            <div className="p-4 bg-emerald-50/20 border border-emerald-100/50 rounded-2xl text-xs space-y-2">
              <div className="font-bold text-emerald-900 uppercase tracking-wide">Receiver Delivery Address</div>
              <p className="text-gray-700"><strong>Name:</strong> {trackedOrder.shippingName} | <strong>Phone:</strong> {trackedOrder.shippingPhone}</p>
              <p className="text-gray-600 leading-relaxed"><strong>Address:</strong> {trackedOrder.shippingAddress}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Simple loader icon placeholder
function Loader2({ className }: { className: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );
}
