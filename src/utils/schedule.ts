import { 
  Member, 
  DaySchedule, 
  createDutyTask, 
  DAYS_OF_WEEK, 
  TaskTemplate,
  LeaveRecord,
  createInitialSchedule 
} from '../types';

export const generateSchedule = (
  members: Member[],
  taskTemplates: TaskTemplate[],
  leaveRecords: LeaveRecord[] = [],
  currentWeekStartDate: string = ''
): DaySchedule[] => {
  const schedule = createInitialSchedule();
  
  if (members.length === 0) {
    return schedule;
  }
  
  if (taskTemplates.length === 0) {
    return schedule;
  }
  
  const taskCount = taskTemplates.length;
  
  const isMemberOnLeave = (memberId: string, dayIndex: number): boolean => {
    return leaveRecords.some(record => 
      record.memberId === memberId &&
      record.weekStartDate === currentWeekStartDate &&
      dayIndex >= record.startDayOfWeek &&
      dayIndex <= record.endDayOfWeek
    );
  };
  
  const getAvailableMembers = (dayIndex: number): Member[] => {
    return members.filter(m => !isMemberOnLeave(m.id, dayIndex));
  };
  
  const lastMemberAssignment: Record<string, string> = {};
  const memberTaskCount: Record<string, number> = {};
  members.forEach(m => memberTaskCount[m.id] = 0);
  
  for (let dayIndex = 0; dayIndex < DAYS_OF_WEEK.length; dayIndex++) {
    const dayTasks: DaySchedule['tasks'] = [];
    const availableMembers = getAvailableMembers(dayIndex);
    
    if (availableMembers.length === 0) {
      schedule[dayIndex].tasks = dayTasks;
      continue;
    }
    
    const tasksPerDay = Math.min(taskCount, availableMembers.length);
    
    for (let taskIndex = 0; taskIndex < tasksPerDay; taskIndex++) {
      const taskTemplate = taskTemplates[taskIndex % taskCount];
      
      let bestMember: Member | null = null;
      let minTaskCount = Infinity;
      
      for (const member of availableMembers) {
        const lastTask = lastMemberAssignment[`${member.id}-${dayIndex - 1}`];
        
        if (lastTask === taskTemplate.id && availableMembers.length > 1) {
          continue;
        }
        
        if (memberTaskCount[member.id] < minTaskCount) {
          minTaskCount = memberTaskCount[member.id];
          bestMember = member;
        } else if (memberTaskCount[member.id] === minTaskCount && bestMember) {
          const bestMemberLastTask = lastMemberAssignment[`${bestMember.id}-${dayIndex - 1}`];
          const currentMemberLastTask = lastMemberAssignment[`${member.id}-${dayIndex - 1}`];
          
          if (bestMemberLastTask === taskTemplate.id && currentMemberLastTask !== taskTemplate.id) {
            bestMember = member;
          }
        }
      }
      
      if (!bestMember && availableMembers.length > 0) {
        bestMember = availableMembers.reduce((a, b) => 
          memberTaskCount[a.id] <= memberTaskCount[b.id] ? a : b
        );
      }
      
      if (bestMember) {
        dayTasks.push(
          createDutyTask(
            bestMember.id, 
            bestMember.name, 
            taskTemplate.name,
            taskTemplate.id
          )
        );
        
        lastMemberAssignment[`${bestMember.id}-${dayIndex}`] = taskTemplate.id;
        memberTaskCount[bestMember.id]++;
      }
    }
    
    schedule[dayIndex].tasks = dayTasks;
  }
  
  return schedule;
};

export const rotateSchedule = (
  currentSchedule: DaySchedule[],
  members: Member[],
  taskTemplates: TaskTemplate[],
  leaveRecords: LeaveRecord[] = [],
  currentWeekStartDate: string = ''
): DaySchedule[] => {
  if (members.length === 0) {
    return currentSchedule;
  }
  
  return generateSchedule(members, taskTemplates, leaveRecords, currentWeekStartDate);
};

export const generateNextWeekSchedule = (
  _currentSchedule: DaySchedule[],
  members: Member[],
  taskTemplates: TaskTemplate[],
  leaveRecords: LeaveRecord[] = [],
  nextWeekStartDate: string = ''
): DaySchedule[] => {
  return generateSchedule(members, taskTemplates, leaveRecords, nextWeekStartDate);
};
