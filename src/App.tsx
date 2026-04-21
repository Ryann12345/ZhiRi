import React from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { MemberManagement } from './components/MemberManagement';
import { DutySchedule } from './components/DutySchedule';
import { TodayDuty } from './components/TodayDuty';
import { Statistics } from './components/Statistics';
import { generateSchedule } from './utils/schedule';
import { Member } from './types';
import './index.css';

const App: React.FC = () => {
  const { data, saveData } = useLocalStorage();
  const { members, schedule } = data;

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
    
    saveData({
      members: newMembers,
      schedule: newSchedule
    });
  };

  const handleGenerateSchedule = () => {
    const newSchedule = generateSchedule(members);
    saveData({ schedule: newSchedule });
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
        <h1>宿舍值日表</h1>
        <p>轻松管理宿舍值日安排，公平轮换，自动排班</p>
      </header>
      
      <main className="content">
        <div className="left-column">
          <TodayDuty 
            schedule={schedule}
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
            onAddMember={handleAddMember}
            onEditMember={handleEditMember}
            onDeleteMember={handleDeleteMember}
          />
          <DutySchedule
            schedule={schedule}
            members={members}
            onUpdateSchedule={handleUpdateSchedule}
            onGenerateSchedule={handleGenerateSchedule}
            onToggleTaskComplete={handleToggleTaskComplete}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
