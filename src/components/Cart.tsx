/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useLanguage } from "./LanguageContext";
import { CartItem, Product, User, Order } from "../types";
import { Trash2, ShoppingCart, ArrowLeft, ShieldCheck, CreditCard, Wallet, MapPin, Phone, Mail, CheckCircle2, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CartProps {
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  currentUser: User | null;
  onOrderPlaced: (order: Order) => void;
}

export default function Cart({
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  currentUser,
  onOrderPlaced,
}: CartProps) {
  const { t, language } = useLanguage();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Form states
  const [shippingName, setShippingName] = useState(currentUser?.name || "");
  const [shippingEmail, setShippingEmail] = useState(currentUser?.email || "");
  const [shippingPhone, setShippingPhone] = useState(currentUser?.phone || "");
  const [shippingAddress, setShippingAddress] = useState(currentUser?.address || "");
  const [region, setRegion] = useState<"inside" | "outside">("inside");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bkash" | "nagad" | "card">("cod");

  // Payment gateway screen simulator
  const [isGatewayActive, setIsGatewayActive] = useState(false);
  const [gatewayPhone, setGatewayPhone] = useState("");
  const [gatewayPin, setGatewayPin] = useState("");
  const [gatewayCardNo, setGatewayCardNo] = useState("");
  const [gatewayCvv, setGatewayCvv] = useState("");
  const [isPaying, setIsPaying] = useState(false);

  // Success view states
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingFee = subtotal > 2000 || subtotal === 0 ? 0 : region === "inside" ? 60 : 120;
  const total = subtotal + shippingFee;

  // Checkout submit
  const handleProceedToCheckout = () => {
    setIsCheckingOut(true);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === "cod") {
      await submitOrderToBackend();
    } else {
      // Open secure payment gateway
      setIsGatewayActive(true);
    }
  };

  const submitOrderToBackend = async () => {
    setIsPaying(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartItems,
          total,
          shippingName,
          shippingEmail,
          shippingPhone,
          shippingAddress,
          paymentMethod,
        }),
      });

      if (res.ok) {
        const ord = await res.json();
        setSuccessOrder(ord);
        onOrderPlaced(ord);
        onClearCart();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsPaying(false);
      setIsGatewayActive(false);
    }
  };

  const handleSecureGatewaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaying(true);

    // Simulate standard card/mobile secure authorization delay
    setTimeout(async () => {
      await submitOrderToBackend();
    }, 2000);
  };

  if (successOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center" id="order-success-screen">
        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-950 mb-1">{t.orderSuccess}</h2>
        <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto mb-4">
          {t.orderSuccessDesc}
        </p>

        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 max-w-md mx-auto mb-6 text-left space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-400 uppercase">Order ID</span>
            <span className="font-mono font-bold text-emerald-700">{successOrder.id}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-400 uppercase">Receiver</span>
            <span className="font-semibold text-slate-800">{successOrder.shippingName}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-400 uppercase">Total Amount</span>
            <span className="font-black text-slate-900">৳ {successOrder.total}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-400 uppercase">Payment Method</span>
            <span className="font-bold uppercase text-emerald-600">{successOrder.paymentMethod}</span>
          </div>
        </div>

        <button
          onClick={() => {
            setSuccessOrder(null);
            setIsCheckingOut(false);
          }}
          className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs transition-all shadow-sm focus:outline-none"
        >
          {language === "bn" ? "অব্যাহত রাখুন" : "Continue Shopping"}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6" id="shopping-cart-view">
      {cartItems.length === 0 ? (
        <div className="text-center py-16 max-w-sm mx-auto" id="empty-cart-state">
          <div className="w-14 h-14 bg-slate-100 text-slate-600 rounded-lg border border-slate-200 flex items-center justify-center mx-auto mb-4">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <p className="text-xs text-slate-500 leading-relaxed mb-4">{t.emptyCart}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Main Column */}
          <div className="lg:col-span-7 space-y-4">
            {!isCheckingOut ? (
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                <h3 className="text-base font-bold text-slate-950 mb-4 flex items-center gap-2">
                  <ShoppingCart className="w-4.5 h-4.5 text-emerald-600" />
                  {language === "bn" ? "আপনার শপিং কার্ট" : "Your Shopping Cart"} ({cartItems.length})
                </h3>

                <div className="divide-y divide-slate-100">
                  {cartItems.map((item) => (
                    <div
                      key={item.product.id}
                      className="py-3 first:pt-0 last:pb-0 flex gap-4 items-center justify-between"
                    >
                      <div className="flex gap-3 items-center">
                        <img
                          src={item.product.image}
                          alt={item.product.nameEn}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 object-cover rounded-md border border-slate-200"
                        />
                        <div>
                          <h4 className="text-xs font-bold text-slate-950 line-clamp-1">
                            {language === "bn" ? item.product.nameBn : item.product.nameEn}
                          </h4>
                          <span className="text-[11px] text-slate-700 font-extrabold block mt-0.5">
                            ৳ {item.product.price}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {/* Quantity management */}
                        <div className="flex items-center border border-slate-200 rounded bg-slate-50 overflow-hidden">
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="px-2 py-0.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 transition-all font-bold text-xs"
                          >
                            -
                          </button>
                          <span className="px-2 text-[11px] font-bold text-slate-800">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                            disabled={item.quantity >= item.product.stock}
                            className="px-2 py-0.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 transition-all font-bold text-xs"
                          >
                            +
                          </button>
                        </div>

                        {/* Delete button */}
                        <button
                          onClick={() => onRemoveItem(item.product.id)}
                          className="p-1 text-red-500 hover:bg-red-50 rounded transition-all focus:outline-none"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              // Checkout form
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                <button
                  onClick={() => setIsCheckingOut(false)}
                  className="flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-950 mb-4 focus:outline-none hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {language === "bn" ? "কার্টে ফিরে যান" : "Return to Cart"}
                </button>

                <h3 className="text-sm font-bold text-slate-950 mb-4 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  {t.shippingDetails}
                </h3>

                <form onSubmit={handlePlaceOrder} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">{t.fullName}</label>
                      <input
                        type="text"
                        required
                        value={shippingName}
                        onChange={(e) => setShippingName(e.target.value)}
                        placeholder="Sabbir Ahmed"
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">{t.email}</label>
                      <input
                        type="email"
                        required
                        value={shippingEmail}
                        onChange={(e) => setShippingEmail(e.target.value)}
                        placeholder="sabbir@gmail.com"
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">{t.phone}</label>
                      <input
                        type="text"
                        required
                        value={shippingPhone}
                        onChange={(e) => setShippingPhone(e.target.value)}
                        placeholder="+88017xxxxxxxx"
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Region (Delivery Zone)</label>
                      <select
                        value={region}
                        onChange={(e) => setRegion(e.target.value as "inside" | "outside")}
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-semibold bg-white"
                      >
                        <option value="inside">{language === "bn" ? "ঢাকা সিটির ভেতরে (৳৬০)" : "Inside Dhaka (60 BDT)"}</option>
                        <option value="outside">{language === "bn" ? "ঢাকা সিটির বাইরে (৳১২০)" : "Outside Dhaka (120 BDT)"}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">{t.fullAddress}</label>
                    <textarea
                      rows={2.5}
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="House, Road, Area, District"
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-semibold"
                    />
                  </div>

                  {/* Payment selection */}
                  <div className="pt-3 border-t border-slate-100">
                    <h4 className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">
                      {t.paymentMethod}
                    </h4>

                    <div className="grid grid-cols-2 gap-2">
                      <label className={`flex items-center gap-2 p-2 border rounded-md cursor-pointer transition-all ${
                        paymentMethod === "cod" ? "bg-emerald-50 border-emerald-500 text-emerald-900" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}>
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === "cod"}
                          onChange={() => setPaymentMethod("cod")}
                          className="sr-only"
                        />
                        <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-xs font-bold">{language === "bn" ? "ক্যাশ অন ডেলিভারি" : "COD"}</span>
                      </label>

                      <label className={`flex items-center gap-2 p-2 border rounded-md cursor-pointer transition-all ${
                        paymentMethod === "bkash" ? "bg-pink-50 border-pink-500 text-pink-900" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}>
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === "bkash"}
                          onChange={() => setPaymentMethod("bkash")}
                          className="sr-only"
                        />
                        <div className="w-3.5 h-3.5 rounded-full bg-pink-500 flex items-center justify-center text-[9px] text-white font-extrabold">b</div>
                        <span className="text-xs font-bold">bKash Pay</span>
                      </label>

                      <label className={`flex items-center gap-2 p-2 border rounded-md cursor-pointer transition-all ${
                        paymentMethod === "nagad" ? "bg-orange-50 border-orange-500 text-orange-900" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}>
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === "nagad"}
                          onChange={() => setPaymentMethod("nagad")}
                          className="sr-only"
                        />
                        <div className="w-3.5 h-3.5 rounded-full bg-orange-500 flex items-center justify-center text-[9px] text-white font-extrabold">n</div>
                        <span className="text-xs font-bold">Nagad Pay</span>
                      </label>

                      <label className={`flex items-center gap-2 p-2 border rounded-md cursor-pointer transition-all ${
                        paymentMethod === "card" ? "bg-indigo-50 border-indigo-500 text-indigo-900" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}>
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === "card"}
                          onChange={() => setPaymentMethod("card")}
                          className="sr-only"
                        />
                        <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                        <span className="text-xs font-bold">Debit / Credit</span>
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-md shadow-sm transition-all text-xs focus:outline-none"
                    id="place-order-submit-btn"
                  >
                    {paymentMethod === "cod" ? t.placeOrder : `${t.checkoutBtn} (${paymentMethod.toUpperCase()})`}
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Cart Sidebar Summary */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-4 sticky top-6">
              <h3 className="text-sm font-bold text-slate-950 border-b border-slate-100 pb-2 flex items-center gap-2">
                <ShieldCheck className="w-4.5 h-4.5 text-emerald-600" />
                {t.cartSummary}
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>{t.subtotal}</span>
                  <span className="font-bold text-slate-800">৳ {subtotal}</span>
                </div>
                <div className="flex justify-between text-gray-500 font-medium">
                  <span>{t.shipping}</span>
                  <span className="font-bold text-gray-800">
                    {shippingFee === 0 ? (
                      <span className="text-emerald-600 font-bold uppercase">{t.free}</span>
                    ) : (
                      `৳ ${shippingFee}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-black border-t border-gray-50 pt-3 text-gray-900">
                  <span>{t.total}</span>
                  <span className="text-emerald-700">৳ {total}</span>
                </div>
              </div>

              {subtotal < 2000 && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3 text-[10px] font-bold text-emerald-800 text-center">
                  💡 {language === "bn" ? "আর ৳" : "Add ৳"}{2000 - subtotal}{language === "bn" ? " টাকার কেনাকাটা করে ফ্রি হোম ডেলিভারি পান!" : " more to enjoy FREE delivery!"}
                </div>
              )}

              {!isCheckingOut && (
                <button
                  onClick={handleProceedToCheckout}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/10 hover:shadow-emerald-600/20 hover:scale-[1.01] active:scale-[0.99] transition-all text-sm focus:outline-none"
                  id="checkout-trigger-btn"
                >
                  {t.checkoutBtn}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SECURE PAYMENT GATEWAY SIMULATOR MODAL */}
      <AnimatePresence>
        {isGatewayActive && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/70 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="relative w-full max-w-md rounded-2xl overflow-hidden shadow-2xl bg-white"
              id="payment-gateway-modal"
            >
              {/* Conditional Branding */}
              {paymentMethod === "bkash" && (
                <div className="bg-[#E2127F] p-6 text-white text-center flex flex-col items-center">
                  <div className="text-3xl font-black italic tracking-tighter mb-1">bKash</div>
                  <p className="text-[10px] font-bold tracking-wider uppercase opacity-90">Secure Merchant Agreement</p>
                </div>
              )}

              {paymentMethod === "nagad" && (
                <div className="bg-[#EC1C24] p-6 text-white text-center flex flex-col items-center">
                  <div className="text-3xl font-black italic tracking-tighter mb-1">নগদ</div>
                  <p className="text-[10px] font-bold tracking-wider uppercase opacity-90">Secure Payment Validation</p>
                </div>
              )}

              {paymentMethod === "card" && (
                <div className="bg-indigo-900 p-6 text-white text-center flex flex-col items-center">
                  <CreditCard className="w-10 h-10 mb-2" />
                  <div className="text-lg font-bold">Secure Card Checkout</div>
                  <p className="text-[10px] font-semibold text-indigo-200">PCI-DSS Compliant Encryption</p>
                </div>
              )}

              {/* Gateway Form */}
              <form onSubmit={handleSecureGatewaySubmit} className="p-6 space-y-4">
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Merchant Amount</div>
                  <div className="text-2xl font-black text-slate-800 mt-0.5">৳ {total}</div>
                </div>

                {isPaying ? (
                  <div className="py-8 text-center flex flex-col items-center justify-center space-y-4">
                    <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
                    <p className="text-xs font-semibold text-gray-500 animate-pulse">{t.processingOrder}</p>
                  </div>
                ) : (
                  <>
                    {(paymentMethod === "bkash" || paymentMethod === "nagad") && (
                      <>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Mobile Wallet Account Number</label>
                          <input
                            type="text"
                            required
                            value={gatewayPhone}
                            onChange={(e) => setGatewayPhone(e.target.value)}
                            placeholder="e.g. 01712345678"
                            className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-pink-500 text-xs font-bold tracking-wider text-center"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Secure PIN</label>
                          <input
                            type="password"
                            required
                            value={gatewayPin}
                            onChange={(e) => setGatewayPin(e.target.value)}
                            placeholder="••••"
                            maxLength={4}
                            className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-pink-500 text-xs font-bold tracking-widest text-center"
                          />
                        </div>
                      </>
                    )}

                    {paymentMethod === "card" && (
                      <>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Card Number</label>
                          <input
                            type="text"
                            required
                            value={gatewayCardNo}
                            onChange={(e) => setGatewayCardNo(e.target.value)}
                            placeholder="4000 1234 5678 9010"
                            className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-bold tracking-wide"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Expiry Date</label>
                            <input
                              type="text"
                              required
                              placeholder="MM/YY"
                              className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs text-center font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">CVV</label>
                            <input
                              type="password"
                              required
                              value={gatewayCvv}
                              onChange={(e) => setGatewayCvv(e.target.value)}
                              placeholder="•••"
                              maxLength={3}
                              className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs text-center font-bold tracking-widest"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <div className="flex gap-2 pt-4 border-t border-gray-50">
                      <button
                        type="submit"
                        className={`flex-1 py-2.5 text-white font-bold rounded-xl text-xs transition-all shadow-md ${
                          paymentMethod === "bkash" ? "bg-[#E2127F] hover:bg-pink-700" :
                          paymentMethod === "nagad" ? "bg-[#EC1C24] hover:bg-orange-700" :
                          "bg-indigo-950 hover:bg-indigo-900"
                        }`}
                      >
                        Proceed Securely
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsGatewayActive(false)}
                        className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl text-xs transition-all focus:outline-none"
                      >
                        Cancel
                      </button>
                    </div>

                    <p className="text-[9px] text-gray-400 text-center flex items-center justify-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      Encrypted SSL checkout provided by AmarBazaar Payments Ltd.
                    </p>
                  </>
                )}
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
