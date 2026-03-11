import { useState, useEffect } from "react";
import {
  Settings, Save, RotateCcw, Check, Plus, Trash2, X,
  Phone, Calendar, ChevronDown, ChevronUp, Info,
  Users, ArrowRightLeft, Star, Clock, DollarSign
} from "lucide-react";
import {
  TouchSetting, HolidaySetting, DEFAULT_TOUCH_DAYS,
  defaultTouchSettings, defaultHolidays, Employee, ShiftRecord,
  loadScheduleData
} from "./calendarTypes";

function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

interface SettingsViewProps {
  onOpenYClients?: () => void;
  onBackup?: () => void;
  onRestore?: () => void;
  maxDailyCommTasks?: number;
  onChangeMaxDailyCommTasks?: (n: number) => void;
  touchSettings: TouchSetting[];
  holidays: HolidaySetting[];
  onChangeTouch: (s: TouchSetting[]) => void;
  onChangeHolidays: (h: HolidaySetting[]) => void;
  onOpenBlacklist?: () => void;
}

// ── Checkbox row ──────────────────────────────────────────────
function TouchRow({
  s, onToggle, onMessage, onDelete, isCustom
}: {
  s: TouchSetting; onToggle: () => void;
  onMessage: (v: string) => void; onDelete: () => void;
  isCustom?: boolean;
}) {
  const label =
    s.day === 1 ? "завтра" :
    s.day < 7   ? `через ${s.day} дня` :
    s.day === 7 ? "через неделю" :
    s.day < 30  ? `через ${s.day} дн.` :
    s.day < 60  ? `через ${Math.round(s.day / 7)} нед.` :
    s.day < 365 ? `через ${Math.round(s.day / 30)} мес.` :
                  `через ${Math.round(s.day / 365)} г.`;

  return (
    <div className={`transition-colors ${s.enabled ? "bg-white" : "bg-gray-50/60"}`}>
      <div className="flex items-start gap-3 px-4 py-3 group">
        {/* Checkbox */}
        <button
          onClick={onToggle}
          className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 mt-0.5 border-2 transition-all ${
            s.enabled ? "bg-blue-500 border-blue-500 text-white" : "border-gray-300 bg-white hover:border-blue-400"
          }`}
        >
          {s.enabled && <Check className="w-3 h-3" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-sm font-semibold ${s.enabled ? "text-gray-800" : "text-gray-400"}`}>
              День {s.day}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              s.enabled ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400"
            }`}>{label}</span>
            {isCustom && (
              <span className="text-xs px-1.5 py-0.5 bg-violet-100 text-violet-600 rounded-full">своя</span>
            )}
          </div>

          {s.enabled && (
            <input
              value={s.message}
              onChange={e => onMessage(e.target.value)}
              placeholder={`Шаблон сообщения для дня ${s.day}… (оставьте пустым для стандартного)`}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-blue-400 focus:bg-white transition-all"
              style={{ fontSize: "13px" }}
            />
          )}
        </div>

        {isCustom && (
          <button
            onClick={onDelete}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0 mt-0.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

// ── Holiday row ──────────────────────────────────────────────
function HolidayRow({
  h, onChange, onDelete
}: {
  h: HolidaySetting; onChange: (updated: HolidaySetting) => void; onDelete: () => void;
}) {
  return (
    <div className={`transition-colors group ${h.enabled ? "bg-white" : "bg-gray-50/60"}`}>
      <div className="flex items-start gap-3 px-4 py-3">
        {/* Checkbox */}
        <button
          onClick={() => onChange({ ...h, enabled: !h.enabled })}
          className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 mt-1 border-2 transition-all ${
            h.enabled ? "bg-orange-400 border-orange-400 text-white" : "border-gray-300 bg-white hover:border-orange-300"
          }`}
        >
          {h.enabled && <Check className="w-3 h-3" />}
        </button>

        <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* Date (MM-DD) */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Дата (ежегодно)</label>
            <input
              type="text"
              value={h.date}
              onChange={e => onChange({ ...h, date: e.target.value })}
              placeholder="ММ-ДД, напр. 01-01"
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-orange-400 focus:bg-white transition-all"
            />
          </div>
          {/* Name */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Название праздника</label>
            <input
              type="text"
              value={h.name}
              onChange={e => onChange({ ...h, name: e.target.value })}
              placeholder="Новый год"
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-orange-400 focus:bg-white transition-all"
            />
          </div>
          {/* Message */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Текст сообщения</label>
            <input
              type="text"
              value={h.message}
              onChange={e => onChange({ ...h, message: e.target.value })}
              placeholder="С праздником! {{name}}"
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-orange-400 focus:bg-white transition-all"
            />
          </div>
        </div>

        <button
          onClick={onDelete}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0 mt-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ── Shift Analytics Modal (п.6 — аналитика по сотруднику) ─────
function ShiftAnalyticsModal({ emp, shifts, schedule, onClose, onUpdateShifts }: {
  emp: Employee;
  shifts: ShiftRecord[];
  schedule: import("./calendarTypes").ScheduleData;
  onClose: () => void;
  onUpdateShifts: (s: ShiftRecord[]) => void;
}) {
  type PeriodMode = "week" | "month";
  const [mode, setMode] = useState<PeriodMode>("week");

  // Week nav
  const getMonday = (d: Date) => {
    const diff = (d.getDay() + 6) % 7;
    const m = new Date(d); m.setDate(d.getDate() - diff); m.setHours(0,0,0,0); return m;
  };
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  // Month nav
  const [monthDate, setMonthDate] = useState(() => { const d = new Date(); d.setDate(1); return d; });

  const [commentEdit, setCommentEdit] = useState<{ shiftId: string; value: string } | null>(null);

  const fmtDate = (s: string) => {
    const d = new Date(s);
    return `${d.getDate()} ${["янв","фев","мар","апр","май","июн","июл","авг","сен","окт","ноя","дек"][d.getMonth()]}`;
  };

  // Build period days
  const days: string[] = [];
  if (mode === "week") {
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart); d.setDate(weekStart.getDate() + i);
      days.push(d.toISOString().slice(0,10));
    }
  } else {
    const y = monthDate.getFullYear(); const m = monthDate.getMonth();
    const count = new Date(y, m+1, 0).getDate();
    for (let i = 1; i <= count; i++) {
      days.push(`${y}-${String(m+1).padStart(2,"0")}-${String(i).padStart(2,"0")}`);
    }
  }

  const RU_DOW = ["Пн","Вт","Ср","Чт","Пт","Сб","Вс"];
  const RU_MONTHS_A = ["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"];

  const periodLabel = mode === "week"
    ? `${fmtDate(days[0])} – ${fmtDate(days[6])}`
    : `${RU_MONTHS_A[monthDate.getMonth()]} ${monthDate.getFullYear()}`;

  const navigate = (dir: number) => {
    if (mode === "week") setWeekStart(d => { const nd = new Date(d); nd.setDate(d.getDate() + 7*dir); return nd; });
    else setMonthDate(d => { const nd = new Date(d); nd.setMonth(nd.getMonth() + dir); return nd; });
  };

  // Determine if late: loginTime > scheduleStart + 30min
  const checkLate = (date: string, loginTime: string): boolean => {
    const scheduled = schedule[emp.id]?.find(s => s.date === date);
    if (!scheduled) return false;
    const [lh, lm] = loginTime.split(":").map(Number);
    const [sh, sm] = scheduled.startTime.split(":").map(Number);
    return (lh * 60 + lm) > (sh * 60 + sm + 30);
  };

  const handleAdminComment = (shiftId: string, comment: string) => {
    const updated = shifts.map(s => s.id === shiftId ? { ...s, adminComment: comment } : s);
    onUpdateShifts(updated);
  };

  // Summary stats
  const periodShifts = days.map(d => shifts.find(s => s.employeeId === emp.id && s.date === d)).filter(Boolean) as ShiftRecord[];
  const totalShifts = periodShifts.length;
  const lateCount = periodShifts.filter(s => checkLate(s.date, s.loginTime)).length;
  const totalHours = days.reduce((sum, date) => {
    const sched = schedule[emp.id]?.find(s => s.date === date);
    if (!sched) return sum;
    const [sh, sm] = sched.startTime.split(":").map(Number);
    const [eh, em] = sched.endTime.split(":").map(Number);
    return sum + (eh * 60 + em - sh * 60 - sm) / 60;
  }, 0);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col relative">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
              style={{ backgroundColor: emp.color }}>{emp.name.slice(0,1)}</div>
            <div>
              <p className="font-semibold text-gray-900">{emp.name}</p>
              <p className="text-xs text-gray-400">Аналитика смен</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
              {(["week","month"] as const).map(m => (
                <button key={m} onClick={() => setMode(m)}
                  className={`px-2.5 py-1 rounded-md text-xs transition-all ${mode === m ? "bg-white shadow-sm font-medium text-gray-900" : "text-gray-500"}`}>
                  {m === "week" ? "Неделя" : "Месяц"}
                </button>
              ))}
            </div>
            <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Period nav */}
        <div className="flex items-center gap-2 px-5 py-2.5 border-b border-gray-50 flex-shrink-0">
          <button onClick={() => navigate(-1)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100">
            <ChevronDown className="w-4 h-4 rotate-90" />
          </button>
          <span className="text-sm font-semibold text-gray-700 flex-1 text-center">{periodLabel}</span>
          <button onClick={() => navigate(1)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100">
            <ChevronDown className="w-4 h-4 -rotate-90" />
          </button>
        </div>

        {/* Days */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {days.map((date, i) => {
            const shift = shifts.find(s => s.employeeId === emp.id && s.date === date);
            const scheduled = schedule[emp.id]?.find(s => s.date === date);
            const late = shift ? checkLate(date, shift.loginTime) : false;
            const dowIdx = mode === "week" ? i : (new Date(date).getDay() + 6) % 7;
            return (
              <div key={date} className={`px-5 py-3 ${shift ? "" : "opacity-40"}`}>
                <div className="flex items-center gap-2 mb-2">
                  <p className="text-sm font-semibold text-gray-800">
                    {RU_DOW[dowIdx]} · {fmtDate(date)}
                  </p>
                  {scheduled && (
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                      по графику {scheduled.startTime}–{scheduled.endTime}
                    </span>
                  )}
                  {late && (
                    <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">⏰ Опоздание</span>
                  )}
                  {!shift && <span className="text-xs text-gray-400 ml-auto">Нет данных</span>}
                </div>

                {shift && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {/* Login time */}
                    <div className={`rounded-xl px-3 py-2 ${late ? "bg-orange-50 border border-orange-200" : "bg-blue-50"}`}>
                      <p className="text-xs mb-0.5 flex items-center gap-1" style={{ color: late ? "#EA580C" : "#60A5FA" }}>
                        <Clock className="w-3 h-3" />Пришёл
                      </p>
                      <p className={`text-sm font-bold ${late ? "text-orange-700" : "text-blue-700"}`}>{shift.loginTime}</p>
                    </div>

                    {/* Open cash + employee comment (★) + admin comment (✎) */}
                    <div className="bg-green-50 rounded-xl px-3 py-2">
                      <p className="text-xs text-green-500 mb-0.5 flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />Касса при приходе
                        {/* Employee comment star */}
                        {shift.employeeComment && (
                          <span className="relative group cursor-help ml-auto">
                            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                            <span className="absolute bottom-full right-0 mb-1 w-52 bg-gray-900 text-white text-xs rounded-xl p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-pre-wrap">
                              💬 Сотрудник: {shift.employeeComment}
                            </span>
                          </span>
                        )}
                        {/* Admin comment */}
                        {shift.adminComment && (
                          <span className="relative group cursor-help">
                            <Star className="w-3 h-3 text-blue-400 fill-blue-400" />
                            <span className="absolute bottom-full right-0 mb-1 w-52 bg-gray-900 text-white text-xs rounded-xl p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-pre-wrap">
                              🔵 Администратор: {shift.adminComment}
                            </span>
                          </span>
                        )}
                        <button
                          onClick={() => setCommentEdit({ shiftId: shift.id, value: shift.adminComment || "" })}
                          className="ml-auto text-gray-300 hover:text-blue-500 transition-colors"
                          title="Комментарий администратора"
                        >✎</button>
                      </p>
                      <p className="text-sm font-bold text-green-700">{shift.openCash.toLocaleString()} ₽</p>
                    </div>

                    {/* Close cash */}
                    <div className={`rounded-xl px-3 py-2 ${shift.closeCash !== undefined ? "bg-orange-50" : "bg-gray-50"}`}>
                      <p className="text-xs text-orange-400 mb-0.5 flex items-center gap-1"><DollarSign className="w-3 h-3" />Касса при уходе</p>
                      <p className="text-sm font-bold text-orange-700">{shift.closeCash !== undefined ? `${shift.closeCash.toLocaleString()} ₽` : "—"}</p>
                    </div>

                    {/* Close time */}
                    <div className={`rounded-xl px-3 py-2 ${shift.closeTime ? "bg-purple-50" : "bg-gray-50"}`}>
                      <p className="text-xs text-purple-400 mb-0.5 flex items-center gap-1"><Clock className="w-3 h-3" />Ушёл</p>
                      <p className="text-sm font-bold text-purple-700">{shift.closeTime || "—"}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="border-t border-gray-100 px-5 py-3 flex-shrink-0 bg-gray-50/60">
          <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide mb-2">Итого за период</p>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white rounded-xl px-3 py-2 text-center border border-gray-100 shadow-sm">
              <p className="text-xs text-gray-400">Смен</p>
              <p className="text-xl font-bold text-gray-900">{totalShifts}</p>
            </div>
            <div className="bg-white rounded-xl px-3 py-2 text-center border border-gray-100 shadow-sm">
              <p className="text-xs text-gray-400">По графику, ч</p>
              <p className="text-xl font-bold text-blue-700">{Math.round(totalHours * 10) / 10}</p>
            </div>
            <div className={`rounded-xl px-3 py-2 text-center border shadow-sm ${lateCount > 0 ? "bg-orange-50 border-orange-200" : "bg-white border-gray-100"}`}>
              <p className={`text-xs ${lateCount > 0 ? "text-orange-500" : "text-gray-400"}`}>Опозданий</p>
              <p className={`text-xl font-bold ${lateCount > 0 ? "text-orange-600" : "text-gray-300"}`}>{lateCount}</p>
            </div>
          </div>
        </div>

        {/* Admin comment editor */}
        {commentEdit && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-10 rounded-2xl">
            <div className="bg-white rounded-2xl shadow-xl p-5 w-80">
              <p className="text-sm font-semibold text-gray-800 mb-1">Комментарий администратора</p>
              <p className="text-xs text-gray-400 mb-3">Отображается в виде 🔵 рядом с кассой</p>
              <textarea
                value={commentEdit.value}
                onChange={e => setCommentEdit(c => c ? { ...c, value: e.target.value } : null)}
                rows={3} autoFocus
                placeholder="Введите комментарий..."
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-blue-400 resize-none"
              />
              <div className="flex gap-2 mt-3">
                <button onClick={() => setCommentEdit(null)} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Отмена</button>
                <button onClick={() => { handleAdminComment(commentEdit.shiftId, commentEdit.value); setCommentEdit(null); }}
                  className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">Сохранить</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Shift Handover Modal (п.6 — список сотрудников) ───────────
function ShiftHandoverModal({ employees, shifts, onClose, onUpdateShifts }: {
  employees: Employee[];
  shifts: ShiftRecord[];
  onClose: () => void;
  onUpdateShifts: (s: ShiftRecord[]) => void;
}) {
  const [selected, setSelected] = useState<Employee | null>(null);
  const active = employees.filter(e => !e.isArchived);
  const [scheduleData] = useState(() => loadScheduleData());

  if (selected) {
    return (
      <ShiftAnalyticsModal
        emp={selected}
        shifts={shifts}
        schedule={scheduleData}
        onClose={() => setSelected(null)}
        onUpdateShifts={onUpdateShifts}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-blue-500" />
            <p className="font-semibold text-gray-900">Пересменка</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-3">
          {active.length === 0 ? (
            <div className="py-8 text-center text-gray-400 text-sm">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
              Нет активных сотрудников
            </div>
          ) : (
            <div className="space-y-1">
              {active.map(emp => {
                const today = new Date().toISOString().slice(0, 10);
                const todayShift = shifts.find(s => s.employeeId === emp.id && s.date === today);
                return (
                  <div key={emp.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: emp.color }}>
                      {emp.name.slice(0,1)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{emp.name}</p>
                      {todayShift ? (
                        <p className="text-xs text-green-500">Смена открыта · {todayShift.loginTime}</p>
                      ) : (
                        <p className="text-xs text-gray-400">Нет открытой смены сегодня</p>
                      )}
                    </div>
                    <button
                      onClick={() => setSelected(emp)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors flex-shrink-0"
                    >
                      Выбрать
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main Settings View ────────────────────────────────────────
export function SettingsView({ touchSettings, holidays, onChangeTouch, onChangeHolidays, onOpenBlacklist, onOpenYClients, onBackup, onRestore, maxDailyCommTasks = 50, onChangeMaxDailyCommTasks }: SettingsViewProps) {
  // Touch settings local state
  const [localTouch, setLocalTouch] = useState<TouchSetting[]>(() => {
    const saved = touchSettings ?? defaultTouchSettings();
    return saved.length ? saved : defaultTouchSettings();
  });

  const [localHolidays, setLocalHolidays] = useState<HolidaySetting[]>(
    () => (holidays ?? []).length ? holidays : defaultHolidays()
  );

  const [newDay, setNewDay] = useState("");
  const [saved, setSaved] = useState(false);
  const [touchOpen, setTouchOpen] = useState(true);
  const [holidaysOpen, setHolidaysOpen] = useState(true);

  // Employees
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [shifts, setShifts] = useState<ShiftRecord[]>([]);
  const [handoverOpen, setHandoverOpen] = useState(false);

  useEffect(() => {
    fetch("/api/employees").then(r => r.ok ? r.json() : []).then(setEmployees).catch(() => {});
    fetch("/api/shifts").then(r => r.ok ? r.json() : []).then(setShifts).catch(() => {});
  }, []);

  const handleUpdateShifts = async (updated: ShiftRecord[]) => {
    setShifts(updated);
    try {
      await fetch("/api/shifts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(updated) });
    } catch {}
  };

  const defaultDayNums = new Set(DEFAULT_TOUCH_DAYS);
  const customDays = localTouch.filter(s => !defaultDayNums.has(s.day));

  const toggleTouch = (day: number) =>
    setLocalTouch(p => p.map(s => s.day === day ? { ...s, enabled: !s.enabled } : s));

  const setTouchMsg = (day: number, msg: string) =>
    setLocalTouch(p => p.map(s => s.day === day ? { ...s, message: msg } : s));

  const deleteCustomDay = (day: number) =>
    setLocalTouch(p => p.filter(s => s.day !== day));

  const addCustomDay = () => {
    const d = parseInt(newDay);
    if (!d || d < 1 || d > 3650) return;
    if (localTouch.find(s => s.day === d)) { setNewDay(""); return; }
    setLocalTouch(p => [...p, { day: d, enabled: true, message: "" }].sort((a, b) => a.day - b.day));
    setNewDay("");
  };

  const updateHoliday = (id: string, updated: HolidaySetting) =>
    setLocalHolidays(p => p.map(h => h.id === id ? updated : h));

  const deleteHoliday = (id: string) =>
    setLocalHolidays(p => p.filter(h => h.id !== id));

  const addHoliday = () =>
    setLocalHolidays(p => [...p, { id: genId(), date: "", name: "", message: "", enabled: true }]);

  const handleSave = () => {
    onChangeTouch(localTouch);
    onChangeHolidays(localHolidays);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    setLocalTouch(defaultTouchSettings());
    setLocalHolidays(defaultHolidays());
  };

  const enabledTouchCount = localTouch.filter(s => s.enabled).length;
  const enabledHolidayCount = localHolidays.filter(h => h.enabled).length;

  // Separate default and custom touch days
  const defaultTouchRows = localTouch.filter(s => defaultDayNums.has(s.day));
  const customTouchRows = localTouch.filter(s => !defaultDayNums.has(s.day));

  return (
    <>
    <div className="flex-1 overflow-auto bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-5 py-4 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-gray-900 font-bold text-lg flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-500" />
              Настройки кабинета
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {enabledTouchCount} касаний активно · {enabledHolidayCount} праздников активно
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <RotateCcw className="w-3.5 h-3.5" />По умолчанию
            </button>
            <button onClick={handleSave}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                saved ? "bg-green-500 text-white" : "bg-blue-500 text-white hover:bg-blue-600"
              }`}>
              {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              {saved ? "Сохранено!" : "Сохранить"}
            </button>
          </div>
        </div>
      </div>

      <div className="p-5 max-w-4xl mx-auto space-y-6">

        {/* ══ SECTION 1: Touch settings ══════════════════════════ */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          {/* Section header */}
          <button
            onClick={() => setTouchOpen(p => !p)}
            className="w-full flex items-center justify-between px-5 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500 flex items-center justify-center shadow-sm">
                <Phone className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">Касания при импорте базы</p>
                <p className="text-xs text-gray-500">
                  Автозадачи на обзвон — {enabledTouchCount} из {localTouch.length} активно
                </p>
              </div>
            </div>
            {touchOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </button>

          {touchOpen && (
            <>
              {/* Info */}
              <div className="mx-4 mt-4 mb-2 px-4 py-3 bg-blue-50 border border-blue-100 rounded-xl flex gap-2">
                <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700 leading-relaxed">
                  При импорте CSV с телефонами, для каждого контакта создаются задачи в указанные дни.
                  Отмеченные галочкой дни активны. Переменные:{" "}
                  <code className="bg-blue-100 px-1 rounded">{"{{name}}"}</code> — имя,{" "}
                  <code className="bg-blue-100 px-1 rounded">{"{{phone}}"}</code> — телефон.
                </p>
              </div>

              {/* Default days */}
              <div className="px-4 py-2">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Стандартные дни</p>
              </div>
              <div className="divide-y divide-gray-50">
                {defaultTouchRows.map(s => (
                  <TouchRow
                    key={s.day} s={s}
                    onToggle={() => toggleTouch(s.day)}
                    onMessage={v => setTouchMsg(s.day, v)}
                    onDelete={() => deleteCustomDay(s.day)}
                  />
                ))}
              </div>

              {/* Custom days */}
              {customTouchRows.length > 0 && (
                <>
                  <div className="px-4 py-2 border-t border-gray-100">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Свои дни</p>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {customTouchRows.map(s => (
                      <TouchRow
                        key={s.day} s={s}
                        onToggle={() => toggleTouch(s.day)}
                        onMessage={v => setTouchMsg(s.day, v)}
                        onDelete={() => deleteCustomDay(s.day)}
                        isCustom
                      />
                    ))}
                  </div>
                </>
              )}

              {/* Add custom day */}
              <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50 flex items-center gap-2">
                <input
                  type="number"
                  min={1} max={3650}
                  value={newDay}
                  onChange={e => setNewDay(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") addCustomDay(); }}
                  placeholder="Добавить день (число)"
                  className="flex-1 max-w-xs px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm outline-none focus:border-blue-400 transition-all"
                />
                <button
                  onClick={addCustomDay}
                  disabled={!newDay}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />Добавить
                </button>
              </div>
            </>
          )}
        </div>

        {/* ══ SECTION 2: Holidays ════════════════════════════════ */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          <button
            onClick={() => setHolidaysOpen(p => !p)}
            className="w-full flex items-center justify-between px-5 py-4 bg-gradient-to-r from-orange-50 to-yellow-50 hover:from-orange-100 hover:to-yellow-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-orange-400 flex items-center justify-center shadow-sm">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">Праздничные дни</p>
                <p className="text-xs text-gray-500">
                  Поздравления клиентам — {enabledHolidayCount} из {localHolidays.length} активно
                </p>
              </div>
            </div>
            {holidaysOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </button>

          {holidaysOpen && (
            <>
              {/* Info */}
              <div className="mx-4 mt-4 mb-2 px-4 py-3 bg-orange-50 border border-orange-100 rounded-xl flex gap-2">
                <Info className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-orange-700 leading-relaxed">
                  В указанные праздники для всех активных клиентов CRM автоматически создаются задачи-поздравления.
                  Формат даты: <code className="bg-orange-100 px-1 rounded">ММ-ДД</code> (ежегодно) или{" "}
                  <code className="bg-orange-100 px-1 rounded">ГГГГ-ММ-ДД</code> (конкретный год).
                </p>
              </div>

              {/* Holidays list */}
              {localHolidays.length === 0 ? (
                <div className="px-5 py-8 text-center text-gray-400 text-sm">
                  Праздники не добавлены. Нажмите «+» чтобы добавить.
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {localHolidays.map(h => (
                    <HolidayRow
                      key={h.id}
                      h={h}
                      onChange={updated => updateHoliday(h.id, updated)}
                      onDelete={() => deleteHoliday(h.id)}
                    />
                  ))}
                </div>
              )}

              {/* Add holiday button */}
              <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50">
                <button
                  onClick={addHoliday}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-400 text-white text-sm font-medium hover:bg-orange-500 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />Добавить праздник
                </button>
              </div>
            </>
          )}
        </div>

        <p className="text-xs text-gray-400 text-center pb-4">
          Настройки применяются к <strong>новым</strong> импортам. Уже созданные задачи не изменяются.
        </p>

        {/* Employees block (п.4) */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-500" />
              <p className="font-semibold text-gray-800">Сотрудники</p>
            </div>
            <button
              onClick={() => setHandoverOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-medium rounded-xl transition-colors"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              Пересменка
            </button>
          </div>

          {employees.filter(e => !e.isArchived).length === 0 ? (
            <div className="px-5 py-6 text-center text-sm text-gray-400">
              Сотрудники не добавлены. Добавьте их в панели управляющего.
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {employees.filter(e => !e.isArchived).map(emp => (
                <div key={emp.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: emp.color }}>
                    {emp.name.slice(0,1)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{emp.name}</p>
                    <p className="text-xs text-gray-400">{emp.role === "admin" ? "Администратор" : "Сотрудник"}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Backup / Restore */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm divide-y divide-gray-100">
          <button onClick={onBackup}
            className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
              <span className="text-lg">💾</span>
            </div>
            <div className="text-left flex-1">
              <p className="font-semibold text-gray-800">Сохранить бэкап</p>
              <p className="text-xs text-gray-400">Скачать все данные в файл .json</p>
            </div>
            <span className="text-gray-300">↓</span>
          </button>
          <button onClick={onRestore}
            className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center">
              <span className="text-lg">📂</span>
            </div>
            <div className="text-left flex-1">
              <p className="font-semibold text-gray-800">Восстановить из бэкапа</p>
              <p className="text-xs text-gray-400">Загрузить данные из файла .json</p>
            </div>
            <span className="text-gray-300">↑</span>
          </button>
        </div>

        {/* Blacklist + YClients links */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm divide-y divide-gray-100">
          <button
            onClick={onOpenBlacklist}
            className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center">
              <span className="text-lg">🚫</span>
            </div>
            <div className="text-left flex-1">
              <p className="font-semibold text-gray-800">Чёрный список</p>
              <p className="text-xs text-gray-400">Контакты, перенесённые в чёрный список</p>
            </div>
            <span className="text-gray-300">→</span>
          </button>
        </div>
      </div>
    </div>

    {handoverOpen && (
      <ShiftHandoverModal
        employees={employees}
        shifts={shifts}
        onClose={() => setHandoverOpen(false)}
        onUpdateShifts={handleUpdateShifts}
      />
    )}
  </>
  );
}
