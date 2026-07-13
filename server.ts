/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { Product, Order, Review, Notification, Message } from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory data store with high-quality Bangladeshi and global products
let products: Product[] = [
  {
    id: "prod-1",
    nameEn: "Sundarbans Organic Honey",
    nameBn: "সুন্দরবনের খাঁটি মধু",
    descriptionEn: "100% pure, natural, and raw organic honey collected directly from the wild hives of the Sundarbans mangrove forest.",
    descriptionBn: "সুন্দরবনের প্রাকৃতিক চাক থেকে সরাসরি সংগৃহীত শতভাগ খাঁটি ও প্রাকৃতিক মধু।",
    price: 650,
    category: "Food & Grocery",
    image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=800",
    rating: 4.8,
    stock: 25,
    reviewsCount: 12
  },
  {
    id: "prod-2",
    nameEn: "Handloom Jamdani Cotton Saree",
    nameBn: "হাতে বোনা সুতি জামদানি শাড়ি",
    descriptionEn: "Exquisite hand-woven Jamdani saree crafted by traditional artisans of Sonargaon, featuring fine motifs and breathable fabric.",
    descriptionBn: "সোনারগাঁওয়ের ঐতিহ্যবাহী কারিগরদের হাতে বোনা সুতি জামদানি শাড়ি। দৃষ্টিনন্দন নকশা ও আরামদায়ক ফেব্রিক।",
    price: 3800,
    category: "Clothing & Fashion",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800",
    rating: 4.9,
    stock: 8,
    reviewsCount: 6
  },
  {
    id: "prod-3",
    nameEn: "Premium Rajshahi Silk Scarf",
    nameBn: "প্রিমিয়াম রাজশাহী সিল্ক স্কার্ফ",
    descriptionEn: "Ultra-soft, pure mulberry silk scarf from Rajshahi, elegantly finished with hand-rolled hems. Perfect for all seasons.",
    descriptionBn: "রাজশাহীর শতভাগ খাঁটি মালবেরি সিল্কের নরম স্কার্ফ। অত্যন্ত মার্জিত এবং সব ঋতুর জন্য উপযোগী।",
    price: 1200,
    category: "Clothing & Fashion",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=800",
    rating: 4.7,
    stock: 15,
    reviewsCount: 4
  },
  {
    id: "prod-4",
    nameEn: "Genuine Leather Slim Wallet",
    nameBn: "চামড়ার স্লিম ওয়ালেট",
    descriptionEn: "Handcrafted from full-grain Bangladeshi leather. Sleek design with RFID blocking, multiple card slots, and a cash compartment.",
    descriptionBn: "দেশি চামড়া দিয়ে তৈরি স্লিম এবং স্টাইলিশ ওয়ালেট। এটি RFID প্রটেক্টেড এবং দীর্ঘস্থায়ী।",
    price: 950,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=800",
    rating: 4.6,
    stock: 40,
    reviewsCount: 18
  },
  {
    id: "prod-5",
    nameEn: "Srimangal Premium Black Tea",
    nameBn: "শ্রীমঙ্গলের প্রিমিয়াম ব্ল্যাক টি",
    descriptionEn: "Single-origin orthodox black tea harvested from the lush hills of Srimangal, offering a rich aroma and full-bodied taste.",
    descriptionBn: "শ্রীমঙ্গলের সবুজ পাহাড় থেকে সংগৃহীত সিঙ্গেল-অরিজিন ব্ল্যাক টি। চমৎকার সুবাস এবং সতেজ স্বাদ।",
    price: 320,
    category: "Food & Grocery",
    image: "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&q=80&w=800",
    rating: 4.5,
    stock: 50,
    reviewsCount: 9
  },
  {
    id: "prod-6",
    nameEn: "Artisan Terracotta Clay Vase",
    nameBn: "মাটির কারুকার্যময় ফুলদানি",
    descriptionEn: "Beautiful handcrafted terracotta flower vase painted by folk artists, celebrating traditional Bengali pottery designs.",
    descriptionBn: "বাঙালির ঐতিহ্যবাহী লোকশিল্পের আদলে তৈরি ও হাতে আঁকা পোড়ামাটির সুদৃশ্য ফুলদানি।",
    price: 450,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=800",
    rating: 4.4,
    stock: 12,
    reviewsCount: 5
  }
];

let reviews: Review[] = [
  {
    id: "rev-1",
    productId: "prod-1",
    userName: "Nusrat Jahan",
    rating: 5,
    comment: "অসাধারণ খাঁটি মধু! গন্ধটা একদম আসল চাকের মধুর মতো। পরবর্তীতে আবার অর্ডার করব।",
    date: "2026-07-01"
  },
  {
    id: "rev-2",
    productId: "prod-1",
    userName: "Rahat Chowdhury",
    rating: 4,
    comment: "Very good quality organic honey. Tastes premium. Shipping was fast.",
    date: "2026-07-04"
  },
  {
    id: "rev-3",
    productId: "prod-2",
    userName: "Sultana Razia",
    rating: 5,
    comment: "শাড়িটির সুতোর কাজ খুবই সূক্ষ্ম এবং আরামদায়ক। সোনারগাঁওয়ের ঐতিহ্য বজায় রেখেছে। অত্যন্ত খুশি।",
    date: "2026-07-06"
  },
  {
    id: "rev-4",
    productId: "prod-4",
    userName: "Arifur Rahman",
    rating: 5,
    comment: "Sleek wallet, fits nicely in pocket. Beautiful genuine leather aroma.",
    date: "2026-07-10"
  }
];

let orders: Order[] = [
  {
    id: "AB-1001",
    items: [
      { product: products[0], quantity: 2 },
      { product: products[4], quantity: 1 }
    ],
    total: 1620,
    shippingName: "Zahid Hasan",
    shippingEmail: "zahid@gmail.com",
    shippingPhone: "+8801712345678",
    shippingAddress: "House 45, Road 12, Dhanmondi, Dhaka",
    date: "2026-07-10T14:30:00Z",
    status: "shipped",
    paymentStatus: "paid",
    paymentMethod: "bkash",
    trackingUpdates: [
      {
        status: "pending",
        timestamp: "2026-07-10T14:30:00Z",
        noteEn: "Order placed successfully. Payment authorized via bKash.",
        noteBn: "অর্ডারটি সফলভাবে গ্রহণ করা হয়েছে। বিকাশ পেমেন্ট সম্পন্ন হয়েছে।"
      },
      {
        status: "processing",
        timestamp: "2026-07-10T17:15:00Z",
        noteEn: "Order packed and processed at Dhaka Central Warehouse.",
        noteBn: "পণ্যগুলো প্যাক করা হয়েছে এবং কেন্দ্রীয় ওয়ারহাউজে প্রসেস করা হচ্ছে।"
      },
      {
        status: "shipped",
        timestamp: "2026-07-11T09:45:00Z",
        noteEn: "Package is on its way via Pathao Delivery.",
        noteBn: "প্যাকেজটি পাঠাও ডেলিভারির মাধ্যমে আপনার ঠিকানায় পাঠানো হয়েছে।"
      }
    ]
  },
  {
    id: "AB-1002",
    items: [
      { product: products[1], quantity: 1 }
    ],
    total: 3800,
    shippingName: "Fariha Kabir",
    shippingEmail: "fariha@outlook.com",
    shippingPhone: "+8801822334455",
    shippingAddress: "Flat 4B, Shurma Heights, Sylhet",
    date: "2026-07-12T10:15:00Z",
    status: "processing",
    paymentStatus: "paid",
    paymentMethod: "card",
    trackingUpdates: [
      {
        status: "pending",
        timestamp: "2026-07-12T10:15:00Z",
        noteEn: "Order received with secure Visa payment validation.",
        noteBn: "ভিসা কার্ড পেমেন্ট নিশ্চিতকরণের সাথে অর্ডারটি গ্রহণ করা হয়েছে।"
      },
      {
        status: "processing",
        timestamp: "2026-07-12T13:40:00Z",
        noteEn: "Artisans verifying weaving quality parameters before dispatch.",
        noteBn: "পাঠানোর পূর্বে কারিগররা বুনন মান যাচাই করছেন।"
      }
    ]
  }
];

let notifications: Notification[] = [
  {
    id: "not-1",
    textEn: "Order AB-1001 has been successfully shipped!",
    textBn: "আপনার অর্ডার AB-1001 সফলভাবে শিপ করা হয়েছে!",
    read: false,
    timestamp: "2026-07-11T09:45:00Z",
    type: "order_status",
    orderId: "AB-1001"
  },
  {
    id: "not-2",
    textEn: "Welcome to Israt's Cloth! Explore authentic goods.",
    textBn: "ইসরতস ক্লথ-এ আপনাকে স্বাগতম! ঐতিহ্যবাহী দেশি পণ্য খুঁজুন।",
    read: true,
    timestamp: "2026-07-12T00:00:00Z",
    type: "general"
  }
];

// Lazy initialization helper for Gemini SDK
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// REST API Endpoints

// 1. PRODUCTS
app.get("/api/products", (req, res) => {
  res.json(products);
});

app.post("/api/products", (req, res) => {
  const { nameEn, nameBn, descriptionEn, descriptionBn, price, category, image, stock } = req.body;
  if (!nameEn || !nameBn || price === undefined || stock === undefined) {
    return res.status(400).json({ error: "Required fields are missing" });
  }

  const newProduct: Product = {
    id: `prod-${products.length + 1}`,
    nameEn,
    nameBn,
    descriptionEn: descriptionEn || "",
    descriptionBn: descriptionBn || "",
    price: Number(price),
    category: category || "General",
    image: image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800",
    rating: 5.0,
    stock: Number(stock),
    reviewsCount: 0
  };

  products.push(newProduct);
  res.status(201).json(newProduct);
});

app.put("/api/products/:id", (req, res) => {
  const { id } = req.params;
  const index = products.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  const updated = { ...products[index], ...req.body };
  products[index] = updated;
  res.json(updated);
});

app.delete("/api/products/:id", (req, res) => {
  const { id } = req.params;
  const initialLength = products.length;
  products = products.filter(p => p.id !== id);
  if (products.length === initialLength) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.json({ success: true, message: "Product deleted" });
});

// 2. REVIEWS
app.get("/api/products/:id/reviews", (req, res) => {
  const { id } = req.params;
  const productReviews = reviews.filter(r => r.productId === id);
  res.json(productReviews);
});

app.post("/api/products/:id/reviews", (req, res) => {
  const { id } = req.params;
  const { userName, rating, comment } = req.body;

  if (!userName || !rating) {
    return res.status(400).json({ error: "UserName and rating are required." });
  }

  const newReview: Review = {
    id: `rev-${reviews.length + 1}`,
    productId: id,
    userName,
    rating: Number(rating),
    comment: comment || "",
    date: new Date().toISOString().split("T")[0]
  };

  reviews.push(newReview);

  // Update product's average rating & reviewsCount
  const productIndex = products.findIndex(p => p.id === id);
  if (productIndex !== -1) {
    const productReviews = reviews.filter(r => r.productId === id);
    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    products[productIndex].rating = parseFloat((sum / productReviews.length).toFixed(1));
    products[productIndex].reviewsCount = productReviews.length;
  }

  res.status(201).json(newReview);
});

// 3. ORDERS & TRACKING
app.get("/api/orders", (req, res) => {
  res.json(orders);
});

app.get("/api/orders/:id", (req, res) => {
  const { id } = req.params;
  const order = orders.find(o => o.id === id || o.id.toLowerCase() === id.toLowerCase());
  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }
  res.json(order);
});

app.post("/api/orders", (req, res) => {
  const { items, total, shippingName, shippingEmail, shippingPhone, shippingAddress, paymentMethod } = req.body;

  if (!items || items.length === 0 || !shippingName || !shippingAddress) {
    return res.status(400).json({ error: "Missing required order information." });
  }

  const orderId = `AB-${Math.floor(1000 + Math.random() * 9000)}`;
  const isPaid = paymentMethod !== "cod"; // COD is pending, card/bKash is paid in simulation

  const newOrder: Order = {
    id: orderId,
    items,
    total: Number(total),
    shippingName,
    shippingEmail,
    shippingPhone,
    shippingAddress,
    date: new Date().toISOString(),
    status: "pending",
    paymentStatus: isPaid ? "paid" : "pending",
    paymentMethod,
    trackingUpdates: [
      {
        status: "pending",
        timestamp: new Date().toISOString(),
        noteEn: `Order created successfully. Method: ${paymentMethod.toUpperCase()}.`,
        noteBn: `অর্ডারটি সফলভাবে তৈরি করা হয়েছে। পেমেন্ট মাধ্যম: ${paymentMethod.toUpperCase()}।`
      }
    ]
  };

  // Adjust stock levels
  items.forEach((item: any) => {
    const pIndex = products.findIndex(p => p.id === item.product.id);
    if (pIndex !== -1) {
      products[pIndex].stock = Math.max(0, products[pIndex].stock - item.quantity);
    }
  });

  orders.push(newOrder);

  // Add Notification
  notifications.unshift({
    id: `not-${notifications.length + 1}`,
    textEn: `New order ${orderId} has been placed!`,
    textBn: `নতুন অর্ডার ${orderId} তৈরি করা হয়েছে!`,
    read: false,
    timestamp: new Date().toISOString(),
    type: "order_status",
    orderId
  });

  res.status(201).json(newOrder);
});

// Admin status updater
app.put("/api/orders/:id/status", (req, res) => {
  const { id } = req.params;
  const { status, noteEn, noteBn } = req.body;

  const orderIndex = orders.findIndex(o => o.id === id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: "Order not found" });
  }

  const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  orders[orderIndex].status = status;
  if (status === "delivered") {
    orders[orderIndex].paymentStatus = "paid"; // Deliver means paid
  }

  const trackingEntry = {
    status,
    timestamp: new Date().toISOString(),
    noteEn: noteEn || `Status updated to ${status}.`,
    noteBn: noteBn || `অর্ডারের বর্তমান অবস্থা: ${status}।`
  };

  orders[orderIndex].trackingUpdates.push(trackingEntry);

  // Notify client
  notifications.unshift({
    id: `not-${notifications.length + 1}`,
    textEn: `Order ${id} is now ${status}!`,
    textBn: `অর্ডার ${id} এখন ${status} অবস্থায় রয়েছে!`,
    read: false,
    timestamp: new Date().toISOString(),
    type: "order_status",
    orderId: id
  });

  res.json(orders[orderIndex]);
});

// 4. NOTIFICATIONS
app.get("/api/notifications", (req, res) => {
  res.json(notifications);
});

app.post("/api/notifications/read", (req, res) => {
  notifications.forEach(n => n.read = true);
  res.json({ success: true, message: "All notifications marked as read." });
});

// 5. STORE ANALYTICS (COMPREHENSIVE DATA)
app.get("/api/analytics", (req, res) => {
  const totalRevenue = orders
    .filter(o => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + o.total, 0);

  const pendingRevenue = orders
    .filter(o => o.paymentStatus !== "paid" && o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const ordersCount = orders.length;
  const totalProductsSold = orders
    .filter(o => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.items.reduce((iSum, i) => iSum + i.quantity, 0), 0);

  // Category summary
  const categoriesSales: Record<string, number> = {};
  orders.filter(o => o.status !== "cancelled").forEach(o => {
    o.items.forEach(item => {
      const cat = item.product.category;
      categoriesSales[cat] = (categoriesSales[cat] || 0) + (item.product.price * item.quantity);
    });
  });

  const categoryData = Object.entries(categoriesSales).map(([name, value]) => ({
    name,
    value
  }));

  // Trend analysis (last 7 days simulation based on existing orders dates)
  const salesHistory = [
    { day: "Mon", sales: 1200 },
    { day: "Tue", sales: 2100 },
    { day: "Wed", sales: 1800 },
    { day: "Thu", sales: 3400 },
    { day: "Fri", sales: 4600 },
    { day: "Sat", sales: 1620 }, // Zahid's order
    { day: "Sun", sales: 3800 }  // Fariha's order
  ];

  res.json({
    totalRevenue,
    pendingRevenue,
    ordersCount,
    totalProductsSold,
    categoryData,
    salesHistory
  });
});

// 5b. ADMINS MANAGEMENT & AUTH
interface AdminAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  adminRole: "owner" | "moderator";
}

let admins: AdminAccount[] = [
  {
    id: "adm-1",
    name: "Israt (Owner)",
    email: "kmazizulislam52@gmail.com",
    password: "2926",
    adminRole: "owner"
  }
];

// Auth login endpoint
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  // Check admin accounts
  const adminMatch = admins.find(
    a => a.email.toLowerCase() === email.toLowerCase() && a.password === password
  );

  if (adminMatch) {
    // Return admin info
    return res.json({
      user: {
        id: adminMatch.id,
        name: adminMatch.name,
        email: adminMatch.email,
        role: "admin",
        adminRole: adminMatch.adminRole
      }
    });
  }

  // Check mock customer
  if (email.toLowerCase() === "customer@isratscloth.com" && password === "customer123") {
    return res.json({
      user: {
        id: "usr-customer",
        name: "Sabbir Ahmed",
        email: "customer@isratscloth.com",
        role: "customer",
        phone: "+8801999888777",
        address: "House 12, Road 4, Sector 7, Uttara, Dhaka"
      }
    });
  }

  res.status(401).json({ error: "Invalid credentials" });
});

// Get list of admins
app.get("/api/admins", (req, res) => {
  // Return without passwords
  const safeAdmins = admins.map(a => ({
    id: a.id,
    name: a.name,
    email: a.email,
    adminRole: a.adminRole
  }));
  res.json(safeAdmins);
});

// Add new admin
app.post("/api/admins", (req, res) => {
  const { name, email, password, adminRole } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "All fields are required." });
  }

  // Limit to 5 total admins
  if (admins.length >= 5) {
    return res.status(400).json({
      error: "Maximum limit of 5 admin accounts reached.",
      errorBn: "সর্বোচ্চ ৫ জন অ্যাডমিন অ্যাকাউন্ট যোগ করা সম্ভব।"
    });
  }

  // Check duplicate email
  if (admins.some(a => a.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({
      error: "An admin with this email already exists.",
      errorBn: "এই ইমেইল দিয়ে ইতোমধ্যে একটি অ্যাডমিন অ্যাকাউন্ট আছে।"
    });
  }

  const newAdmin: AdminAccount = {
    id: `adm-${Date.now()}`,
    name,
    email,
    password,
    adminRole: adminRole || "moderator"
  };

  admins.push(newAdmin);

  res.status(201).json({
    id: newAdmin.id,
    name: newAdmin.name,
    email: newAdmin.email,
    adminRole: newAdmin.adminRole
  });
});

// Delete admin
app.delete("/api/admins/:id", (req, res) => {
  const { id } = req.params;
  const adminIndex = admins.findIndex(a => a.id === id);

  if (adminIndex === -1) {
    return res.status(404).json({ error: "Admin not found." });
  }

  const targetAdmin = admins[adminIndex];
  if (targetAdmin.adminRole === "owner") {
    return res.status(400).json({
      error: "Cannot delete the owner account.",
      errorBn: "মালিক অ্যাকাউন্টটি মুছে ফেলা সম্ভব নয়।"
    });
  }

  admins.splice(adminIndex, 1);
  res.json({ success: true, message: "Admin removed successfully." });
});

// 6. CUSTOMER SUPPORT AI CHAT (LAZY INITIALIZATION OF GEMINI)
app.post("/api/chat", async (req, res) => {
  const { messages, userProfile } = req.body;
  if (!messages || messages.length === 0) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  const latestMessage = messages[messages.length - 1].text;
  const activeLang = req.body.lang || "en";

  // System instruction detailing the e-commerce context, bilingual response, and catalogs.
  const systemInstruction = `You are a helpful customer support AI agent for "Israt's Cloth" (ইসরতস ক্লথ), an authentic clothing and fashion marketplace in Bangladesh.
  Your goals:
  - Welcome clients with warm Bengali/English greetings.
  - Help clients trace orders. Tell them they can track orders in the "Order Tracking" tab with their Order ID (e.g., AB-1001, AB-1002).
  - Inform them of current product availability (Sundarbans Honey, Rajshahi Silk, Srimangal Black Tea, Clay Potteries, Jamdani Sarees, Leather Wallets).
  - Always respond in the language the user initiated with (${activeLang === "bn" ? "Bengali" : "English"}). If they speak in English, answer in English. If they speak in Bangla or Banglish, answer in Bangla.
  - Highlight friendly, authentic, humble customer-centric policies.
  - Offer accurate, realistic answers.
  - Standard Delivery time: 1-2 days inside Dhaka, 3-4 days outside Dhaka. Delivery Charge: 60 BDT (Dhaka), 120 BDT (outside).
  - Customer information provided: ${userProfile ? JSON.stringify(userProfile) : "Guest customer"}.
  - Address the user politely, using terms like "Sir/Madam" or "ভাইয়া/আপু" to feel personalized.`;

  const ai = getAiClient();

  if (ai) {
    try {
      // Reformat history into Gemini SDK format
      const formattedContents = messages.map((m: Message) => ({
        role: m.sender === "user" ? "user" : "model",
        parts: [{ text: m.text }]
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction,
          temperature: 0.7
        }
      });

      const replyText = response.text || (activeLang === "bn" ? "দুঃখিত, আমি এই মুহূর্তে আপনাকে সহায়তা করতে পারছি না।" : "Sorry, I am unable to assist you at this moment.");
      return res.json({ text: replyText });
    } catch (e: any) {
      console.error("Gemini Error:", e);
      // Fallback in case of runtime error
    }
  }

  // Simulated AI Support Fallback (when API key is missing or fails)
  const userText = latestMessage.toLowerCase();
  let botResponse = "";

  if (activeLang === "bn") {
    if (userText.includes("অর্ডার") || userText.includes("delivery") || userText.includes("ট্র্যাকিং")) {
      botResponse = "আপনার অর্ডারটি ট্র্যাক করতে অনুগ্রহ করে 'অর্ডার ট্র্যাকিং' (Order Tracking) ট্যাবে গিয়ে আপনার অর্ডার আইডি (যেমন: AB-1001) দিয়ে সার্চ করুন। আমাদের স্ট্যান্ডার্ড ডেলিভারি সময় ১-৩ দিন।";
    } else if (userText.includes("মধু") || userText.includes("honey")) {
      botResponse = "আমাদের সুন্দরবনের খাঁটি মধু ১০০% প্রাকৃতিক ও সরাসরি চাক থেকে সংগৃহীত। প্রতি কেজি ৬৫০ টাকা। এটি আমাদের অন্যতম বেস্টসেলার!";
    } else if (userText.includes("শাড়ি") || userText.includes("jamdani") || userText.includes("saree")) {
      botResponse = "আমাদের সুতি জামদানি শাড়িগুলো ঐতিহ্যবাহী সোনারগাঁওয়ের তাঁতিদের হাতে বোনা। বুনন মান খুবই চমৎকার এবং আরামদায়ক।";
    } else if (userText.includes("হ্যালো") || userText.includes("হাই") || userText.includes("কেমন আছেন")) {
      botResponse = "আসসালামু আলাইকুম! ইসরতস ক্লথ-এ আপনাকে স্বাগতম। আজ আপনাকে কীভাবে সাহায্য করতে পারি? পণ্য বা অর্ডার সম্পর্কিত যেকোনো প্রশ্ন করতে পারেন।";
    } else {
      botResponse = "চমৎকার প্রশ্নের জন্য ধন্যবাদ! আমি ইসরতস ক্লথ-এর এআই সাপোর্ট এজেন্ট। আমরা সুন্দরবনের মধু, জামদানি শাড়ি, রাজশাহী সিল্ক এবং শ্রীমঙ্গলের চা সরবরাহ করি। আপনি যেকোনো সময় সহজে শপিং কার্ট থেকে অর্ডার করতে পারেন!";
    }
  } else {
    if (userText.includes("order") || userText.includes("track") || userText.includes("status")) {
      botResponse = "To trace your package, navigate to the 'Order Tracking' tab and search using your Order ID (e.g., AB-1001). Inside Dhaka delivery takes 1-2 days, and outside Dhaka takes 3-4 days.";
    } else if (userText.includes("honey") || userText.includes("sundarban")) {
      botResponse = "Our Sundarbans Organic Honey is 100% pure, natural, and wild-harvested. Priced at 650 BDT, it is a highly rated organic product!";
    } else if (userText.includes("saree") || userText.includes("jamdani")) {
      botResponse = "Our exquisite handloom Jamdani Sarees are hand-woven in Sonargaon. They feature exceptional artistic details and breathable fabric.";
    } else if (userText.includes("hello") || userText.includes("hi") || userText.includes("hey")) {
      botResponse = "Hello and welcome to Israt's Cloth! I am your AI support assistant. How can I help you today? Feel free to ask about products, checkout, or track your delivery!";
    } else {
      botResponse = "Thank you for reaching out! I am Israt's Cloth's intelligent support assistant. We showcase premium Bangladeshi goods like Sundarbans Honey, Rajshahi Silk, Srimangal Black Tea, and genuine leather wallets. How may I guide you?";
    }
  }

  setTimeout(() => {
    res.json({ text: botResponse });
  }, 400);
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
