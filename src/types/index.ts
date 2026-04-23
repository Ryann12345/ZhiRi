import { v4 as uuidv4 } from 'uuid';

export interface Member {
  id: string;
  name: string;
}

export interface TaskTemplate {
  id: string;
  name: string;
  color: string;
  icon: string;
  isDefault: boolean;
}

export interface DutyTask {
  id: string;
  memberId: string;
  memberName: string;
  task: string;
  taskTemplateId?: string;
  completed: boolean;
}

export interface DaySchedule {
  dayOfWeek: number;
  tasks: DutyTask[];
}

export interface LeaveRecord {
  id: string;
  memberId: string;
  startDayOfWeek: number;
  endDayOfWeek: number;
  reason: string;
  weekStartDate: string;
}

export interface HistoryWeek {
  id: string;
  weekStartDate: string;
  weekEndDate: string;
  schedule: DaySchedule[];
  members: Member[];
  createdAt: number;
}

export interface DutyData {
  members: Member[];
  taskTemplates: TaskTemplate[];
  schedule: DaySchedule[];
  leaveRecords: LeaveRecord[];
  history: HistoryWeek[];
  currentWeekStartDate: string;
}

export const DAYS_OF_WEEK = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

export const DEFAULT_TASK_TEMPLATES: TaskTemplate[] = [
  { id: 'default-1', name: '打扫地面', color: '#3b82f6', icon: '🧹', isDefault: true },
  { id: 'default-2', name: '倒垃圾', color: '#ef4444', icon: '🗑️', isDefault: true },
  { id: 'default-3', name: '整理桌面', color: '#10b981', icon: '📚', isDefault: true },
  { id: 'default-4', name: '清洁卫生间', color: '#8b5cf6', icon: '🚽', isDefault: true },
];

export const getWeekStartDate = (date: Date = new Date()): string => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
};

export const getWeekEndDate = (weekStartDate: string): string => {
  const d = new Date(weekStartDate);
  d.setDate(d.getDate() + 6);
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
};

export const createInitialSchedule = (): DaySchedule[] => {
  return Array.from({ length: 7 }, (_, index) => ({
    dayOfWeek: index,
    tasks: []
  }));
};

export const createInitialData = (): DutyData => ({
  members: [],
  taskTemplates: [...DEFAULT_TASK_TEMPLATES],
  schedule: createInitialSchedule(),
  leaveRecords: [],
  history: [],
  currentWeekStartDate: getWeekStartDate()
});

export const createMember = (name: string): Member => ({
  id: uuidv4(),
  name
});

export const createTaskTemplate = (name: string, color: string = '#6b7280', icon: string = '📋'): TaskTemplate => ({
  id: uuidv4(),
  name,
  color,
  icon,
  isDefault: false
});

export const createDutyTask = (memberId: string, memberName: string, task: string, taskTemplateId?: string): DutyTask => ({
  id: uuidv4(),
  memberId,
  memberName,
  task,
  taskTemplateId,
  completed: false
});

export const createLeaveRecord = (
  memberId: string,
  startDayOfWeek: number,
  endDayOfWeek: number,
  reason: string,
  weekStartDate: string
): LeaveRecord => ({
  id: uuidv4(),
  memberId,
  startDayOfWeek,
  endDayOfWeek,
  reason,
  weekStartDate
});

export const createHistoryWeek = (
  schedule: DaySchedule[],
  members: Member[],
  weekStartDate: string
): HistoryWeek => ({
  id: uuidv4(),
  weekStartDate,
  weekEndDate: getWeekEndDate(weekStartDate),
  schedule: JSON.parse(JSON.stringify(schedule)),
  members: JSON.parse(JSON.stringify(members)),
  createdAt: Date.now()
});
