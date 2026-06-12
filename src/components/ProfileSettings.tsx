import React, { useState } from "react";
import { 
  User, 
  Settings, 
  Flame, 
  Clock, 
  BookOpen, 
  Save, 
  CheckCircle,
  HelpCircle,
  ShieldCheck,
  House
} from "lucide-react";
import { FreelancerProfile } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface ProfileSettingsProps {
  profile: FreelancerProfile;
  onUpdateProfile: (p: FreelancerProfile) => Promise<void>;
}

export default function ProfileSettings({ profile, onUpdateProfile }: ProfileSettingsProps) {
  
  // Local state initialized with profile
  const [name, setName] = useState(profile.freelancerName || "");
  const [bathhouse, setBathhouse] = useState(profile.bathhouseName || "");
  const [role, setRole] = useState(profile.role || "");
  const [shiftTime, setShiftTime] = useState(profile.shiftTime || "");
  const [bio, setBio] = useState(profile.bio || "");

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorText, setErrorText] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !bathhouse.trim() || !role.trim()) {
      setErrorText("請填寫大名、澡堂名稱及職任崗位三個核心欄位！");
      return;
    }

    setIsSaving(true);
    setErrorText("");
    setSaveSuccess(false);

    try {
      await onUpdateProfile({
        freelancerName: name.trim(),
        bathhouseName: bathhouse.trim(),
        role: role.trim(),
        shiftTime: shiftTime.trim(),
        bio: bio.trim(),
      });
      setSaveSuccess(true);
      
      // Stamp effect fade-out timer
      setTimeout(() => {
        setSaveSuccess(false);
      }, 5000);
    } catch (err) {
      console.error(err);
      setErrorText("儲存發生錯誤，請檢查您的 Firestore 連線政策。");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="profile-tab">
      
      {/* Left Column: Traditional Wooden Signboard Plaque / Preview card */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Adorable visual preview */}
        <div className="bg-white p-6 rounded-none text-center relative overflow-hidden border border-showa-navy">
          {/* Wooden texture details */}
          <div className="absolute top-2 left-2 text-[9px] text-[#1A2F4B]/40 font-serif font-bold uppercase tracking-widest select-none">松之湯澡堂執照</div>
          <div className="absolute bottom-2 right-2 text-[9px] text-[#1A2F4B]/40 font-serif font-bold uppercase tracking-widest select-none">昭和認可證</div>

          {/* Adorable Japanese Showa avatar block */}
          <div className="relative mx-auto w-24 h-24 rounded-none border border-showa-navy bg-[#1A2F4B] text-showa-cream flex items-center justify-center my-6">
            <Flame className="w-10 h-10 text-amber-400 animate-pulse" />
            <div className="absolute -bottom-1 -right-1 bg-[#8B3E2F] text-white text-[9px] px-1.5 py-0.5 rounded-none font-serif font-black border border-white uppercase tracking-wider">
              湯元
            </div>
          </div>

          {/* Worker card details */}
          <div className="space-y-2 mt-4 pb-4 border-b border-showa-navy/10">
            <span className="px-2.5 py-0.5 text-[10px] text-[#8B3E2F] bg-[#8B3E2F]/5 border border-[#8B3E2F]/20 font-serif font-bold uppercase tracking-wider">
              {role || "頂級更衣室治理職人"}
            </span>
            <h2 className="text-xl font-serif font-black text-[#1A2F4B] leading-tight mt-1">
              {name || "未登名職人"}
            </h2>
            <p className="text-xs text-gray-500 font-serif">
              常駐所在：<strong>{bathhouse || "松之湯"}</strong>
            </p>
          </div>

          <div className="mt-5 text-left space-y-4">
            {/* Shift times */}
            <div className="flex items-start gap-2.5 text-xs">
              <Clock className="w-4 h-4 text-[#1A2F4B]/60 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#1A2F4B] block font-serif text-[10px] uppercase tracking-wider">工作輪值排班</span>
                <span className="text-gray-600 font-mono text-[11px]">{shiftTime || "每日排班"}</span>
              </div>
            </div>

            {/* Bios */}
            <div className="flex items-start gap-2.5 text-xs">
              <BookOpen className="w-4 h-4 text-[#1A2F4B]/60 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#1A2F4B] block font-serif text-[10px] uppercase tracking-wider">職人與澡堂故事</span>
                <p className="text-gray-600 font-serif leading-relaxed line-clamp-4 mt-1 text-[11px]">
                  {bio || "尚未登陸關於這位澡堂職人的溫情故事與傳奇守護。"}
                </p>
              </div>
            </div>
          </div>

          {/* Fading Hanko Red Stamp Overlay when clicked save */}
          <AnimatePresence>
            {saveSuccess && (
              <motion.div
                initial={{ scale: 2.2, rotate: -25, opacity: 0 }}
                animate={{ scale: 1, rotate: -12, opacity: 1 }}
                exit={{ scale: 1.2, opacity: 0 }}
                transition={{ type: "spring", stiffness: 120 }}
                className="absolute right-4 top-14 w-20 h-20 rounded-none border-2 border-dashed border-[#8B3E2F] flex flex-col items-center justify-center bg-white/20 text-[#8B3E2F] select-none stamp pointer-events-none shadow"
              >
                <div className="text-[10px] font-serif font-black tracking-widest leading-none text-[#8B3E2F]">松湯</div>
                <div className="text-[11px] font-serif font-black tracking-widest leading-none mt-1 text-[#8B3E2F]">核定登記</div>
                <div className="text-[8px] font-mono mt-0.5 opacity-95 text-[#8B3E2F]">SUCCESS</div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Technical Guidelines footer */}
        <div className="bg-white p-5 rounded-none border border-showa-navy space-y-3.5">
          <h4 className="font-serif font-black text-xs text-[#1A2F4B] flex items-center gap-1.5 pb-2 border-b border-showa-navy/10 uppercase tracking-widest">
            <ShieldCheck className="w-4 h-4 text-showa-navy" />
            <span>自動資料同步技術</span>
          </h4>
          <p className="text-[11px] text-gray-500 font-serif leading-relaxed">
            此頁面所有的修改，會即時且安全的寫入雲端 Firestore 資料夾。每次修改皆會自動觸發系統日誌並呈呈現儀表板首頁！
          </p>
        </div>

      </div>


      {/* Right Column: Profile editing form */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-none p-6 border border-showa-navy relative overflow-hidden">

          <h3 className="text-sm font-serif font-black text-[#1A2F4B] uppercase tracking-widest mb-5 border-b-2 border-showa-navy pb-3 flex items-center gap-2">
            <Settings className="text-[#8B3E2F] w-4.5 h-4.5" />
            <span>修訂個人與澡堂大帳資料</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Show Form Errors */}
            {errorText && (
              <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 text-xs rounded-none font-serif font-bold">
                {errorText}
              </div>
            )}

            {/* Show Success Notification */}
            {saveSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs rounded-none flex items-center gap-2 font-serif font-bold">
                <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>儲存成功！並已蓋上《松之湯印章》於證書中！</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Freelancer Name */}
              <div>
                <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-widest mb-1.5">
                  1. 職人大名 / 工作者姓名 <span className="text-[#8B3E2F]">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <User className="w-4 h-4 text-showa-navy" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="例如：昭和小太郎、泉谷茂"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-showa-cream/20 text-xs text-[#2D2926] bg-white font-serif"
                  />
                </div>
              </div>

              {/* Bathhouse Name */}
              <div>
                <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-widest mb-1.5">
                  2. 服務澡堂品牌名稱 <span className="text-[#8B3E2F]">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <House className="w-4 h-4 text-showa-navy" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="例如：松之湯溫泉、大黑湯、梅之湯"
                    value={bathhouse}
                    onChange={(e) => setBathhouse(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-showa-cream/20 text-xs text-[#2D2926] bg-white font-serif"
                  />
                </div>
              </div>

              {/* Freelancer Role */}
              <div className="md:col-span-2">
                <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-widest mb-1.5">
                  3. 擔任職務崗位 / 工作頭銜 <span className="text-[#8B3E2F]">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Flame className="w-4 h-4 text-showa-navy" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="例如：頂級澡堂鍋爐長、熱水調度理事、澡堂運營自由工作者"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-showa-cream/20 text-xs text-[#2D2926] bg-white font-serif"
                  />
                </div>
              </div>

              {/* Shift Hours details */}
              <div className="md:col-span-2">
                <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-widest mb-1.5">
                  4. 工作輪值與營業時段排班
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Clock className="w-4 h-4 text-showa-navy" />
                  </span>
                  <input
                    type="text"
                    placeholder="例如：星期二至星期日 14:00 - 22:00 (週一休業大掃除)"
                    value={shiftTime}
                    onChange={(e) => setShiftTime(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-showa-cream/20 text-xs text-[#2D2926] bg-white font-mono"
                  />
                </div>
              </div>

              {/* Biography story */}
              <div className="md:col-span-2">
                <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-widest mb-1.5">
                  5. 職人自敘簡介與澡堂故事
                </label>
                <textarea
                  rows={4}
                  placeholder="請書寫您多年來燒柴煮水、打掃與守護浴場、接待常客鄰里的職人故事或每日備忘精神..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3 py-2 border-2 border-showa-navy rounded-none focus:outline-none focus:bg-showa-cream/10 text-xs text-[#2D2926] bg-white font-serif leading-relaxed"
                />
              </div>

            </div>

            {/* Save Buttons */}
            <div className="pt-4 border-t border-showa-navy/10 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                id="btn-save-profile"
                className="bg-[#1A2F4B] hover:bg-[#8B3E2F] text-white font-serif font-black px-6 py-3 rounded-none border border-[#1A2F4B] hover:border-[#8B3E2F] transition-colors flex items-center gap-2 cursor-pointer text-xs tracking-widest uppercase"
              >
                <Save className="w-4 h-4 text-showa-cream" />
                <span>{isSaving ? "驗證並用印中..." : "保存變更 • 刻存蓋印簽收"}</span>
              </button>
            </div>

          </form>
        </div>
      </div>

    </div>
  );
}
