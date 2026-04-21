import { Member, DaySchedule, createDutyTask, DAYS_OF_WEEK, DEFAULT_TASKS, createInitialSchedule } from '../types';

export const generateSchedule = (
  members: Member[],
  tasks: string[] = DEFAULT_TASKS
): DaySchedule[] => {
  const schedule = createInitialSchedule();
  
  if (members.length === 0) {
    return schedule;
  }
  
  const memberCount = members.length;
  const taskCount = tasks.length;
  
  for (let dayIndex = 0; dayIndex < DAYS_OF_WEEK.length; dayIndex++) {
    const dayTasks: DaySchedule['tasks'] = [];
    
    const tasksPerDay = Math.min(taskCount, memberCount);
    
    for (let taskIndex = 0; taskIndex < tasksPerDay; taskIndex++) {
      const memberIndex = (dayIndex + taskIndex) % memberCount;
      const member = members[memberIndex];
      
      dayTasks.push(
        createDutyTask(member.id, member.name, tasks[taskIndex % tasks.length])
      );
    }
    
    schedule[dayIndex].tasks = dayTasks;
  }
  
  return schedule;
};

export const rotateSchedule = (
  currentSchedule: DaySchedule[],
  members: Member[]
): DaySchedule[] => {
  if (members.length === 0) {
    return currentSchedule;
  }
  
  const newSchedule = currentSchedule.map(day => ({
    ...day,
    tasks: day.tasks.map(task => ({ ...task }))
  }));
  
  const memberNames = members.map(m => m.name);
  const memberIds = members.map(m => m.id);
  
  for (let dayIndex = 0; dayIndex < newSchedule.length; dayIndex++) {
    for (let taskIndex = 0; taskIndex < newSchedule[dayIndex].tasks.length; taskIndex++) {
      const currentMemberName = newSchedule[dayIndex].tasks[taskIndex].memberName;
      const currentIndex = memberNames.indexOf(currentMemberName);
      
      if (currentIndex !== -1) {
        const nextIndex = (currentIndex + 1) % members.length;
        newSchedule[dayIndex].tasks[taskIndex].memberId = memberIds[nextIndex];
        newSchedule[dayIndex].tasks[taskIndex].memberName = memberNames[nextIndex];
      }
    }
  }
  
  return newSchedule;
};
