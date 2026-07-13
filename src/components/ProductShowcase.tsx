/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useLanguage } from "./LanguageContext";
import { Product, Review, User } from "../types";
import { Search, Star, MessageSquare, Plus, ShoppingCart, Tag, Sparkles, X, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ProductShowcaseProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  currentUser: User | null;
  refreshProducts: () => void;
}

export default function ProductShowcase({ products, onAddToCart, currentUser, refreshProducts }: ProductShowcaseProps) {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Reviews modal state
  const [reviewProduct, setReviewProduct] = useState<Product | null>(null);
  const [productReviews, setProductReviews] = useState<Review[]>([]);
  const [reviewUserName, setReviewUserName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");

  useEffect(() => {
    if (currentUser) {
      setReviewUserName(currentUser.name);
    }
  }, [currentUser]);

  // Fetch reviews when review modal opens
  useEffect(() => {
    if (reviewProduct) {
      fetch(`/api/products/${reviewProduct.id}/reviews`)
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => setProductReviews(data))
        .catch((e) => console.error("Error loading reviews:", e));
    }
  }, [reviewProduct]);

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewProduct) return;
    setIsSubmitting(true);
    setReviewMessage("");

    try {
      const res = await fetch(`/api/products/${reviewProduct.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: reviewUserName || "Anonymous Buyer",
          rating: reviewRating,
          comment: reviewComment,
        }),
      });

      if (res.ok) {
        const addedReview = await res.json();
        setProductReviews((prev) => [addedReview, ...prev]);
        setReviewComment("");
        setReviewMessage(language === "bn" ? "রিভিউ সফলভাবে যোগ করা হয়েছে!" : "Review added successfully!");
        refreshProducts(); // reload average ratings in parent state
      } else {
        setReviewMessage("Failed to submit review. Try again.");
      }
    } catch (err) {
      console.error(err);
      setReviewMessage("Error writing review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Extract categories
  const categories = [
    { en: "All", bn: "সকল ক্যাটাগরি", key: "All" },
    { en: "Food & Grocery", bn: "খাদ্য ও মুদি", key: "Food & Grocery" },
    { en: "Clothing & Fashion", bn: "পোশাক ও ফ্যাশন", key: "Clothing & Fashion" },
    { en: "Accessories", bn: "এক্সেসরিজ", key: "Accessories" },
    { en: "Home & Living", bn: "হোম ও লিভিং", key: "Home & Living" },
  ];

  const filteredProducts = products.filter((p) => {
    const name = language === "bn" ? p.nameBn : p.nameEn;
    const desc = language === "bn" ? p.descriptionBn : p.descriptionEn;
    const matchesSearch =
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6" id="product-showcase-section">
      {/* Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-8 text-white shadow-sm relative overflow-hidden mb-6 flex flex-col md:flex-row items-center justify-between gap-4" id="bazaar-banner">
        <div className="relative z-10 space-y-2 max-w-xl text-center md:text-left">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[10px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            {language === "bn" ? "১০০% খাঁটি ও ঐতিহ্যবাহী দেশি পণ্য" : "100% Authentic Bangladeshi Goods"}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {t.appName} - {language === "bn" ? "খাঁটি দেশি পণ্যের সমাহার" : "Your Authentic Bazaar"}
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            {t.tagline}
          </p>
        </div>
        <div className="relative z-10 w-full max-w-xs" id="banner-search">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-white/10 text-white placeholder-slate-400 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white focus:text-slate-900 focus:placeholder-slate-400 text-xs font-semibold shadow-sm transition-all"
            />
          </div>
        </div>
        {/* Background blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-teal-500/10 rounded-full blur-2xl -ml-20 -mb-20"></div>
      </div>

      {/* Category List */}
      <div className="flex flex-wrap items-center gap-1.5 mb-6 justify-center sm:justify-start" id="category-filters">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setSelectedCategory(cat.key)}
            className={`px-3 py-1.5 rounded-md text-xs font-bold tracking-wide transition-all border focus:outline-none ${
              selectedCategory === cat.key
                ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            {language === "bn" ? cat.bn : cat.en}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200" id="empty-product-state">
          <p className="text-slate-400 text-xs font-medium">
            {language === "bn" ? "দুঃখিত, এই নামের কোনো পণ্য খুঁজে পাওয়া যায়নি!" : "No products match your search parameters."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" id="product-grid">
          {filteredProducts.map((prod) => (
            <motion.div
              layout
              key={prod.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex flex-col overflow-hidden group"
              id={`product-card-${prod.id}`}
            >
              {/* Product Image */}
              <div className="relative aspect-video overflow-hidden bg-slate-50">
                <img
                  src={prod.image}
                  alt={language === "bn" ? prod.nameBn : prod.nameEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-2.5 left-2.5 bg-white/90 backdrop-blur-md text-[9px] px-2 py-0.5 rounded font-bold text-slate-700 shadow-sm flex items-center gap-1 border border-slate-200/50">
                  <Tag className="w-3 h-3 text-emerald-600" />
                  {language === "bn" ? prod.category : prod.category}
                </span>

                {prod.stock <= 5 && prod.stock > 0 && (
                  <span className="absolute top-2.5 right-2.5 bg-red-500 text-white text-[8px] px-2 py-0.5 rounded font-black tracking-wider animate-pulse shadow-sm">
                    {language === "bn" ? "সীমিত স্টক!" : "LOW STOCK!"}
                  </span>
                )}
              </div>

              {/* Card Body */}
              <div className="p-3.5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  {/* Rating display */}
                  <div className="flex items-center gap-1 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/50">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span className="text-[10px] font-bold text-amber-800">{prod.rating}</span>
                  </div>

                  {/* Reviews Trigger */}
                  <button
                    onClick={() => setReviewProduct(prod)}
                    className="text-[10px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 underline decoration-slate-200 hover:decoration-slate-400"
                  >
                    <MessageSquare className="w-3 h-3" />
                    {prod.reviewsCount} {t.reviews}
                  </button>
                </div>

                <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-600 transition-colors line-clamp-1">
                  {language === "bn" ? prod.nameBn : prod.nameEn}
                </h3>

                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed flex-1">
                  {language === "bn" ? prod.descriptionBn : prod.descriptionEn}
                </p>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase block leading-none">Price</span>
                    <span className="text-base font-black text-slate-900">৳ {prod.price}</span>
                  </div>

                  {prod.stock > 0 ? (
                    <button
                      onClick={() => onAddToCart(prod)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded text-[11px] transition-all focus:outline-none shadow-sm"
                      id={`add-to-cart-btn-${prod.id}`}
                    >
                      <ShoppingCart className="w-3 h-3" />
                      {t.addToCart}
                    </button>
                  ) : (
                    <span className="px-2.5 py-1.5 bg-slate-100 text-slate-400 font-bold rounded text-[10px] border border-slate-200/50">
                      {t.outOfStock}
                    </span>
                  )}
                </div>

                <div className="text-[9px] font-bold text-slate-400 mt-1.5 text-right font-mono">
                  {prod.stock} {t.stockLeft}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Reviews Details & Write Review MODAL */}
      <AnimatePresence>
        {reviewProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setReviewProduct(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[85vh]"
              id="reviews-modal"
            >
              {/* Modal Header */}
              <div className="bg-emerald-50 p-5 border-b border-emerald-100 flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-emerald-900">
                    {language === "bn" ? reviewProduct.nameBn : reviewProduct.nameEn}
                  </h3>
                  <p className="text-xs text-emerald-700 mt-0.5">{t.writeReview}</p>
                </div>
                <button
                  onClick={() => setReviewProduct(null)}
                  className="p-1 text-emerald-800 hover:bg-emerald-100 rounded-full transition-all focus:outline-none"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Scroll Container */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Review Form */}
                <form onSubmit={handlePostReview} className="bg-gray-50 rounded-2xl p-4 border border-gray-100/50 space-y-4">
                  <h4 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    {t.reviewThis}
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">{t.yourName}</label>
                      <input
                        type="text"
                        value={reviewUserName}
                        onChange={(e) => setReviewUserName(e.target.value)}
                        placeholder="John Doe"
                        required
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">{t.ratingValue}</label>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setReviewRating(star)}
                            className="focus:outline-none"
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= reviewRating ? "fill-amber-400 text-amber-400" : "text-gray-200"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Comment</label>
                    <textarea
                      rows={2}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder={t.commentPlaceholder}
                      required
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs bg-white"
                    />
                  </div>

                  {reviewMessage && (
                    <p className={`text-xs font-semibold p-2 rounded-lg border ${
                      reviewMessage.includes("successfully") || reviewMessage.includes("সফলভাবে")
                        ? "bg-emerald-50 border-emerald-100 text-emerald-800"
                        : "bg-red-50 border-red-100 text-red-800"
                    }`}>
                      {reviewMessage}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md transition-all disabled:opacity-50"
                    >
                      {isSubmitting ? "Submitting..." : t.submitReview}
                    </button>
                  </div>
                </form>

                {/* Reviews History */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-gray-900 border-b border-gray-50 pb-2">
                    {language === "bn" ? "ক্রেতাদের মতামত" : "Buyer Experiences"} ({productReviews.length})
                  </h4>

                  <div className="space-y-3">
                    {productReviews.length === 0 ? (
                      <div className="text-center py-8 text-gray-400 text-xs">
                        {language === "bn" ? "এই পণ্যের জন্য এখনো কোনো রিভিউ দেওয়া হয়নি!" : "No reviews for this product yet. Be the first!"}
                      </div>
                    ) : (
                      productReviews.map((rev) => (
                        <div key={rev.id} className="border-b border-gray-50 pb-3 last:border-b-0">
                          <div className="flex justify-between items-start gap-2 mb-1.5">
                            <div>
                              <span className="text-xs font-bold text-gray-800">{rev.userName}</span>
                              <span className="text-[10px] text-gray-400 font-mono ml-2">{rev.date}</span>
                            </div>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-3 h-3 ${
                                    star <= rev.rating ? "fill-amber-400 text-amber-400" : "text-gray-200"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-gray-600 leading-relaxed font-medium">
                            {rev.comment}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Close footer */}
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end">
                <button
                  onClick={() => setReviewProduct(null)}
                  className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-xl text-xs transition-all focus:outline-none"
                >
                  {t.close}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
