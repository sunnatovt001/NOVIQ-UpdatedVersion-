import { ProgressRing } from './ProgressRing';
import { SyncNotice } from "@/src/features/progression/SyncNotice";
import React from "react";
import {
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  Circle,
  Clock3,
  Layers3,
  Search,
  Timer,
  CalendarDays,
  ListTodo,
  Mic,
  Headphones,
  PencilLine,
  Play,
  Sparkles,
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useLocale } from "@/src/contexts/LocaleContext";

function TaskCategoryIcon({ category }: { category: string }) {
  const value = category.toLowerCase();
  const Icon = /speaking|gapirish|говорен/.test(value) ? Mic
    : /listening|tinglash|аудирован/.test(value) ? Headphones
    : /reading|o.qish|чтение/.test(value) ? BookOpen
    : /writing|grammar|yozish|grammatika|письмо|граммат/.test(value) ? PencilLine
    : ListTodo;
  return <Icon size={16} aria-hidden="true" />;
}

export type TodayTask = {
  id: string;
  title: string;
  category: string;
  time: string;
  duration: number;
  status: "notStarted" | "inProgress" | "completed";
  done: boolean;
  source: "roadmap" | "planner";
};

type RhythmDay = { day: string; level: number; minutes?: number };

interface TodayDashboardViewProps {
  freeDesign?: boolean;
  firstName: string;
  tasks: TodayTask[];
  tasksLoading: boolean;
  tasksError: string;
  completedTaskCount: number;
  taskCompletionLabel: string;
  nextTask?: TodayTask;
  focusTimeLabel: string;
  focusTargetProgress: number;
  dailyTargetMinutes: number;
  notesCount: number;
  latestNotebookTitle: string;
  dueCardsLabel: string;
  weeklyRhythm: RhythmDay[];
  sessionsReady: boolean;
  commandQuery: string;
  statsUnavailable: boolean;
  recentUnavailable: boolean;
  onCommandChange: (value: string) => void;
  onRunCommand: () => void;
  onOpenTask: (task: TodayTask) => void;
  onNavigate: (tab: string) => void;
  onRetryStatistics: () => void;
  onRetryTasks: () => void;
  onRetryRecent: () => void;
}

const DATE_LOCALES = { en: "en-US", uz: "uz-UZ", ru: "ru-RU" } as const;
const WEEKDAY_LABELS = {
  en: ["M", "T", "W", "T", "F", "S", "S"],
  uz: ["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"],
  ru: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
} as const;

function formatUzbekDate(date: Date) {
  const weekdays = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  return `${weekdays[date.getDay()]}, ${date.getDate()}-${months[date.getMonth()]}`;
}

const formatToday = (locale: keyof typeof DATE_LOCALES) =>
  locale === 'uz' ? formatUzbekDate(new Date()) : new Intl.DateTimeFormat(DATE_LOCALES[locale], {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

export const TodayDashboardView = ({
  freeDesign = false,
  firstName,
  tasks,
  tasksLoading,
  tasksError,
  completedTaskCount,
  taskCompletionLabel,
  nextTask,
  focusTimeLabel,
  focusTargetProgress,
  dailyTargetMinutes,
  notesCount,
  latestNotebookTitle,
  dueCardsLabel,
  weeklyRhythm,
  sessionsReady,
  commandQuery,
  statsUnavailable,
  recentUnavailable,
  onCommandChange,
  onRunCommand,
  onOpenTask,
  onNavigate,
  onRetryStatistics,
  onRetryTasks,
  onRetryRecent,
}: TodayDashboardViewProps) => {
  const { locale, t } = useLocale();
  const visibleTasks = tasks.slice(0, 4);
  const words=locale==='uz'?{next:'Keyingi qadamingiz shu yerdan boshlanadi',empty:'Aniq kun kichik rejadan boshlanadi.',saved:'Saqlangan vazifalaringiz shu yerda ko‘rinadi.',focus:'Fokus mashg‘ulotini boshlash',explore:'O‘qish maydoningiz imkoniyatlarini kengaytiring.',compare:'Rejalarni solishtirish',none:'Hali fokus mashg‘uloti qayd etilmagan.'}:locale==='ru'?{next:'Ваш следующий шаг начинается здесь',empty:'Ясный день начинается с небольшого плана.',saved:'Здесь появятся сохранённые задачи.',focus:'Начать фокус-сессию',explore:'Откройте больше возможностей для учёбы.',compare:'Сравнить планы',none:'Фокус-сессий пока нет.'}:{next:'Your next step starts here',empty:'A clear day starts with a small plan.',saved:'Your saved tasks will appear here.',focus:'Start a focus session',explore:'Explore a more connected study workspace.',compare:'Compare plans',none:'No focus sessions recorded yet.'};

  const commandForm = (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onRunCommand();
        }}
        className="today-command flex items-center gap-3 rounded-2xl px-4 py-3"
      >
        <Search size={19} className="shrink-0 text-[var(--noviq-muted)]" aria-hidden="true" />
        <label htmlFor="today-command" className="sr-only">{t("today.commandLabel")}</label>
        <input
          id="today-command"
          name="today-command"
          value={commandQuery}
          onChange={(event) => onCommandChange(event.target.value)}
          placeholder={t("today.commandPlaceholder")}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-1 text-base text-[var(--noviq-text)] outline-none placeholder:text-[var(--noviq-muted)]"
        />
        <button
          type="submit"
          className="today-primary-button hidden min-h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold sm:inline-flex"
        >
          {t("today.go")}
        </button>
      </form>
  );

  const nextAction = (
          <div className={cn(freeDesign && "ft-next-agenda", "today-next-card overflow-hidden rounded-[1.75rem] p-6 sm:p-8")}>
            {freeDesign && <span className="ft-next-icon">{nextTask ? <Play size={20} aria-hidden="true" /> : <CalendarDays size={20} aria-hidden="true" />}</span>}
            <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#2148C7] dark:text-[#AFC3FF]">
                  <span className="h-2 w-2 rounded-full bg-[#315EFB]" />
                  {t("today.nextAction")}
                </div>
                {nextTask ? (
                  <>
                    <h2 className="mt-4 max-w-2xl text-pretty font-display text-3xl font-bold tracking-[-0.04em] text-[var(--noviq-text)] sm:text-4xl">
                      {nextTask.title}
                    </h2>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--noviq-muted)]">
                      <span>{nextTask.category}</span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 size={15} aria-hidden="true" />
                        {nextTask.time || `${nextTask.duration} min`}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.04em] text-[var(--noviq-text)]">
                      {freeDesign ? words.next : t("today.noMission")}
                    </h2>
                    <p className="mt-3 max-w-lg text-sm leading-6 text-[var(--noviq-muted)]">
                      {t("today.buildPlan")}
                    </p>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => nextTask ? onOpenTask(nextTask) : onNavigate("planner")}
                className="today-primary-button inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold"
              >
                {nextTask ? t("today.startNext") : t("today.createPlan")}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
  );

  return (
    <div className={cn(freeDesign && 'free-today',"today-shell mx-auto w-full max-w-[1280px] space-y-5 pb-8 sm:space-y-6")}>
      <header className={cn("flex flex-col gap-4 px-1 sm:flex-row sm:items-end sm:justify-between", freeDesign && "ft-dashboard-heading")}>
        <div>
          <p className="text-sm font-semibold text-[var(--noviq-muted)]">{formatToday(locale)}</p>
          <h1 className="mt-1 text-balance font-display text-3xl font-bold tracking-[-0.04em] text-[var(--noviq-text)] sm:text-4xl">
            {t("today.greeting", { name: firstName })}
          </h1>
          {!freeDesign && <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--noviq-muted)] sm:text-base">
            {t("today.intro")}
          </p>}
        </div>
        {freeDesign ? commandForm : <button
          type="button"
          onClick={() => onNavigate("planner")}
          className="today-secondary-button inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl px-4 text-sm font-semibold"
        >
          {t("today.adjustPlan")}
          <ArrowRight size={16} aria-hidden="true" />
        </button>}
      </header>

      {!freeDesign && commandForm}

      {(statsUnavailable || tasksError || recentUnavailable) && <SyncNotice message={[statsUnavailable?t("today.statsUnavailable"):"",tasksError||"",recentUnavailable?t("today.recentUnavailable"):""].filter(Boolean).join(' ')} onRefresh={()=>{if(statsUnavailable)onRetryStatistics();if(tasksError)onRetryTasks();if(recentUnavailable)onRetryRecent();}}/>}

      <div className="ft-grid grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.75fr)]">
        <div className="space-y-5">
          {!freeDesign && nextAction}

          <section className="today-card rounded-[1.5rem] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="ft-plan-heading text-lg font-bold text-[var(--noviq-text)]">{freeDesign && <ListTodo size={19} aria-hidden="true" />}{t("today.planTitle")}</h2>
                {!freeDesign && <p className="mt-1 text-sm text-[var(--noviq-muted)]">{t("today.planSubtitle")}</p>}
              </div>
              <span className="rounded-lg bg-[var(--noviq-soft)] px-3 py-1.5 text-sm font-semibold text-[var(--noviq-accent-hover)]">
                {freeDesign && !tasksLoading && !tasksError && tasks.length===0 ? (locale==='uz'?'0 vazifa':locale==='ru'?'0 задач':'0 tasks') : taskCompletionLabel}
              </span>
            </div>

            {freeDesign && (nextTask || (!tasksLoading && !tasksError && tasks.length === 0)) && nextAction}

            <div className="mt-5 divide-y divide-[var(--noviq-border)]">
              {tasksLoading && !visibleTasks.length ? (
                <p className="py-5 text-sm text-[var(--noviq-muted)]">{t("today.loadingPlan")}</p>
              ) : visibleTasks.length ? (
                visibleTasks.map((task) => (
                  <div key={`${task.source}-${task.id}`} className="flex items-center gap-3 py-4 first:pt-0 last:pb-0">
                    <span className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
                      task.done
                        ? "border-[#2E9D75] bg-[#E8F7F1] text-[#237A5C]"
                        : "border-[var(--noviq-border)] text-[var(--noviq-muted)]",
                    )}>
                      {task.done ? <Check size={16} aria-hidden="true" /> : freeDesign ? <TaskCategoryIcon category={task.category} /> : <Circle size={13} aria-hidden="true" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={cn("truncate text-sm font-semibold text-[var(--noviq-text)]", task.done && "line-through opacity-60")}>
                        {task.title}
                      </p>
                      <p className="mt-1 truncate text-xs text-[var(--noviq-muted)]">{task.category} · {task.time}</p>
                    </div>
                    {!task.done && (
                      <button
                        type="button"
                        onClick={() => onOpenTask(task)}
                        className="min-h-10 rounded-xl px-3 text-sm font-semibold text-[#315EFB] hover:bg-[#E9EFFF] dark:text-[#AFC3FF] dark:hover:bg-white/5"
                      >
                        {task.source === "roadmap" ? t("today.start") : t("today.open")}
                      </button>
                    )}
                  </div>
                ))
              ) : freeDesign ? null : (
                <div className="ft-empty py-6 text-center">
                  <p className="text-sm font-semibold text-[var(--noviq-text)]">{t("today.noMission")}</p>
                  <p className="mt-1 text-sm text-[var(--noviq-muted)]">{t("today.createSteps")}</p>
                </div>
              )}
            </div>

            {tasks.length > visibleTasks.length && (
              <button type="button" onClick={() => onNavigate("planner")} className="mt-5 text-sm font-semibold text-[#315EFB] dark:text-[#AFC3FF]">
                {t("today.viewAll", { count: tasks.length })}
              </button>
            )}
          </section>

          <section className="ft-week today-card rounded-[1.5rem] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[var(--noviq-text)]">{t("today.thisWeek")}</h2>
                <p className="mt-1 text-sm text-[var(--noviq-muted)]">{t("today.weekSubtitle")}</p>
              </div>
              <button type="button" onClick={() => onNavigate("analytics")} className="text-sm font-semibold text-[#315EFB] dark:text-[#AFC3FF]">{t("today.viewProgress")}</button>
            </div>
            <div className="mt-6 grid grid-cols-7 gap-2 sm:gap-3">
              {weeklyRhythm.map((item, index) => (
                <div key={`${item.day}-${index}`} className="space-y-2 text-center">
                  <div className="flex h-20 items-end overflow-hidden rounded-xl bg-[var(--noviq-soft)] p-1.5 sm:h-24">
                    <div
                      className="w-full rounded-lg bg-[#315EFB] transition-[height] duration-200"
                      style={{ height: `${sessionsReady ? Math.min(100,item.level) : 0}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-[var(--noviq-muted)]">{WEEKDAY_LABELS[locale][index] || item.day}</span>
                </div>
              ))}
            </div>
            {freeDesign&&sessionsReady&&weeklyRhythm.every(day=>day.level===0)&&<p className="ft-week-empty">{words.none}</p>}
          </section>
        </div>

        <aside className="space-y-5">
          <section className={cn("today-card rounded-[1.5rem] p-5 sm:p-6", freeDesign && "ft-focus-card")}>
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9EFFF] text-[#315EFB] dark:bg-white/5 dark:text-[#AFC3FF]">
                <Timer size={19} aria-hidden="true" />
              </div>
              <span className="text-sm font-semibold text-[var(--noviq-muted)]">{focusTargetProgress}%</span>
            </div>
            <p className="mt-5 text-sm font-semibold text-[var(--noviq-muted)]">{t("today.focusSelected")}</p>
            <p className={cn("mt-1 text-3xl font-bold tracking-[-0.04em] text-[var(--noviq-text)]", freeDesign && "sr-only")}>{focusTimeLabel}</p>
            {freeDesign && <div className="ft-focus-ring" aria-hidden="true"><ProgressRing progress={focusTargetProgress} size={112} strokeWidth={8} color="#345cff" showValue={false} /><strong>{focusTimeLabel}</strong></div>}
            <div className={cn("mt-4 h-2 overflow-hidden rounded-full bg-[var(--noviq-soft)]", freeDesign && "sr-only")}>
              <div className="h-full rounded-full bg-[#315EFB]" style={{ width: `${focusTargetProgress}%` }} />
            </div>
            <p className="mt-3 text-xs text-[var(--noviq-muted)]">{t("today.dailyTarget", { count: dailyTargetMinutes })}</p>
            <p className="sr-only">{t("today.savedCompletion")}</p>
            {freeDesign&&<button type="button" className="today-primary-button ft-focus-start" onClick={()=>onNavigate('focus')}>{words.focus}<ArrowRight size={16}/></button>}
          </section>

          <section className="today-card rounded-[1.5rem] p-5 sm:p-6">
            <h2 className="text-lg font-bold text-[var(--noviq-text)]">{t("today.studyLibrary")}</h2>
            <button type="button" onClick={() => onNavigate("notes")} className="mt-4 flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-[var(--noviq-soft)]">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--noviq-soft)] text-[var(--noviq-accent-hover)]"><BookOpen size={18} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[var(--noviq-text)]">{t("today.notes", { count: notesCount })}</span>
                <span className="mt-0.5 block truncate text-xs text-[var(--noviq-muted)]">{latestNotebookTitle}</span>
              </span>
              <ArrowRight size={16} className="text-[var(--noviq-muted)]" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => onNavigate("flashcards")} className="mt-2 flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-[var(--noviq-soft)]">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--noviq-soft)] text-[var(--noviq-accent-hover)]"><Layers3 size={18} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[var(--noviq-text)]">{t("today.flashcards")}</span>
                <span className="mt-0.5 block text-xs text-[var(--noviq-muted)]">{dueCardsLabel}</span>
              </span>
              <ArrowRight size={16} className="text-[var(--noviq-muted)]" aria-hidden="true" />
            </button>
          </section>

          {freeDesign ? <button type="button" className="today-card ft-tutor-link text-left" onClick={() => onNavigate("tutor")}>
            <Brain size={22} aria-hidden="true" />
            <span className="flex-1 font-semibold">{t("today.askTutor")}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button> : <section className="today-card rounded-[1.5rem] p-5 sm:p-6">
            <h2 className="text-lg font-bold text-[var(--noviq-text)]">{t("today.quickTools")}</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => onNavigate("tutor")} className="today-tool-button">
                <Brain size={19} aria-hidden="true" />
                {t("today.askTutor")}
              </button>
              <button type="button" onClick={() => onNavigate("notes")} className="today-tool-button">
                <BookOpen size={19} aria-hidden="true" />
                {t("today.addNote")}
              </button>
            </div>
          </section>}

          <section className="today-card rounded-[1.5rem] p-5 sm:p-6">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-[var(--noviq-text)]">{t("today.tasksCompleted")}</span>
              <span className="font-bold text-[#2E9D75]">{completedTaskCount}/{tasks.length}</span>
            </div>
          </section>
        </aside>
      </div>
      {freeDesign&&<aside className="ft-upgrade"><Sparkles size={23}/><div><strong>{words.explore}</strong></div><button type="button" onClick={()=>onNavigate('pricing')}>{words.compare}<ArrowRight size={16}/></button></aside>}
    </div>
  );
};
