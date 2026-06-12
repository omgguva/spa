import React, { useState } from "react";
import { 
  Users, 
  Calendar, 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  X, 
  Check, 
  Clock, 
  Droplet 
} from "lucide-react";
import { Project } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface ProjectManagerProps {
  projects: Project[];
  onAddProject: (p: Omit<Project, "id">) => Promise<void>;
  onUpdateProject: (id: string, p: Partial<Project>) => Promise<void>;
  onDeleteProject: (id: string, name: string) => Promise<void>;
}

export default function ProjectManager({ 
  projects, 
  onAddProject, 
  onUpdateProject, 
  onDeleteProject 
}: ProjectManagerProps) {
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState<"all" | "male" | "female">("all");
  const [toiletriesFilter, setToiletriesFilter] = useState<"all" | "yes" | "no">("all");

  // Modal/Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form inputs
  const [formName, setFormName] = useState("");
  const [formGender, setFormGender] = useState<"male" | "female">("male");
  const [formToiletries, setFormToiletries] = useState(false);
  const [formDate, setFormDate] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorText, setErrorText] = useState("");

  // Delete confirm state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteName, setConfirmDeleteName] = useState("");

  // Reset Form
  const resetForm = () => {
    setFormName("");
    setFormGender("male");
    setFormToiletries(false);
    setFormDate(new Date().toISOString().split("T")[0]);
    setErrorText("");
  };

  // Open Add Modal
  const openAddModal = () => {
    setModalMode("create");
    setEditingId(null);
    resetForm();
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (proj: Project) => {
    setModalMode("edit");
    setEditingId(proj.id);
    setFormName(proj.clientName);
    setFormGender(proj.gender);
    setFormToiletries(proj.hasToiletries);
    setFormDate(proj.date);
    setErrorText("");
    setIsModalOpen(true);
  };

  // Handle Save
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setErrorText("請填寫客戶名稱 / 客戶大名");
      return;
    }
    if (!formDate) {
      setErrorText("請選擇記錄日期");
      return;
    }

    setIsSaving(true);
    setErrorText("");

    try {
      if (modalMode === "create") {
        await onAddProject({
          clientName: formName.trim(),
          gender: formGender,
          hasToiletries: formToiletries,
          date: formDate,
        });
      } else if (modalMode === "edit" && editingId) {
        await onUpdateProject(editingId, {
          clientName: formName.trim(),
          gender: formGender,
          hasToiletries: formToiletries,
          date: formDate,
        });
      }
      setIsModalOpen(false);
      resetForm();
    } catch (err) {
      console.error(err);
      setErrorText("儲存失敗，請檢查網路連線或 Firebase 權限。");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Delete
  const triggerDelete = (id: string, name: string) => {
    setConfirmDeleteId(id);
    setConfirmDeleteName(name);
  };

  const confirmDelete = async () => {
    if (!confirmDeleteId) return;
    try {
      await onDeleteProject(confirmDeleteId, confirmDeleteName);
      setConfirmDeleteId(null);
      setConfirmDeleteName("");
    } catch (err) {
      console.error(err);
      alert("刪除失敗");
    }
  };

  // Filter project database
  const filteredProjects = projects.filter((proj) => {
    const matchesSearch = proj.clientName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGender = genderFilter === "all" || proj.gender === genderFilter;
    const matchesToiletries = 
      toiletriesFilter === "all" || 
      (toiletriesFilter === "yes" && proj.hasToiletries) || 
      (toiletriesFilter === "no" && !proj.hasToiletries);
    
    return matchesSearch && matchesGender && matchesToiletries;
  });

  return (
    <div className="space-y-6" id="projects-tab">
      
      {/* Search and control banner */}
      <div className="bg-white rounded-none p-5 border border-showa-navy flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search controls */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
          
          {/* Query input */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search className="w-4 h-4 text-showa-navy" />
            </span>
            <input
              type="text"
              placeholder="搜尋賓客名稱..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-showa-cream/30 text-xs bg-white font-serif"
            />
          </div>

          {/* Gender select filters */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Filter className="w-4 h-4 text-showa-navy" />
            </span>
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value as any)}
              className="w-full pl-9 pr-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-showa-cream/30 text-xs bg-white font-serif appearance-none cursor-pointer"
            >
              <option value="all">所有性別 (男湯/女湯)</option>
              <option value="male">男湯 (殿方)</option>
              <option value="female">女湯 (姬方)</option>
            </select>
          </div>

          {/* Toiletry filter */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Droplet className="w-4 h-4 text-showa-navy" />
            </span>
            <select
              value={toiletriesFilter}
              onChange={(e) => setToiletriesFilter(e.target.value as any)}
              className="w-full pl-9 pr-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-showa-cream/30 text-xs bg-white font-serif appearance-none cursor-pointer"
            >
              <option value="all">所有盥洗選項</option>
              <option value="yes">有購買盥洗組</option>
              <option value="no">無購買盥洗組</option>
            </select>
          </div>

        </div>

        {/* Add Project trigger */}
        <button
          onClick={openAddModal}
          id="btn-add-project"
          className="bg-[#1A2F4B] hover:bg-[#8B3E2F] text-white font-serif font-black px-5 py-2.5 rounded-none border border-[#1A2F4B] hover:border-[#8B3E2F] transition-colors flex items-center justify-center gap-2 cursor-pointer text-xs tracking-widest uppercase font-serif"
        >
          <Plus className="w-4 h-4" />
          <span>登記新賓客專案 (NEW ENTRY)</span>
        </button>

      </div>


      {/* Main projects grid layout */}
      <div className="bg-white rounded-none border border-showa-navy overflow-hidden">
        
        <div className="bg-[#1A2F4B] py-3.5 px-6 flex justify-between items-center text-white border-b-2 border-showa-navy">
          <div className="flex items-center gap-2">
            <Users className="w-4.5 h-4.5 text-showa-cream" />
            <h3 className="font-serif font-black tracking-widest uppercase text-sm">
              松之湯 • 電子來訪簿元帳 (GUESTS RECORD LEDGER)
            </h3>
          </div>
          <span className="text-[9px] font-mono font-bold bg-white/10 text-showa-cream py-1 px-2.5 rounded-none border border-white/20" id="filtered-project-count">
            篩選顯示：{filteredProjects.length} 筆 / 總共 {projects.length} 筆記錄
          </span>
        </div>

        {/* List of projects */}
        <div className="overflow-x-auto">
          {filteredProjects.length === 0 ? (
            <div className="text-center py-24 text-gray-400 font-serif space-y-3">
              <div className="text-5xl">🛁</div>
              <p className="text-sm font-bold">沒有找到符合條件的賓客記錄</p>
              <p className="text-xs">試著更變搜尋篩選條件或新增一筆登記資料！</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse" id="projects-table">
              <thead>
                <tr className="bg-[#F4F1EA] border-b border-showa-navy text-showa-navy font-serif font-black text-xs uppercase tracking-widest select-none">
                  <th className="py-3 px-6">賓客大名 / 客戶名稱</th>
                  <th className="py-3 px-6">男女湯性別</th>
                  <th className="py-3 px-6">加購盥洗組</th>
                  <th className="py-3 px-6">來訪日期</th>
                  <th className="py-3 px-6 text-right">管理操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-showa-navy/10 text-xs">
                {filteredProjects.map((proj) => {
                  return (
                    <tr 
                      key={proj.id} 
                      className="hover:bg-showa-cream/30 transition-colors"
                    >
                      {/* Name */}
                      <td className="py-4.5 px-6 font-serif font-bold text-[#1A2F4B]">
                        {proj.clientName}
                      </td>

                      {/* Gender Badge */}
                      <td className="py-4.5 px-6">
                        {proj.gender === "male" ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none bg-sky-50 text-[#1B2F4A] border border-[#1A2F4B]/20 font-serif text-[10px] font-bold">
                            <span className="w-2 h-2 rounded-none bg-sky-500 shrink-0" />
                            男湯 (殿方)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none bg-rose-50 text-[#8B3E2F] border border-[#8B3E2F]/20 font-serif text-[10px] font-bold">
                            <span className="w-2 h-2 rounded-none bg-rose-400 shrink-0" />
                            女湯 (姬方)
                          </span>
                        )}
                      </td>

                      {/* Toiletries */}
                      <td className="py-4.5 px-6">
                        {proj.hasToiletries ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none bg-emerald-50 text-emerald-900 border border-emerald-600/30 text-[10px] font-serif font-bold">
                            <Check className="w-3 h-3 text-emerald-700" />
                            有領盥洗包
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none bg-gray-50 text-gray-400 border border-gray-200 text-[10px] font-serif">
                            無加購
                          </span>
                        )}
                      </td>

                      {/* Visit Date */}
                      <td className="py-4.5 px-6 font-mono text-gray-500 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          <span>{proj.date}</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4.5 px-6 text-right">
                        <div className="flex items-center justify-end gap-2 text-[11px] font-serif">
                          
                          {/* Edit */}
                          <button
                            onClick={() => openEditModal(proj)}
                            title="編輯來訪"
                            className="p-1 px-2.5 rounded-none border border-[#1A2F4B] text-[#1A2F4B] hover:bg-[#1A2F4B] hover:text-white transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <Edit className="w-3 h-3" />
                            <span>修訂</span>
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => triggerDelete(proj.id, proj.clientName)}
                            title="刪除記錄"
                            className="p-1 px-2.5 rounded-none border border-[#8B3E2F] text-[#8B3E2F] hover:bg-[#8B3E2F] hover:text-white transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>登出</span>
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

      </div>


      {/* Modal Overlay Overlay (Add / Edit) */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-[#1A2F4B]/40 backdrop-blur-[2px]"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.97, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.97, opacity: 0, y: 10 }}
              className="relative w-full max-w-lg bg-white rounded-none shadow-2xl overflow-hidden border border-showa-navy z-10"
            >
              <div className="bg-[#1A2F4B] py-4 px-6 text-white flex justify-between items-center border-b border-showa-navy">
                <h4 className="font-serif font-black text-sm uppercase tracking-widest">
                  {modalMode === "create" ? "登記新賓客入浴記錄" : "詳細修訂來客資料案"}
                </h4>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-showa-cream hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form body */}
              <form onSubmit={handleSave} className="p-6 space-y-4">
                
                {/* Form Errors */}
                {errorText && (
                  <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 text-xs rounded-none font-serif font-bold">
                    {errorText}
                  </div>
                )}

                {/* Client Name */}
                <div>
                  <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-widest mb-1.5">
                    賓客大名 / 客戶名稱 <span className="text-[#8B3E2F]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="例如：佐藤一郎 先生、或姬客 #02"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-showa-cream/20 text-xs text-[#2D2926] bg-white font-serif font-bold"
                  />
                </div>

                {/* Gender Select */}
                <div>
                  <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-widest mb-2">
                    分配浴池 (男女湯性別)
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormGender("male")}
                      className={`py-2.5 px-3 rounded-none border font-serif font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        formGender === "male"
                          ? "bg-[#1A2F4B] text-white border-[#1A2F4B]"
                          : "bg-white text-[#1A2F4B] border-[#1A2F4B]/30 hover:bg-[#F4F1EA]"
                      }`}
                    >
                      <span>男湯 (殿方)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormGender("female")}
                      className={`py-2.5 px-3 rounded-none border font-serif font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        formGender === "female"
                          ? "bg-[#8B3E2F] text-white border-[#8B3E2F]"
                          : "bg-white text-[#8B3E2F] border-[#8B3E2F]/30 hover:bg-[#F4F1EA]"
                      }`}
                    >
                      <span>女湯 (姬方)</span>
                    </button>
                  </div>
                </div>

                {/* Toiletries purchase */}
                <div>
                  <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-widest mb-2">
                    盥洗組合加購項目
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormToiletries(!formToiletries)}
                    className={`w-full py-2.5 px-4 rounded-none border border-dashed transition-all flex items-center justify-between text-left cursor-pointer ${
                      formToiletries
                        ? "bg-emerald-50 text-emerald-900 border-emerald-600 font-bold"
                        : "bg-white text-gray-500 border-[#1A2F4B]/20 hover:bg-[#F4F1EA]"
                    }`}
                  >
                    <span className="font-serif text-xs">加購洗面乳、香皂、浴巾一套</span>
                    <span className="font-serif text-xs uppercase tracking-wider bg-showa-cream px-1.5 py-0.5 border border-[#1A2F4B]/10">
                      {formToiletries ? "選購備品" : "無加購"}
                    </span>
                  </button>
                </div>

                {/* Visit Date */}
                <div>
                  <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-widest mb-1.5">
                    記帳來訪日期
                  </label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-[#FAF7F0]/40 text-xs text-[#2D2926] bg-white font-mono"
                  />
                </div>

                {/* Footer buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-showa-navy/10">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs font-serif text-gray-500 hover:text-gray-900 cursor-pointer"
                  >
                    取消關閉
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    id="submit-project-modal"
                    className="bg-[#1A2F4B] hover:bg-[#8B3E2F] text-white font-serif font-black px-5 py-2.5 rounded-none border border-[#1A2F4B] hover:border-[#8B3E2F] transition-colors text-xs tracking-widest uppercase cursor-pointer"
                  >
                    {isSaving ? "正在保存資料..." : "登錄存入元帳"}
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>


      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {confirmDeleteId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmDeleteId(null)}
              className="absolute inset-0 bg-[#1A2F4B]/40 backdrop-blur-[2px]"
            />

            {/* Panel */}
            <motion.div
              initial={{ scale: 0.97, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.97, opacity: 0 }}
              className="relative w-full max-w-sm bg-white rounded-none p-6 shadow-2xl border border-showa-navy z-10 space-y-4"
              id="delete-project-confirmation-modal"
            >
              <h4 className="font-serif font-black text-showa-navy text-sm uppercase tracking-widest text-center border-b border-showa-navy/20 pb-2 flex items-center justify-center gap-1.5">
                <span>🏮 註銷記帳來訪簿確認</span>
              </h4>
              <div className="text-center text-xs text-gray-700 leading-relaxed font-serif">
                您確定要銷毀並刪除賓客大名為 <strong>「{confirmDeleteName}」</strong> 的記帳大帳記錄嗎？
                <p className="text-[10px] text-[#8B3E2F] mt-2 font-serif">
                  * 此作業安全係數高，但一旦確認後不可還原！
                </p>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-4 py-2 text-xs font-serif text-gray-500 hover:text-gray-900 cursor-pointer"
                >
                  留著記錄
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  id="confirm-delete-project-btn"
                  className="px-4 py-2 bg-[#8B3E2F] hover:bg-[#1A2F4B] text-white font-serif font-bold text-xs rounded-none border border-[#8B3E2F] cursor-pointer"
                >
                  銷毀記錄
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
