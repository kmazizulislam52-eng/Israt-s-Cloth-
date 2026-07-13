/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "./LanguageContext";
import { Message, User } from "../types";
import { MessageSquare, X, Send, Bot, User as UserIcon, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ChatSupportProps {
  currentUser: User | null;
}

export default function ChatSupport({ currentUser }: ChatSupportProps) {
  const { t, language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize from local storage or set welcome message
  useEffect(() => {
    const saved = localStorage.getItem("ab_chat_history");
    if (saved) {
      setMessages(JSON.parse(saved));
    } else {
      const welcomeMsg: Message = {
        id: "welcome-bot",
        sender: "bot",
        text: language === "bn"
          ? "আসসালামু আলাইকুম! আমারবাজার সাপোর্ট অ্যাসিস্ট্যান্টে আপনাকে স্বাগতম। আমি আপনাকে কীভাবে সাহায্য করতে পারি?"
          : "Hello and welcome to AmarBazaar Support! I am your AI assistant. How can I help you with your shopping or order today?",
        timestamp: new Date().toISOString()
      };
      setMessages([welcomeMsg]);
    }
  }, [language]);

  // Save chat to local storage
  const saveChatHistory = (msgs: Message[]) => {
    setMessages(msgs);
    localStorage.setItem("ab_chat_history", JSON.stringify(msgs));
  };

  // Scroll to bottom on updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: inputText,
      timestamp: new Date().toISOString()
    };

    const updatedMsgs = [...messages, userMsg];
    saveChatHistory(updatedMsgs);
    setInputText("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMsgs,
          userProfile: currentUser,
          lang: language
        })
      });

      if (res.ok) {
        const data = await res.json();
        const botMsg: Message = {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: data.text,
          timestamp: new Date().toISOString()
        };
        saveChatHistory([...updatedMsgs, botMsg]);
      }
    } catch (e) {
      console.error("Chatbot API failed:", e);
      // Fallback fallback error message
      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: language === "bn" ? "দুঃখিত, সংযোগে কিছু ত্রুটি হয়েছে। পুনরায় চেষ্টা করুন।" : "Sorry, connection error occurred. Please try again.",
        timestamp: new Date().toISOString()
      };
      saveChatHistory([...updatedMsgs, botMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearHistory = () => {
    localStorage.removeItem("ab_chat_history");
    const welcomeMsg: Message = {
      id: "welcome-bot",
      sender: "bot",
      text: language === "bn"
        ? "আসসালামু আলাইকুম! আমারবাজার সাপোর্ট অ্যাসিস্ট্যান্টে আপনাকে স্বাগতম। আমি আপনাকে কীভাবে সাহায্য করতে পারি?"
        : "Hello and welcome to AmarBazaar Support! I am your AI assistant. How can I help you with your shopping or order today?",
      timestamp: new Date().toISOString()
    };
    setMessages([welcomeMsg]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end font-sans" id="chat-support-widget">
      {/* Chat window bubble */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="w-[310px] sm:w-[340px] h-[400px] bg-white rounded-lg border border-slate-200 shadow-xl overflow-hidden flex flex-col mb-3"
            id="chat-window-panel"
          >
            {/* Window Header */}
            <div className="bg-slate-900 p-3 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 text-left">
                <div className="w-8 h-8 bg-white/10 rounded flex items-center justify-center">
                  <Bot className="w-4.5 h-4.5 text-white" />
                </div>
                <div>
                  <h4 className="text-xs font-bold flex items-center gap-1">
                    {t.chatTitle}
                    <Sparkles className="w-3 h-3 text-amber-300 animate-pulse" />
                  </h4>
                  <span className="text-[9px] text-slate-300 font-medium flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse"></span>
                    Online AI Assistant
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={handleClearHistory}
                  className="text-[9px] px-1.5 py-0.5 bg-white/10 hover:bg-white/20 rounded font-semibold transition-all focus:outline-none"
                  title="Clear history"
                >
                  {language === "bn" ? "মুছে ফেলুন" : "Reset"}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-slate-300 hover:text-white hover:bg-white/10 rounded-full transition-all focus:outline-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Support info note */}
            <div className="bg-slate-50 px-3 py-1.5 text-[9px] text-slate-600 font-medium text-left border-b border-slate-100">
              ⚡ {t.chatDesc}
            </div>

            {/* Conversation Log */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-50 max-h-[250px]">
              {messages.map((msg) => {
                const isBot = msg.sender === "bot";
                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-1.5 text-left ${isBot ? "" : "flex-row-reverse"}`}
                  >
                    <div className={`w-6 h-6 rounded flex items-center justify-center shrink-0 ${
                      isBot ? "bg-slate-200 text-slate-700" : "bg-slate-300 text-slate-900"
                    }`}>
                      {isBot ? <Bot className="w-3.5 h-3.5" /> : <UserIcon className="w-3.5 h-3.5" />}
                    </div>

                    <div className={`p-2 rounded-md text-xs max-w-[75%] leading-normal ${
                      isBot
                        ? "bg-white border border-slate-200 text-slate-800 rounded-bl-none font-medium shadow-xs"
                        : "bg-slate-900 text-white rounded-br-none font-semibold shadow-xs"
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex items-end gap-1.5 text-left">
                  <div className="w-6 h-6 rounded bg-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="p-2 bg-white border border-slate-200 rounded rounded-bl-none text-xs text-slate-400 font-medium shadow-xs flex items-center gap-1 animate-pulse">
                    <span>AI typing</span>
                    <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce"></span>
                    <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                    <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce delay-300"></span>
                  </div>
                </div>
              )}
            </div>

            {/* Message input */}
            <form onSubmit={handleSend} className="p-2 border-t border-slate-100 bg-white flex gap-1.5">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={t.chatPlaceholder}
                className="flex-1 px-2.5 py-1.5 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-medium bg-slate-50 focus:bg-white"
                id="support-chat-input"
              />
              <button
                type="submit"
                className="p-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded shadow-sm focus:outline-none transition-all"
                id="support-chat-send-btn"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launcher Bubble */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 bg-slate-900 hover:bg-slate-800 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all focus:outline-none relative"
        aria-label="Open support chat"
        id="support-chat-launcher"
      >
        {isOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5 animate-pulse" />}
        {!isOpen && (
          <span className="absolute top-0 right-0 h-3 w-3 bg-red-500 border-2 border-white rounded-full"></span>
        )}
      </button>
    </div>
  );
}
