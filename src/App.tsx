import React from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { MemberManagement } from './components/MemberManagement';
import { DutySchedule } from './components/DutySchedule';
import { TodayDuty } from './components/TodayDuty';
import { Statistics } from './components/Statistics';
import { TaskTemplateManagement } from './components/TaskTemplateManagement';
import { generateSchedule, generateNextWeekSchedule } from './utils/schedule';
import { 
  Member, 
  TaskTemplate, 
  LeaveRecord, 
  HistoryWeek,
  createHistoryWeek
} from './types';
import './index.css';

const App: React.FC = () => {
  const { data, saveData } = useLocalStorage();
  const { 
    members, 
    taskTemplates, 
    schedule, 
    leaveRecords, 
    history,
    currentWeekStartDate 
  } = data;

  const handleAddMember = (member: Member) => {
    saveData({
      members: [...members, member]
    });
  };

  const handleEditMember = (id: string, name: string) => {
    const newMembers = members.map(m => 
      m.id === id ? { ...m, name } : m
    );
    
    const newSchedule = schedule.map(day => ({
      ...day,
      tasks: day.tasks.map(task => 
        task.memberId === id 
          ? { ...task, memberName: name }
          : task
      )
    }));
    
    saveData({
      members: newMembers,
      schedule: newSchedule
    });
  };

  const handleDeleteMember = (id: string) => {
    const newMembers = members.filter(m => m.id !== id);
    
    const newSchedule = schedule.map(day => ({
      ...day,
      tasks: day.tasks.filter(task => task.memberId !== id)
    }));
    
    const newLeaveRecords = leaveRecords.filter(r => r.memberId !== id);
    
    saveData({
      members: newMembers,
      schedule: newSchedule,
      leaveRecords: newLeaveRecords
    });
  };

  const handleAddLeave = (record: LeaveRecord) => {
    saveData({
      leaveRecords: [...leaveRecords, record]
    });
  };

  const handleRemoveLeave = (leaveId: string) => {
    saveData({
      leaveRecords: leaveRecords.filter(r => r.id !== leaveId)
    });
  };

  const handleAddTaskTemplate = (template: TaskTemplate) => {
    saveData({
      taskTemplates: [...taskTemplates, template]
    });
  };

  const handleEditTaskTemplate = (id: string, name: string, color: string, icon: string) => {
    const newTemplates = taskTemplates.map(t => 
      t.id === id ? { ...t, name, color, icon } : t
    );
    
    const newSchedule = schedule.map(day => ({
      ...day,
      tasks: day.tasks.map(task => {
        if (task.taskTemplateId === id) {
          return { ...task, task: name };
        }
        return task;
      })
    }));
    
    saveData({
      taskTemplates: newTemplates,
      schedule: newSchedule
    });
  };

  const handleDeleteTaskTemplate = (id: string) => {
    const newTemplates = taskTemplates.filter(t => t.id !== id);
    saveData({
      taskTemplates: newTemplates
    });
  };

  const handleGenerateSchedule = () => {
    const newSchedule = generateSchedule(
      members, 
      taskTemplates, 
      leaveRecords, 
      currentWeekStartDate
    );
    saveData({ schedule: newSchedule });
  };

  const handleGenerateNextWeek = () => {
    const hasScheduleData = schedule.some(day => day.tasks.length > 0);
    
    if (hasScheduleData) {
      const historyWeek = createHistoryWeek(schedule, members, currentWeekStartDate);
      
      const nextWeekDate = new Date(currentWeekStartDate);
      nextWeekDate.setDate(nextWeekDate.getDate() + 7);
      const nextWeekStartDate = nextWeekDate.toISOString();
      
      const newSchedule = generateNextWeekSchedule(
        schedule,
        members,
        taskTemplates,
        [],
        nextWeekStartDate
      );
      
      const maxHistoryCount = 10;
      const newHistory = [...history, historyWeek].slice(-maxHistoryCount);
      
      saveData({
        schedule: newSchedule,
        history: newHistory,
        currentWeekStartDate: nextWeekStartDate,
        leaveRecords: []
      });
    } else {
      handleGenerateSchedule();
    }
  };

  const handleRestoreHistoryWeek = (historyWeek: HistoryWeek) => {
    saveData({
      schedule: JSON.parse(JSON.stringify(historyWeek.schedule)),
      members: JSON.parse(JSON.stringify(historyWeek.members)),
      currentWeekStartDate: historyWeek.weekStartDate
    });
  };

  const handleUpdateSchedule = (newSchedule: typeof schedule) => {
    saveData({ schedule: newSchedule });
  };

  const handleToggleTaskComplete = (dayIndex: number, taskId: string) => {
    const newSchedule = schedule.map((day, idx) => {
      if (idx !== dayIndex) return day;
      
      return {
        ...day,
        tasks: day.tasks.map(task => 
          task.id === taskId 
            ? { ...task, completed: !task.completed }
            : task
        )
      };
    });
    
    saveData({ schedule: newSchedule });
  };

  return (
    <div className="container">
      <header className="header">
        <h1>🏠 宿舍值日表</h1>
        <p>轻松管理宿舍值日安排，公平轮换，自动排班</p>
      </header>
      
      <main className="content">
        <div className="left-column">
          <TodayDuty 
            schedule={schedule}
            taskTemplates={taskTemplates}
            onToggleTaskComplete={handleToggleTaskComplete}
          />
          <Statistics 
            members={members}
            schedule={schedule}
          />
        </div>
        
        <div className="right-column">
          <MemberManagement
            members={members}
            leaveRecords={leaveRecords}
            currentWeekStartDate={currentWeekStartDate}
            onAddMember={handleAddMember}
            onEditMember={handleEditMember}
            onDeleteMember={handleDeleteMember}
            onAddLeave={handleAddLeave}
            onRemoveLeave={handleRemoveLeave}
          />
          <TaskTemplateManagement
            taskTemplates={taskTemplates}
            onAddTemplate={handleAddTaskTemplate}
            onEditTemplate={handleEditTaskTemplate}
            onDeleteTemplate={handleDeleteTaskTemplate}
          />
          <DutySchedule
            schedule={schedule}
            members={members}
            taskTemplates={taskTemplates}
            history={history}
            onUpdateSchedule={handleUpdateSchedule}
            onGenerateSchedule={handleGenerateSchedule}
            onToggleTaskComplete={handleToggleTaskComplete}
            onGenerateNextWeek={handleGenerateNextWeek}
            onRestoreHistoryWeek={handleRestoreHistoryWeek}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
