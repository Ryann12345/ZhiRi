import React from 'react';
import { Member, DaySchedule } from '../types';

interface StatisticsProps {
  members: Member[];
  schedule: DaySchedule[];
}

export const Statistics: React.FC<StatisticsProps> = ({
  members,
  schedule
}) => {
  const stats = members.map(member => {
    let totalTasks = 0;
    let completedTasks = 0;
    
    schedule.forEach(day => {
      day.tasks.forEach(task => {
        if (task.memberId === member.id) {
          totalTasks++;
          if (task.completed) {
            completedTasks++;
          }
        }
      });
    });
    
    return {
      ...member,
      totalTasks,
      completedTasks
    };
  });

  const totalTasks = stats.reduce((sum, s) => sum + s.totalTasks, 0);
  const avgTasks = members.length > 0 ? totalTasks / members.length : 0;

  const hasData = members.length > 0 && totalTasks > 0;

  return (
    <div className="card">
      <h2 className="card-title">本周统计</h2>
      
      {!hasData ? (
        <div className="empty-state">
          <p>暂无统计数据</p>
          <p className="empty-state-hint">
            {members.length === 0 
              ? '请先添加宿舍成员' 
              : '请先生成值日安排'
            }
          </p>
        </div>
      ) : (
        <>
          <div className="stats-summary">
            <div className="stat-item">
              <span className="stat-label">总任务数</span>
              <span className="stat-value">{totalTasks}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">人均任务</span>
              <span className="stat-value">{avgTasks.toFixed(1)}</span>
            </div>
          </div>
          
          <div className="stats-table">
            <div className="stats-header">
              <span>成员</span>
              <span>任务数</span>
              <span>已完成</span>
              <span>完成率</span>
            </div>
            <div className="stats-body">
              {stats.map(stat => (
                <div key={stat.id} className="stats-row">
                  <span className="stat-name">{stat.name}</span>
                  <span className="stat-count">{stat.totalTasks}</span>
                  <span className="stat-completed">{stat.completedTasks}</span>
                  <span className="stat-rate">
                    {stat.totalTasks > 0 
                      ? `${Math.round((stat.completedTasks / stat.totalTasks) * 100)}%`
                      : '-'
                    }
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
