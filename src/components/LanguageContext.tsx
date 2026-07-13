/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "bn";

interface TranslationKeys {
  appName: string;
  tagline: string;
  searchPlaceholder: string;
  categoryAll: string;
  categoryFood: string;
  categoryFashion: string;
  categoryAccessories: string;
  categoryHome: string;
  tabShop: string;
  tabCart: string;
  tabTracking: string;
  tabSupport: string;
  tabAdmin: string;
  tabProfile: string;
  addToCart: string;
  outOfStock: string;
  stockLeft: string;
  reviews: string;
  reviewThis: string;
  writeReview: string;
  yourName: string;
  ratingValue: string;
  commentPlaceholder: string;
  submitReview: string;
  close: string;
  cartSummary: string;
  subtotal: string;
  shipping: string;
  free: string;
  total: string;
  checkoutBtn: string;
  emptyCart: string;
  shippingDetails: string;
  fullName: string;
  email: string;
  phone: string;
  fullAddress: string;
  paymentMethod: string;
  cod: string;
  bkash: string;
  nagad: string;
  card: string;
  placeOrder: string;
  processingOrder: string;
  orderSuccess: string;
  orderSuccessDesc: string;
  trackNow: string;
  enterOrderId: string;
  trackBtn: string;
  orderNotFound: string;
  orderStatus: string;
  orderDate: string;
  paymentStatus: string;
  paid: string;
  unpaid: string;
  timeline: string;
  notificationsTitle: string;
  noNotifications: string;
  markAllRead: string;
  adminTitle: string;
  adminOverview: string;
  revenue: string;
  sales: string;
  pendingSales: string;
  soldItems: string;
  salesChartTitle: string;
  salesByCategory: string;
  productManagement: string;
  addProducts: string;
  actions: string;
  edit: string;
  delete: string;
  save: string;
  chatTitle: string;
  chatDesc: string;
  chatPlaceholder: string;
  chatSend: string;
  profileTitle: string;
  profileDesc: string;
  loginTitle: string;
  loginDesc: string;
  loginBtn: string;
  logoutBtn: string;
  switchLang: string;
  adminCredentials: string;
  customerCredentials: string;
  userRole: string;
  welcomeBack: string;
  orderHistory: string;
  noOrdersYet: string;
  unauthorizedAdmin: string;
}

const translations: Record<Language, TranslationKeys> = {
  en: {
    appName: "Israt's Cloth",
    tagline: "Premium Quality Clothing & Apparel",
    searchPlaceholder: "Search for authentic products...",
    categoryAll: "All Categories",
    categoryFood: "Food & Grocery",
    categoryFashion: "Clothing & Fashion",
    categoryAccessories: "Accessories",
    categoryHome: "Home & Living",
    tabShop: "Shop",
    tabCart: "Cart",
    tabTracking: "Order Tracking",
    tabSupport: "Support Chat",
    tabAdmin: "Admin Panel",
    tabProfile: "My Profile",
    addToCart: "Add to Cart",
    outOfStock: "Out of Stock",
    stockLeft: "items left",
    reviews: "reviews",
    reviewThis: "Write a Review",
    writeReview: "Write your review for this item",
    yourName: "Your Name",
    ratingValue: "Rating",
    commentPlaceholder: "Share your experience with this product...",
    submitReview: "Submit Review",
    close: "Close",
    cartSummary: "Cart Summary",
    subtotal: "Subtotal",
    shipping: "Shipping",
    free: "Free",
    total: "Total",
    checkoutBtn: "Proceed to Checkout",
    emptyCart: "Your cart is empty. Explore our authentic items to fill it!",
    shippingDetails: "Shipping Details",
    fullName: "Full Name",
    email: "Email Address",
    phone: "Phone Number",
    fullAddress: "Full Delivery Address",
    paymentMethod: "Payment Method",
    cod: "Cash on Delivery (COD)",
    bkash: "bKash Mobile Wallet",
    nagad: "Nagad Mobile Wallet",
    card: "Visa / Mastercard",
    placeOrder: "Pay & Confirm Order",
    processingOrder: "Processing secure transaction...",
    orderSuccess: "Order Placed Successfully!",
    orderSuccessDesc: "Thank you for shopping at Israt's Cloth. Your order has been registered, and our support bot will notify you as soon as dispatch occurs.",
    trackNow: "Track Your Order",
    enterOrderId: "Enter your Order ID (e.g., AB-1001)",
    trackBtn: "Search & Track",
    orderNotFound: "No order found with this ID. Please double-check your receipt.",
    orderStatus: "Order Status",
    orderDate: "Date Placed",
    paymentStatus: "Payment",
    paid: "Paid",
    unpaid: "Pending Cash Payment",
    timeline: "Real-time Shipping Timeline",
    notificationsTitle: "Notification Center center",
    noNotifications: "No new notifications.",
    markAllRead: "Mark all as read",
    adminTitle: "Store Owner Dashboard",
    adminOverview: "Store Performance & Analytics",
    revenue: "Total Revenue",
    sales: "Total Orders",
    pendingSales: "Pending Sales (COD)",
    soldItems: "Products Dispatched",
    salesChartTitle: "Weekly Sales Performance Trend",
    salesByCategory: "Revenue breakdown by category",
    productManagement: "Product Inventory & Catalog",
    addProducts: "Add New Product",
    actions: "Actions",
    edit: "Edit",
    delete: "Delete",
    save: "Save Changes",
    chatTitle: "AI Customer Support",
    chatDesc: "Chat with our Israt's Cloth support bot. Ask anything about products, prices, or deliveries.",
    chatPlaceholder: "Ask our bot in English or বাংলা...",
    chatSend: "Send",
    profileTitle: "Personalized Profile",
    profileDesc: "Manage your delivery addresses, phone number, and review your historic orders.",
    loginTitle: "Access Your Profile",
    loginDesc: "Log in with our pre-configured credentials to experience personalized buying or store owner dashboards.",
    loginBtn: "Sign In",
    logoutBtn: "Log Out",
    switchLang: "বাংলায় দেখুন",
    adminCredentials: "Admin Email: admin@isratscloth.com | Pass: ••••",
    customerCredentials: "Customer Email: customer@isratscloth.com | Pass: ••••",
    userRole: "Account Type",
    welcomeBack: "Welcome back",
    orderHistory: "My Order History",
    noOrdersYet: "You haven't ordered any items yet. Start shopping!",
    unauthorizedAdmin: "Access Denied. You need Store Owner credentials to view this panel."
  },
  bn: {
    appName: "ইসরতস ক্লথ",
    tagline: "সেরা মানের পোশাক ও ফ্যাশন অ্যাক্সেসরিজ",
    searchPlaceholder: "খাঁটি দেশি পণ্য খুঁজুন...",
    categoryAll: "সকল ক্যাটাগরি",
    categoryFood: "খাদ্য ও মুদি",
    categoryFashion: "পোশাক ও ফ্যাশন",
    categoryAccessories: "এক্সেসরিজ",
    categoryHome: "হোম ও লিভিং",
    tabShop: "দোকান",
    tabCart: "কার্ট",
    tabTracking: "অর্ডার ট্র্যাকিং",
    tabSupport: "সাপোর্ট চ্যাট",
    tabAdmin: "অ্যাডমিন প্যানেল",
    tabProfile: "আমার প্রোফাইল",
    addToCart: "কার্টে যোগ করুন",
    outOfStock: "স্টক শেষ",
    stockLeft: "টি অবশিষ্ট আছে",
    reviews: "টি রিভিউ",
    reviewThis: "রিভিউ লিখুন",
    writeReview: "এই পণ্যটি সম্পর্কে আপনার মতামত দিন",
    yourName: "আপনার নাম",
    ratingValue: "রেটিং",
    commentPlaceholder: "পণ্যটি নিয়ে আপনার অভিজ্ঞতা শেয়ার করুন...",
    submitReview: "রিভিউ সাবমিট করুন",
    close: "বন্ধ করুন",
    cartSummary: "কার্ট সামারি",
    subtotal: "সাবটোটাল",
    shipping: "ডেলিভারি চার্জ",
    free: "ফ্রি",
    total: "মোট পরিমাণ",
    checkoutBtn: "চেকআউট করতে এগিয়ে যান",
    emptyCart: "আপনার কার্টটি খালি! আমাদের চমৎকার দেশি পণ্যগুলো ঘুরে দেখুন এবং কার্ট পূর্ণ করুন।",
    shippingDetails: "ডেলিভারি ঠিকানা ও তথ্য",
    fullName: "পূর্ণ নাম",
    email: "ইমেইল অ্যাড্রেস",
    phone: "মোবাইল নম্বর",
    fullAddress: "পূর্ণ ডেলিভারি ঠিকানা",
    paymentMethod: "পেমেন্ট মাধ্যম",
    cod: "ক্যাশ অন ডেলিভারি (COD)",
    bkash: "বিকাশ মোবাইল ওয়ালেট",
    nagad: "নগদ মোবাইল ওয়ালেট",
    card: "ভিসা / মাস্টারকার্ড",
    placeOrder: "পেমেন্ট ও অর্ডার নিশ্চিত করুন",
    processingOrder: "নিরাপদ ট্রানজেকশন প্রসেস করা হচ্ছে...",
    orderSuccess: "অর্ডারটি সফলভাবে সম্পন্ন হয়েছে!",
    orderSuccessDesc: "ইসরতস ক্লথ-এ শপিং করার জন্য আপনাকে ধন্যবাদ। আপনার অর্ডারটি সফলভাবে আমাদের সিস্টেমে যুক্ত হয়েছে। পণ্য পাঠানোর সাথে সাথে আপনাকে জানিয়ে দেওয়া হবে।",
    trackNow: "আপনার অর্ডার ট্র্যাক করুন",
    enterOrderId: "আপনার অর্ডার আইডি দিন (যেমন: AB-1001)",
    trackBtn: "খুঁজুন এবং ট্র্যাক করুন",
    orderNotFound: "এই আইডি দিয়ে কোনো অর্ডার খুঁজে পাওয়া যায়নি। দয়া করে আপনার অর্ডার আইডি যাচাই করুন।",
    orderStatus: "অর্ডারের অবস্থা",
    orderDate: "অর্ডারের তারিখ",
    paymentStatus: "পেমেন্ট স্ট্যাটাস",
    paid: "পরিশোধিত",
    unpaid: "ক্যাশ পেমেন্ট বাকি",
    timeline: "রিয়েল-টাইম শিপিং টাইমলাইন",
    notificationsTitle: "নোটিফিকেশন সেন্টার",
    noNotifications: "কোনো নতুন নোটিফিকেশন নেই।",
    markAllRead: "সব পড়া হয়েছে হিসেবে চিহ্নিত করুন",
    adminTitle: "স্টোর মালিক ড্যাশবোর্ড",
    adminOverview: "দোকানের বেচাকেনা ও অ্যানালিটিক্স",
    revenue: "মোট আয় (টাকা)",
    sales: "মোট অর্ডার",
    pendingSales: "বাকি পেমেন্ট (COD)",
    soldItems: "পাঠানো পণ্যের সংখ্যা",
    salesChartTitle: "সাপ্তাহিক বিক্রয় পারফরম্যান্স ট্রেন্ড",
    salesByCategory: "ক্যাটাগরি অনুযায়ী মোট আয়",
    productManagement: "পণ্য ইনভেন্টরি ও ক্যাটালগ",
    addProducts: "নতুন পণ্য যোগ করুন",
    actions: "অ্যাকশন",
    edit: "সম্পাদনা",
    delete: "মুছে ফেলুন",
    save: "পরিবর্তন সংরক্ষণ করুন",
    chatTitle: "এআই কাস্টমার সাপোর্ট",
    chatDesc: "ইসরতস ক্লথ-এর স্মার্ট এআই সাপোর্ট বটের সাথে কথা বলুন। যেকোনো পণ্য, দাম বা ডেলিভারি নিয়ে জিজ্ঞাসা করুন।",
    chatPlaceholder: "বাংলায় অথবা ইংরেজিতে প্রশ্ন করুন...",
    chatSend: "পাঠান",
    profileTitle: "আমার প্রোফাইল",
    profileDesc: "আপনার ডেলিভারি ঠিকানা, ফোন নম্বর এবং আপনার পূর্ববর্তী অর্ডারগুলোর তালিকা দেখুন।",
    loginTitle: "প্রোফাইলে প্রবেশ করুন",
    loginDesc: "ব্যক্তিগত প্রোফাইল ও স্টোর মালিক ড্যাশবোর্ডের দুর্দান্ত অভিজ্ঞতা নিতে সাইন ইন করুন।",
    loginBtn: "সাইন ইন করুন",
    logoutBtn: "লগ আউট করুন",
    switchLang: "English View",
    adminCredentials: "মালিক অ্যাকাউন্ট: admin@isratscloth.com | পাসওয়ার্ড: ••••",
    customerCredentials: "গ্রাহক অ্যাকাউন্ট: customer@isratscloth.com | পাসওয়ার্ড: ••••",
    userRole: "অ্যাকাউন্টের ধরন",
    welcomeBack: "স্বাগতম",
    orderHistory: "আমার অর্ডার হিস্ট্রি",
    noOrdersYet: "আপনি এখনো কোনো অর্ডার করেননি। এখনই শপিং শুরু করুন!",
    unauthorizedAdmin: "প্রবেশাধিকার সংরক্ষিত। এই প্যানেলটি দেখতে আপনাকে স্টোর মালিক অ্যাকাউন্টে লগ ইন করতে হবে।"
  }
};

const LanguageContext = createContext<{
  language: Language;
  toggleLanguage: () => void;
  t: TranslationKeys;
} | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem("ab_lang");
    return (saved === "bn" || saved === "en") ? saved : "bn"; // Default to Bangla since context is Bangladeshi products!
  });

  const toggleLanguage = () => {
    setLanguage((prev) => {
      const next = prev === "en" ? "bn" : "en";
      localStorage.setItem("ab_lang", next);
      return next;
    });
  };

  const t = translations[language];

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
