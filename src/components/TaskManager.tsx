import React, { useState } from "react";
import { 
  FileText, 
  Calendar, 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  X, 
  CheckSquare, 
  Square,
  AlertTriangle,
  ClipboardList
} from "lucide-react";
import { Task } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface TaskManagerProps {
  tasks: Task[];
  onAddTask: (t: Omit<Task, "id">) => Promise<void>;
  onUpdateTask: (id: string, t: Partial<Task>) => Promise<void>;
  onDeleteTask: (id: string, name: string) => Promise<void>;
}

export default function TaskManager({ 
  tasks, 
  onAddTask, 
  onUpdateTask, 
  onDeleteTask 
}: TaskManagerProps) {
  
  // States
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "unpaid" | "completed">("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Inputs
  const [formName, setFormName] = useState("");
  const [formStatus, setFormStatus] = useState<"unpaid" | "completed">("unpaid");
  const [formDueDate, setFormDueDate] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorText, setErrorText] = useState("");

  // Delete Confirm State
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteName, setConfirmDeleteName] = useState("");

  const resetForm = () => {
    setFormName("");
    setFormStatus("unpaid");
    setFormDueDate(new Date().toISOString().split("T")[0]);
    setErrorText("");
  };

  const openAddModal = () => {
    setModalMode("create");
    setEditingId(null);
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (t: Task) => {
    setModalMode("edit");
    setEditingId(t.id);
    setFormName(t.clientName);
    setFormStatus(t.status);
    setFormDueDate(t.dueDate);
    setErrorText("");
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setErrorText("請填寫關聯之客戶名稱");
      return;
    }
    if (!formDueDate) {
      setErrorText("請指定結帳到期日");
      return;
    }

    setIsSaving(true);
    setErrorText("");

    try {
      if (modalMode === "create") {
        await onAddTask({
          clientName: formName.trim(),
          status: formStatus,
          dueDate: formDueDate,
        });
      } else if (modalMode === "edit" && editingId) {
        await onUpdateTask(editingId, {
          clientName: formName.trim(),
          status: formStatus,
          dueDate: formDueDate,
        });
      }
      setIsModalOpen(false);
      resetForm();
    } catch (err) {
      console.error(err);
      setErrorText("儲存失敗，請確認 Firebase 網路狀態與權限");
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle checklist status directly (very fluid for counter worker!)
  const handleToggleStatus = async (task: Task) => {
    const nextStatus = task.status === "completed" ? "unpaid" : "completed";
    try {
      await onUpdateTask(task.id, { status: nextStatus });
    } catch (err) {
      console.error("Failed to toggle status:", err);
    }
  };

  const triggerDelete = (id: string, name: string) => {
    setConfirmDeleteId(id);
    setConfirmDeleteName(name);
  };

  const confirmDelete = async () => {
    if (!confirmDeleteId) return;
    try {
      await onDeleteTask(confirmDeleteId, confirmDeleteName);
      setConfirmDeleteId(null);
      setConfirmDeleteName("");
    } catch (err) {
      console.error(err);
      alert("刪除失敗");
    }
  };

  // Filter Tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.clientName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate quick overdue counts or unpaid amounts
  const todayStr = new Date().toISOString().split("T")[0];
  const unpaidCount = tasks.filter((t) => t.status === "unpaid").length;
  const overdueCount = tasks.filter((t) => t.status === "unpaid" && t.dueDate < todayStr).length;

  return (
    <div className="space-y-6" id="tasks-tab">
      
      {/* Alert panels for checklist summaries */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Unpaid Counter card */}
        <div className="bg-white rounded-none p-5 border border-showa-navy flex items-center justify-between relative overflow-hidden">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-[#8B3E2F]/10 text-[#8B3E2F]">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-gray-500 text-xs uppercase tracking-widest">今日待結帳帳款 (UNPAID)</h4>
              <p className="text-3xl font-serif font-black text-[#1A2F4B] mt-1" id="unpaid-task-count">
                {unpaidCount} <span className="text-xs font-normal font-sans text-gray-500 uppercase tracking-widest">GUESTS PENDING</span>
              </p>
            </div>
          </div>
          <div className="text-[10px] font-mono text-gray-400 font-bold bg-[#FAF7F0] px-2 py-1 border border-showa-navy select-none">
            LEDGER
          </div>
        </div>

        {/* Overdue Counter Card */}
        <div className="bg-white rounded-none p-5 border border-showa-navy flex items-center justify-between relative overflow-hidden">
          <div className="flex items-center gap-4">
            <div className={`p-2.5 ${overdueCount > 0 ? "bg-[#8B3E2F] text-white" : "bg-[#1A2F4B]/10 text-[#1A2F4B]"}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-gray-500 text-xs uppercase tracking-widest">
                {overdueCount > 0 ? "急需跟進：逾期款項 (OVERDUE)" : "款項健康 (ALL SAFE)"}
              </h4>
              <p className="text-3xl font-serif font-black mt-1 text-[#8B3E2F]">
                {overdueCount} <span className="text-xs font-normal font-sans text-gray-500 uppercase tracking-widest">DAYS LATE</span>
              </p>
            </div>
          </div>
          <div className={`text-[10px] font-mono font-bold px-2 py-1 border border-showa-navy select-none ${
            overdueCount > 0 ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"
          }`}>
            {overdueCount > 0 ? "ALERT" : "STABLE"}
          </div>
        </div>

      </div>


      {/* Search Filter Header Bar */}
      <div className="bg-white rounded-none p-5 border border-showa-navy flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Query input */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search className="w-4 h-4 text-showa-navy" />
            </span>
            <input
              type="text"
              placeholder="搜尋關聯客戶名稱..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-showa-cream/30 text-xs bg-white font-serif"
            />
          </div>

          {/* Status select filter */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Filter className="w-4 h-4 text-showa-navy" />
            </span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full pl-9 pr-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-showa-cream/30 text-xs bg-white font-serif appearance-none cursor-pointer"
            >
              <option value="all">所有結帳狀態 (未付/已收)</option>
              <option value="unpaid">未結帳 (赤字待收)</option>
              <option value="completed">已完成結帳 (綠色安全)</option>
            </select>
          </div>
        </div>

        {/* Add Task Button */}
        <button
          onClick={openAddModal}
          id="btn-add-task"
          className="bg-[#1A2F4B] hover:bg-[#8B3E2F] text-white font-serif font-black px-5 py-2.5 rounded-none border border-[#1A2F4B] hover:border-[#8B3E2F] transition-colors flex items-center justify-center gap-2 cursor-pointer text-xs tracking-widest uppercase"
        >
          <Plus className="w-4 h-4" />
          <span>登記結帳任務 (BILLING TASK)</span>
        </button>

      </div>


      {/* Task table list card */}
      <div className="bg-white rounded-none border border-showa-navy overflow-hidden">
        <div className="bg-[#1A2F4B] py-3.5 px-6 flex justify-between items-center text-white border-b-2 border-showa-navy">
          <div className="flex items-center gap-2">
            <FileText className="w-4.5 h-4.5 text-showa-cream" />
            <h3 className="font-serif font-black tracking-widest uppercase text-sm">
              松之湯 • 款項與結帳核對檢驗單 (CHECKOUT LEDGER REGISTRY)
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold bg-white/10 text-showa-cream px-2.5 py-1 rounded-none border border-white/20" id="filtered-task-count">
            目前有 {filteredTasks.length} 筆待會核對
          </span>
        </div>

        {/* Checklist Box Items */}
        <div className="divide-y divide-showa-navy/10 max-h-[600px] overflow-y-auto">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-20 text-gray-400 font-serif space-y-3">
              <div className="text-5xl">📄</div>
              <p className="text-sm font-bold">目前無符合在此大帳下的結帳核對單</p>
              <p className="text-xs">恭喜！可能今日款項已完全結算清靜！</p>
            </div>
          ) : (
            filteredTasks.map((task) => {
              const isOverdue = task.status === "unpaid" && task.dueDate < todayStr;
              
              return (
                <div 
                  key={task.id} 
                  className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:bg-showa-cream/30 ${
                    task.status === "completed" ? "bg-emerald-50/10" : ""
                  }`}
                >
                  
                  {/* Left checklist check details */}
                  <div className="flex items-start gap-3.5">
                    
                    {/* Tick box lock */}
                    <button
                      type="button"
                      id={`toggle-task-${task.id}`}
                      onClick={() => handleToggleStatus(task)}
                      className={`p-1 mt-0.5 transition-colors cursor-pointer rounded-none shrink-0 ${
                        task.status === "completed" 
                          ? "text-emerald-700 hover:text-emerald-900" 
                          : "text-[#1A2F4B] hover:text-[#8B3E2F]"
                      }`}
                    >
                      {task.status === "completed" ? (
                        <CheckSquare className="w-5.5 h-5.5" />
                      ) : (
                        <Square className="w-5.5 h-5.5 text-gray-300" />
                      )}
                    </button>

                    {/* Task Names */}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`font-serif font-bold text-sm ${
                          task.status === "completed" ? "line-through text-gray-400 font-normal" : "text-[#1A2F4B]"
                        }`}>
                          {task.clientName}
                        </span>
                        
                        {/* Tags */}
                        {task.status === "completed" ? (
                          <span className="px-2 py-0.5 text-[9px] font-serif font-bold rounded-none bg-emerald-50 text-emerald-800 border border-emerald-600/20">
                            結帳完成 (Paid ✓)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-[9px] font-serif font-bold rounded-none bg-amber-50 text-amber-800 border border-amber-600/20">
                            未結帳 (Pending)
                          </span>
                        )}

                        {isOverdue && (
                          <span className="px-2 py-0.5 text-[9px] font-serif font-bold rounded-none bg-rose-50 text-[#8B3E2F] border border-[#8B3E2F]/20">
                            逾期帳款
                          </span>
                        )}
                      </div>

                      {/* Due Dates */}
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 font-mono">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        <span>應结帳日 / 到期日: {task.dueDate}</span>
                      </div>
                    </div>

                  </div>

                  {/* Right actions */}
                  <div className="flex items-center gap-2.5 self-end md:self-auto text-[11px] font-serif">
                    
                    {/* Mark as Toggle Button label */}
                    <button
                      onClick={() => handleToggleStatus(task)}
                      className={`px-3 py-1 bg-white border border-[#1A2F4B] hover:bg-[#F4F1EA] transition-all cursor-pointer ${
                        task.status === "completed"
                          ? "text-gray-400 border-gray-200"
                          : "text-showa-navy font-bold"
                      }`}
                    >
                      {task.status === "completed" ? "重設為未付" : "馬上結帳收取"}
                    </button>

                    {/* Edit Option */}
                    <button
                      onClick={() => openEditModal(task)}
                      id={`edit-task-${task.id}`}
                      className="p-1 px-2.5 border border-[#1A2F4B] text-[#1A2F4B] bg-white hover:bg-[#FAF7F0] transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Edit className="w-3 h-3" />
                      <span>編輯</span>
                    </button>

                    {/* Delete Option */}
                    <button
                      onClick={() => triggerDelete(task.id, task.clientName)}
                      id={`delete-task-${task.id}`}
                      className="p-1 px-2.5 border border-[#8B3E2F] text-[#8B3E2F] bg-white hover:bg-rose-50 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>註銷</span>
                    </button>

                  </div>

                </div>
              );
            })
          )}
        </div>
      </div>


      {/* Modal Add / Edit task */}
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
              {/* Header */}
              <div className="bg-[#1A2F4B] py-4 px-6 text-white flex justify-between items-center border-b border-showa-navy">
                <h4 className="font-serif font-black text-sm uppercase tracking-widest">
                  {modalMode === "create" ? "登記新的結帳項目" : "詳細修訂款項結算單案"}
                </h4>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-showa-cream hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSave} className="p-6 space-y-4">
                
                {errorText && (
                  <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 text-xs rounded-none font-bold font-serif">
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
                    placeholder="例如：常客阿川、三樓佐藤先生"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-showa-cream/20 text-xs text-[#2D2926] bg-white font-serif font-bold"
                  />
                </div>

                {/* Status Options */}
                <div>
                  <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-widest mb-2">
                    結帳核對狀態
                  </label>
                  <div className="grid grid-cols-2 gap-3" id="form-task-status">
                    <button
                      type="button"
                      onClick={() => setFormStatus("unpaid")}
                      className={`py-2.5 px-3 rounded-none border font-serif font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        formStatus === "unpaid"
                          ? "bg-amber-50 text-amber-900 border-amber-600"
                          : "bg-white text-gray-400 border-gray-200 hover:bg-[#F4F1EA]"
                      }`}
                    >
                      <span>未結帳 (赤字待收)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormStatus("completed")}
                      className={`py-2.5 px-3 rounded-none border font-serif font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        formStatus === "completed"
                          ? "bg-emerald-50 text-emerald-950 border-emerald-600"
                          : "bg-white text-gray-400 border-gray-200 hover:bg-[#F4F1EA]"
                      }`}
                    >
                      <span>已完成結帳 ( Paid )</span>
                    </button>
                  </div>
                </div>

                {/* Due Date picker */}
                <div>
                  <label className="block text-xs font-serif font-bold text-gray-700 uppercase tracking-widest mb-1.5">
                    應完成結帳日前 (到期日) <span className="text-[#8B3E2F]">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full px-3 py-2 border border-showa-navy rounded-none focus:outline-none focus:bg-[#FAF7F0]/40 text-xs bg-white font-mono"
                  />
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-showa-navy/10">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs font-serif text-gray-500 hover:text-gray-900 cursor-pointer"
                  >
                    關閉放棄
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    id="submit-task-modal"
                    className="bg-[#1A2F4B] hover:bg-[#8B3E2F] text-white font-serif font-black px-5 py-2.5 rounded-none border border-[#1A2F4B] hover:border-[#8B3E2F] transition-colors text-xs tracking-widest uppercase cursor-pointer"
                  >
                    {isSaving ? "正在儲存項..." : "確認登錄核對"}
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
              id="delete-task-confirmation-modal"
            >
              <h4 className="font-serif font-black text-[#8B3E2F] text-sm uppercase tracking-widest text-center border-b border-showa-navy/20 pb-2 flex items-center justify-center gap-1.5">
                <span>🛑 註銷結帳任務確認</span>
              </h4>
              <p className="text-center text-xs text-gray-700 leading-relaxed font-serif">
                您確定要註銷並刪除與賓客大名 <strong>「{confirmDeleteName}」</strong> 有關的待辦款項結帳核對聯單嗎？
              </p>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-4 py-2 text-xs font-serif text-gray-500 hover:text-gray-900 cursor-pointer"
                >
                  留著核對
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  id="confirm-delete-task-btn"
                  className="px-4 py-2 bg-[#8B3E2F] hover:bg-[#1A2F4B] text-white font-serif font-bold text-xs rounded-none border border-[#8B3E2F] cursor-pointer"
                >
                  銷毀註銷
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
