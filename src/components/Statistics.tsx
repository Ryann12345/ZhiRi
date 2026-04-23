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
    
    const completionRate = totalTasks > 0 
      ? Math.round((completedTasks / totalTasks) * 100) 
      : 0;
    
    return {
      ...member,
      totalTasks,
      completedTasks,
      completionRate
    };
  }).sort((a, b) => b.completionRate - a.completionRate);

  const totalTasks = stats.reduce((sum, s) => sum + s.totalTasks, 0);
  const totalCompleted = stats.reduce((sum, s) => sum + s.completedTasks, 0);
  const avgTasks = members.length > 0 ? totalTasks / members.length : 0;
  const overallRate = totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0;

  const hasData = members.length > 0 && totalTasks > 0;

  const getRateBadgeClass = (rate: number, total: number) => {
    if (total === 0) return 'zero';
    if (rate < 50) return 'low';
    return '';
  };

  return (
    <div className="card fade-in">
      <div className="card-header">
        <h2 className="card-title">
          <span>📊</span>
          本周统计
        </h2>
        {hasData && (
          <span className={`badge ${overallRate === 100 ? 'badge-success' : 'badge-info'}`}>
            整体完成率 {overallRate}%
          </span>
        )}
      </div>
      
      {!hasData ? (
        <div className="empty-state">
          <p>📊 暂无统计数据</p>
          <p className="empty-state-hint">
            {members.length === 0 
              ? '请先添加宿舍成员' 
              : '请先生成值日安排'
            }
          </p>
        </div>
      ) : (
        <>
          <div className="stats-cards">
            <div className="stat-card primary">
              <div className="stat-icon">📋</div>
              <span className="stat-label">总任务数</span>
              <span className="stat-value">{totalTasks}</span>
            </div>
            <div className="stat-card success">
              <div className="stat-icon">✅</div>
              <span className="stat-label">已完成</span>
              <span className="stat-value">{totalCompleted}</span>
            </div>
            <div className="stat-card info">
              <div className="stat-icon">👥</div>
              <span className="stat-label">人均任务</span>
              <span className="stat-value">{avgTasks.toFixed(1)}</span>
            </div>
            <div className="stat-card warning">
              <div className="stat-icon">⏳</div>
              <span className="stat-label">待完成</span>
              <span className="stat-value">{totalTasks - totalCompleted}</span>
            </div>
          </div>
          
          <div style={{ marginBottom: '12px' }}>
            <span style={{ 
              fontSize: '0.875rem', 
              fontWeight: 600, 
              color: 'var(--text-primary)' 
            }}>
              成员完成情况
            </span>
          </div>
          
          <div className="member-stats-list">
            {stats.map((stat, index) => {
              const progressPercent = stat.totalTasks > 0 
                ? (stat.completedTasks / stat.totalTasks) * 100 
                : 0;
              
              return (
                <div key={stat.id} className="member-stat-item fade-in">
                  <div className="member-stat-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div className="member-avatar" style={{ 
                        width: '28px', 
                        height: '28px', 
                        fontSize: '0.75rem',
                        background: index === 0 
                          ? 'linear-gradient(135deg, #fbbf24, #f59e0b)' 
                          : index === 1 
                            ? 'linear-gradient(135deg, #9ca3af, #6b7280)'
                            : index === 2
                              ? 'linear-gradient(135deg, #cd7f32, #b8860b)'
                              : 'linear-gradient(135deg, var(--primary-color), #a855f7)'
                      }}>
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : stat.name.charAt(0)}
                      </div>
                      <span className="member-stat-name">{stat.name}</span>
                    </div>
                    <span className={`member-stat-rate ${getRateBadgeClass(stat.completionRate, stat.totalTasks)}`}>
                      {stat.totalTasks > 0 ? `${stat.completionRate}%` : '-'}
                    </span>
                  </div>
                  <div className="member-stat-progress">
                    <span>已完成 {stat.completedTasks} / {stat.totalTasks}</span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {stat.totalTasks > 0 && stat.completedTasks < stat.totalTasks 
                        ? `剩余 ${stat.totalTasks - stat.completedTasks} 项`
                        : stat.totalTasks === 0 
                          ? '暂无任务'
                          : '全部完成!'}
                    </span>
                  </div>
                  <div className="member-stat-bar">
                    <div 
                      className={`member-stat-bar-fill ${stat.completedTasks === stat.totalTasks && stat.totalTasks > 0 ? 'completed' : ''}`}
                      style={{ width: `${stat.totalTasks > 0 ? progressPercent : 0}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
