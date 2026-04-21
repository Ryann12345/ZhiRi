import { v4 as uuidv4 } from 'uuid';

export interface Member {
  id: string;
  name: string;
}

export interface DutyTask {
  id: string;
  memberId: string;
  memberName: string;
  task: string;
  completed: boolean;
}

export interface DaySchedule {
  dayOfWeek: number;
  tasks: DutyTask[];
}

export interface DutyData {
  members: Member[];
  schedule: DaySchedule[];
}

export const DAYS_OF_WEEK = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

export const DEFAULT_TASKS = ['打扫地面', '倒垃圾', '整理桌面', '清洁卫生间'];

export const createInitialSchedule = (): DaySchedule[] => {
  return Array.from({ length: 7 }, (_, index) => ({
    dayOfWeek: index,
    tasks: []
  }));
};

export const createInitialData = (): DutyData => ({
  members: [],
  schedule: createInitialSchedule()
});

export const createMember = (name: string): Member => ({
  id: uuidv4(),
  name
});

export const createDutyTask = (memberId: string, memberName: string, task: string): DutyTask => ({
  id: uuidv4(),
  memberId,
  memberName,
  task,
  completed: false
});
