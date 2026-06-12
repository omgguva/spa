import React, { useState } from "react";
import { 
  Users, 
  Droplet, 
  UserCheck, 
  Baby, 
  Sparkles, 
  PlusCircle, 
  CheckCircle,
  FileText,
  Trash2,
  Edit,
  TrendingUp,
  Settings,
  HelpCircle,
  Clock
} from "lucide-react";
import { Project, ActivityLog } from "../types";
import { motion } from "motion/react";

interface DashboardProps {
  projects: Project[];
  activities: ActivityLog[];
  onAddProject: (project: Omit<Project, "id">) => Promise<void>;
}

export default function Dashboard({ projects, activities, onAddProject }: DashboardProps) {
  // Quick Register State
  const [quickGender, setQuickGender] = useState<"male" | "female">("male");
  const [quickToiletries, setQuickToiletries] = useState(false);
  const [customName, setCustomName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Compute metrics
  const totalClients = projects.length;
  const maleClients = projects.filter((p) => p.gender === "male").length;
  const femaleClients = projects.filter((p) => p.gender === "female").length;
  const toiletriesPurchased = projects.filter((p) => p.hasToiletries).length;

  const quickRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMsg("");

    try {
      const maleNo = maleClients + 1;
      const femaleNo = femaleClients + 1;
      const guestPlaceholder = quickGender === "male" ? `男賓客 #${String(maleNo).padStart(2, "0")}` : `女賓客 #${String(femaleNo).padStart(2, "0")}`;
      const finalName = customName.trim() || guestPlaceholder;
      
      const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
      
      await onAddProject({
        clientName: finalName,
        gender: quickGender,
        hasToiletries: quickToiletries,
        date: today,
      });

      setSuccessMsg(`登記成功！已錄入「${finalName}」`);
      setCustomName("");
      setQuickToiletries(false);
      
      // Auto fade message
      setTimeout(() => {
        setSuccessMsg("");
      }, 4000);
    } catch (err) {
      console.error(err);
      alert("快速登記失敗，編程錯誤或無權限");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper for activity categories UI
  const getActivityStyle = (type: string) => {
    switch (type) {
      case "project_create":
        return { bg: "bg-emerald-50 text-emerald-800 border-emerald-200", label: "來訪登記", icon: UserCheck };
      case "project_update":
      case "task_update":
        return { bg: "bg-blue-50 text-blue-800 border-blue-200", label: "資訊異動", icon: Edit };
      case "project_delete":
      case "task_delete":
        return { bg: "bg-rose-50 text-rose-800 border-rose-200", label: "記錄刪除", icon: Trash2 };
      case "task_create":
        return { bg: "bg-amber-50 text-amber-800 border-amber-200", label: "新增結帳", icon: FileText };
      case "profile_update":
        return { bg: "bg-purple-50 text-purple-800 border-purple-200", label: "職人設定", icon: Settings };
      default:
        return { bg: "bg-gray-50 text-gray-800 border-gray-200", label: "系統作業", icon: HelpCircle };
    }
  };

  return (
    <div className="space-y-8" id="dashboard-tab">
      
      {/* 關鍵資訊卡片 (Key Metrics Displays - Editorial Aesthetic) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1:男女客比例統計 */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="relative overflow-hidden bg-white border border-showa-navy rounded-none"
          id="metric-gender-card"
        >
          <div className="absolute top-2 right-3 flex text-[9px] font-sans tracking-widest text-[#1A2F4B]/40 font-bold select-none uppercase">GENDER DISTRIBUTION</div>
          <div className="p-6 flex flex-col justify-between h-full relative z-10">
            <div>
              <div className="flex items-center gap-2 text-showa-navy font-serif font-black text-sm mb-4 tracking-widest uppercase pb-1.5 border-b border-showa-navy/15">
                <Users className="w-4 h-4 text-showa-navy shrink-0" />
                <span>男女湯客分佈</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 divide-x divide-showa-navy/15">
                {/* Male Card Portion */}
                <div className="flex flex-col items-center">
                  <span className="text-[10px] uppercase font-bold text-showa-navy/60 mb-1 tracking-wider">
                    男湯 殿 (MALE)
                  </span>
                  <div className="text-4xl font-serif font-black text-[#1A2F4B]">
                    {maleClients} <span className="text-xs font-sans font-normal opacity-55">位</span>
                  </div>
                </div>

                {/* Female Card Portion */}
                <div className="flex flex-col items-center pl-2">
                  <span className="text-[10px] uppercase font-bold text-showa-crimson/80 mb-1 tracking-wider">
                    女湯 姬 (FEMALE)
                  </span>
                  <div className="text-4xl font-serif font-black text-[#8B3E2F]">
                    {femaleClients} <span className="text-xs font-sans font-normal opacity-55">位</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick visual meter bar */}
            <div className="mt-6 pt-4 border-t border-showa-navy/10">
              <div className="flex justify-between text-[11px] text-[#2D2926]/70 font-serif mb-1.5">
                <span>男客 比率 {totalClients > 0 ? Math.round((maleClients / totalClients) * 100) : 0}%</span>
                <span>女客 比率 {totalClients > 0 ? Math.round((femaleClients / totalClients) * 100) : 0}%</span>
              </div>
              <div className="w-full h-1.5 bg-showa-cream border border-showa-navy/10 overflow-hidden flex">
                <div 
                  className="h-full bg-showa-navy transition-all duration-500" 
                  style={{ width: `${totalClients > 0 ? (maleClients / totalClients) * 100 : 50}%` }}
                />
                <div 
                  className="h-full bg-showa-crimson transition-all duration-500" 
                  style={{ width: `${totalClients > 0 ? (femaleClients / totalClients) * 100 : 50}%` }}
                />
              </div>
            </div>
          </div>
          {/* Beautiful traditional kanji background watermark */}
          <div className="absolute -right-4 -bottom-4 opacity-[0.03] text-8xl font-serif font-black select-none pointer-events-none text-showa-navy">
            湯
          </div>
        </motion.div>

        {/* Card 2: 總來訪人數 */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="relative overflow-hidden bg-white border border-showa-navy rounded-none"
          id="metric-total-card"
        >
          <div className="absolute top-2 right-3 text-[9px] font-sans tracking-widest text-[#1A2F4B]/40 font-bold select-none uppercase">TOTAL OVERVIEW</div>
          <div className="p-6 flex flex-col justify-between h-full relative z-10">
            <div>
              <div className="flex items-center gap-2 text-showa-navy font-serif font-black text-sm mb-4 tracking-widest uppercase pb-1.5 border-b border-showa-navy/15">
                <Sparkles className="w-4 h-4 text-showa-navy shrink-0" />
                <span>今日累計來客</span>
              </div>
              
              <div className="py-2">
                <div className="text-5xl font-serif font-black text-showa-navy tracking-tight flex items-baseline gap-1.5" id="total-client-count">
                  {totalClients} 
                  <span className="text-xs font-sans font-normal text-gray-500 uppercase tracking-widest">GUESTS AT SENTO</span>
                </div>
                <p className="text-xs text-[#2D2926]/70 font-serif mt-3 leading-relaxed">
                  隨時透過 Cloud Firestore 自動重整，記錄來者資料並安全計算總額。
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-showa-navy/10 flex items-center gap-2 text-xs text-[#8B3E2F] font-serif uppercase tracking-wider font-semibold">
              <TrendingUp className="w-4 h-4 shrink-0 text-[#8B3E2F]" />
              <span>檜木熱泉供應中 · 開業暢旺</span>
            </div>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-[0.03] text-8xl font-serif font-black select-none pointer-events-none text-showa-wood-dark">
            男
          </div>
        </motion.div>

        {/* Card 3: 盥洗用品 */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="relative overflow-hidden bg-white border border-showa-navy rounded-none"
          id="metric-toiletries-card"
        >
          <div className="absolute top-2 right-3 text-[9px] font-sans tracking-widest text-[#1A2F4B]/40 font-bold select-none uppercase">METER & INVENTORY</div>
          <div className="p-6 flex flex-col justify-between h-full relative z-10">
            <div>
              <div className="flex items-center gap-2 text-[#8B3E2F] font-serif font-black text-sm mb-4 tracking-widest uppercase pb-1.5 border-b border-showa-navy/15">
                <Droplet className="w-4 h-4 text-[#8B3E2F] shrink-0" />
                <span>香皂與毛巾售出</span>
              </div>

              <div className="py-2">
                <div className="text-5xl font-serif font-black text-[#8B3E2F] tracking-tight flex items-baseline gap-1.5">
                  {toiletriesPurchased}
                  <span className="text-xs font-sans font-bold text-gray-500 uppercase tracking-widest">COMBOS SOLD</span>
                </div>
                <p className="text-xs text-[#2D2926]/70 font-serif mt-3 leading-relaxed">
                  凡來訪購買毛巾、天然香皂與更衣櫃備品之合算套裝比例。
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-showa-navy/10 flex justify-between items-center text-xs">
              <span className="font-serif text-gray-500 font-bold uppercase tracking-wider">用品銷售比率</span>
              <span className="font-mono font-bold bg-[#F4F1EA] px-2.5 py-1 border border-showa-navy text-showa-navy">
                {totalClients > 0 ? Math.round((toiletriesPurchased / totalClients) * 100) : 0}%
              </span>
            </div>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-[0.03] text-8xl font-serif font-black select-none pointer-events-none text-showa-crimson">
            姬
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Quick actions (2 sub-columns on desktop - Editorial style) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-none p-6 border border-showa-navy relative overflow-hidden">
            
            <h3 className="text-[#1A2F4B] text-sm tracking-widest font-serif font-black uppercase mb-4 pb-2 border-b-2 border-showa-navy flex items-center gap-2">
              <PlusCircle className="text-[#8B3E2F] w-4.5 h-4.5" />
              <span>大門快速登記入場</span>
            </h3>

            <form onSubmit={quickRegister} className="space-y-5">
              
              {/* Gender selection */}
              <div>
                <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-wider mb-2">
                  （一）男女浴湯選定 (GENDER SELECT)
                </label>
                <div className="grid grid-cols-2 gap-3" id="quick-add-gender">
                  <button
                    type="button"
                    onClick={() => setQuickGender("male")}
                    className={`py-2.5 px-3 rounded-none border font-serif font-black text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      quickGender === "male"
                        ? "bg-[#1A2F4B] text-white border-[#1A2F4B] font-bold"
                        : "bg-white text-[#1A2F4B] border-[#1A2F4B]/30 hover:bg-[#F4F1EA]"
                    }`}
                  >
                    <span className="w-5 h-5 rounded-none bg-sky-200 text-[#1B2F4A] flex items-center justify-center text-[10px] font-sans">殿</span>
                    <span>男湯 (殿方)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setQuickGender("female")}
                    className={`py-2.5 px-3 rounded-none border font-serif font-black text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      quickGender === "female"
                        ? "bg-[#8B3E2F] text-white border-[#8B3E2F] font-bold"
                        : "bg-white text-[#8B3E2F] border-[#8B3E2F]/30 hover:bg-[#F4F1EA]"
                    }`}
                  >
                    <span className="w-5 h-5 rounded-none bg-rose-200 text-[#8B3E2F] flex items-center justify-center text-[10px] font-sans">姬</span>
                    <span>女湯 (姬方)</span>
                  </button>
                </div>
              </div>

              {/* Toiletries Toggle button */}
              <div>
                <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-wider mb-2">
                  （二）加購香皂及毛巾備品 (ADD EXTRAS)
                </label>
                <button
                  type="button"
                  id="toggle-quick-toiletries"
                  onClick={() => setQuickToiletries(!quickToiletries)}
                  className={`w-full py-2.5 px-3 rounded-none border border-dashed transition-all flex items-center justify-between text-left cursor-pointer ${
                    quickToiletries
                      ? "bg-emerald-50 text-emerald-950 border-emerald-600 font-semibold"
                      : "bg-white text-gray-500 border-[#1A2F4B]/20 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-5 h-5 rounded-none flex items-center justify-center text-xs font-sans ${quickToiletries ? "bg-emerald-600 text-white" : "bg-gray-200 text-gray-600"}`}>
                      ✓
                    </div>
                    <div>
                      <div className="font-serif text-xs text-gray-900 font-bold">加領一日備品組合</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-serif uppercase tracking-wider bg-showa-cream px-1.5 py-0.5 border border-[#1A2F4B]/10">
                    {quickToiletries ? "加購一組" : "無加購"}
                  </span>
                </button>
              </div>

              {/* Custom Name (Optional) */}
              <div>
                <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-wider mb-1">
                  （三）賓客名稱或更衣櫃編號 (IDENTIFIER)
                </label>
                <input
                  type="text"
                  placeholder="例：佐藤先生、常客阿泉、或留空編號"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full px-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-[#FAF7F0]/40 text-xs text-[#2D2926] bg-white font-serif"
                />
                <p className="text-[10px] text-gray-500 mt-1 font-serif">
                  * 若留空，系統將自動以此前統計之順序編號（如「男賓客 #XX」）存查。
                </p>
              </div>

              {/* Success notify bar inside the widget */}
              {successMsg && (
                <div className="p-2 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-none text-xs flex items-center gap-1.5 font-serif font-bold">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#1A2F4B] hover:bg-[#8B3E2F] text-white font-serif font-black text-xs uppercase tracking-widest rounded-none shadow-none transition-colors flex items-center justify-center gap-2 cursor-pointer border border-[#1A2F4B]"
              >
                <span>{isSubmitting ? "正在登記資料..." : "確認大門登記 • 簽收准予入場"}</span>
              </button>
            </form>
          </div>

          {/* Showa Vintage Notice plaque */}
          <div className="bg-[#FAF7F0] rounded-none p-5 border border-showa-navy">
            <h4 className="font-serif font-black text-[#1A2F4B] border-b border-showa-navy/20 pb-1.5 text-xs uppercase tracking-widest flex items-center gap-1">
              <Baby className="w-4 h-4 text-[#8B3E2F]" />
              <span>松之湯 · 澡堂職人守則</span>
            </h4>
            <div className="text-[11px] text-gray-700 space-y-2 mt-3 leading-relaxed font-serif">
              <p>一、高溫檜木浴缸水溫維持 42.5 度，入池建議勿超 15 分鐘。</p>
              <p>二、進入大浴場前，請務必先在淋浴小板凳區進行全身沖洗。</p>
              <p>三、更衣室與休息大廳內，嚴禁使用任何照像與錄影通訊設備。</p>
              <p>四、非月結常客，在領取鑰匙時請結清香皂或毛巾之一次性備品款項。</p>
            </div>
          </div>
        </div>


        {/* Recent Activities Section (3 sub-columns on desktop) */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-none p-6 border border-showa-navy h-full flex flex-col">
            <div className="flex items-center justify-between border-b-2 border-showa-navy pb-3 mb-4">
              <h3 className="text-sm font-serif font-black text-showa-navy uppercase tracking-widest flex items-center gap-2">
                <FileText className="text-showa-navy w-4.5 h-4.5" />
                <span>松之湯流水日誌（ACTIVITIES）</span>
              </h3>
              <span className="text-[9px] font-mono font-bold bg-[#F4F1EA] text-[#1A2F4B] px-2.5 py-1 border border-showa-navy tracking-wider uppercase">
                AUTOMATIC LOGS
              </span>
            </div>

            {/* Timeline Stream */}
            <div className="flex-1 overflow-y-auto max-h-[460px] pr-2 space-y-3" id="activities-timeline">
              {activities.length === 0 ? (
                <div className="text-center py-20 text-gray-400 font-serif space-y-2">
                  <div className="text-4xl">🎴</div>
                  <p className="text-xs">目前無流水帳。請使用登記或記帳卡片添加數據！</p>
                </div>
              ) : (
                activities.map((act) => {
                  const style = getActivityStyle(act.type);
                  const IconComponent = style.icon;
                  
                  // Format time properly
                  let timeStr = "剛剛";
                  if (act.createdAt) {
                     const d = act.createdAt.toDate ? act.createdAt.toDate() : new Date(act.createdAt);
                     timeStr = d.toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" });
                  }

                  return (
                    <motion.div
                      key={act.id}
                      initial={{ opacity: 0, x: 15 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-3 rounded-none border border-showa-navy/20 flex items-start gap-3 bg-white hover:bg-showa-cream/30 transition-colors"
                    >
                      {/* Log Badge */}
                      <div className="p-1 rounded-none bg-showa-cream border border-showa-navy/20 flex-shrink-0">
                        <IconComponent className="w-3.5 h-3.5 text-[#1A2F4B]" />
                      </div>

                      {/* Log details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[10px] font-serif font-black uppercase tracking-wider text-[#8B3E2F]">
                            {style.label}
                          </span>
                          <span className="text-[9px] font-mono text-gray-400 whitespace-nowrap flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {timeStr}
                          </span>
                        </div>
                        <p className="text-xs font-serif text-[#2D2926] break-words leading-relaxed">
                          {act.text}
                        </p>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Ledger Footnote stamp */}
            <div className="mt-4 pt-4 border-t border-showa-navy/15 flex justify-between items-center">
              <span className="text-[10px] text-gray-400 font-serif">
                * 實時對接松之湯 Firestore 流。
              </span>
              <div className="stamp px-3 py-1 font-serif text-[10px] uppercase text-[#8B3E2F] font-black tracking-widest leading-none shrink-0 border border-dashed border-[#8B3E2F]">
                松湯審定之印
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );


}
