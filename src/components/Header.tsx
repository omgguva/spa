import React, { useState, useEffect } from "react";
import { Clock, Flame, Shield, HelpCircle, User } from "lucide-react";
import { FreelancerProfile } from "../types";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  profile: FreelancerProfile;
}

export default function Header({ activeTab, setActiveTab, profile }: HeaderProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDateLabel = (date: Date) => {
    const year = date.getFullYear();
    const showaYear = year - 1925; // elegant retro Showa year representation
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDays = ["日", "一", "二", "三", "四", "五", "六"];
    const weekDay = weekDays[date.getDay()];
    
    return {
      gregorian: `${year}年${month}月${day}日 (星期${weekDay})`,
      showa: `昭和 ${showaYear} 年`,
    };
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("zh-TW", { hour12: false });
  };

  const dateDetails = formatDateLabel(time);

  const tabs = [
    { id: "dashboard", label: "儀表板首頁", desc: "SENTO DASHBOARD" },
    { id: "projects", label: "客戶與專案", desc: "GUEST SYSTEM" },
    { id: "tasks", label: "收支結帳任務", desc: "FINANCE CHORES" },
    { id: "profile", label: "職人大帳設定", desc: "PROFILE SETTINGS" },
  ];

  return (
    <header className="w-full bg-[#FFFFFF]/90 text-[#2D2926] border-b border-showa-navy/20 select-none">
      {/* Top micro-bar: Editorial layout details */}
      <div className="bg-[#1A2F4B] text-[#F4F1EA] px-6 py-2.5 flex items-center justify-between text-[11px] tracking-widest font-mono uppercase border-b border-[#1A2F4B]/10">
        <div className="flex items-center gap-2">
          <span className="inline-block animate-ping rounded-full h-1.5 w-1.5 bg-[#FFA500]" />
          <span>● 澡堂元帳聯網系統已上線</span>
          <span className="hidden md:inline opacity-50">|</span>
          <span className="hidden md:inline font-serif">雲端資料庫已連線</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden md:inline opacity-70 font-serif">印章認可：松之湯運營守護</span>
          <span>SENTO SERVER v4.2</span>
        </div>
      </div>

      {/* Main Brand Hero Row */}
      <div className="max-w-7xl mx-auto px-6 py-6 md:py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        
        {/* Left column logo */}
        <div className="md:col-span-4 flex items-center gap-4">
          {/* Sento Badge with traditional character */}
          <div className="w-14 h-14 bg-[#8B3E2F] text-white font-serif flex items-center justify-center text-3xl font-black border-2 border-[#1A2F4B] shadow-inner shrink-0">
            湯
          </div>
          <div>
            <div className="text-2xl font-serif font-black tracking-widest text-[#1A2F4B] flex items-baseline gap-2">
              <span>{profile.bathhouseName || "松之湯"}</span>
              <span className="text-xs font-sans font-bold bg-[#8B3E2F] text-[#F4F1EA] px-2 py-0.5 rounded-sm">
                {profile.role || "職人"}
              </span>
            </div>
            <p className="text-xs font-serif text-gray-500 mt-1 uppercase tracking-wider">
              職人負責：<strong className="text-[#2D2926]">{profile.freelancerName || "昭和小太郎"}</strong>
            </p>
          </div>
        </div>

        {/* Middle column: Noren Design Accent */}
        <div className="hidden md:flex md:col-span-4 justify-center items-center">
          <div className="flex items-center border border-[#1A2F4B]/20 rounded-xs overflow-hidden bg-[#F4F1EA]/60">
            <span className="px-4 py-1 text-xs font-serif text-[#1A2F4B] border-r border-[#1A2F4B]/20">男湯</span>
            <span className="px-5 py-1 text-sm font-serif font-black text-[#8B3E2F] bg-white">熱</span>
            <span className="px-4 py-1 text-xs font-serif text-[#8B3E2F]">女湯</span>
          </div>
        </div>

        {/* Right column: Editorial clock widget */}
        <div className="md:col-span-4 flex flex-col items-end text-right border-t md:border-t-0 md:border-l border-[#1A2F4B]/10 pt-4 md:pt-0 pl-0 md:pl-6">
          <div className="text-xs font-serif italic text-gray-500 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#8B3E2F]" />
            <span>{dateDetails.gregorian}</span>
          </div>
          <div className="text-3xl font-serif font-black tracking-widest text-[#1A2F4B] mt-1">
            {formatTime(time)}
          </div>
          <div className="text-[10px] uppercase font-mono tracking-wider text-gray-400 mt-0.5">
            {dateDetails.showa} / JAPAN LOCAL TIME
          </div>
        </div>

      </div>

      {/* Navigation tabs */}
      <div className="border-t border-[#1A2F4B]/20 bg-[#F4F1EA]">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex flex-wrap gap-1 font-serif text-sm py-1.5" id="navigation-tabs">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-3 transition-colors duration-150 uppercase tracking-widest text-xs font-bold border cursor-pointer ${
                    isActive
                      ? "bg-[#1A2F4B] text-white border-[#1A2F4B]"
                      : "bg-white/50 text-[#1A2F4B] border-transparent hover:bg-white hover:text-[#8B3E2F] hover:border-[#1A2F4B]/10"
                  }`}
                >
                  <span className="block font-serif font-black tracking-wide">{tab.label}</span>
                  <span className="block text-[8px] font-mono tracking-tighter opacity-60 mt-0.5">
                    {tab.desc}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
