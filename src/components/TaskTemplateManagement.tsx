import React, { useState } from 'react';
import { TaskTemplate, createTaskTemplate } from '../types';

interface TaskTemplateManagementProps {
  taskTemplates: TaskTemplate[];
  onAddTemplate: (template: TaskTemplate) => void;
  onEditTemplate: (id: string, name: string, color: string, icon: string) => void;
  onDeleteTemplate: (id: string) => void;
}

const COLOR_OPTIONS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16',
  '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
  '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
  '#ec4899', '#f43f5e', '#64748b'
];

const ICON_OPTIONS = [
  '🧹', '🗑️', '📚', '🚽', '🧽', '🧼', '🪟', '🚰',
  '🧺', '🫧', '🧴', '💧', '🌪️', '🔥', '💨', '☀️'
];

export const TaskTemplateManagement: React.FC<TaskTemplateManagementProps> = ({
  taskTemplates,
  onAddTemplate,
  onEditTemplate,
  onDeleteTemplate
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TaskTemplate | null>(null);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [selectedColor, setSelectedColor] = useState('#6366f1');
  const [selectedIcon, setSelectedIcon] = useState('📋');

  const openAddModal = () => {
    setEditingTemplate(null);
    setNewTemplateName('');
    setSelectedColor('#6366f1');
    setSelectedIcon('📋');
    setShowModal(true);
  };

  const openEditModal = (template: TaskTemplate) => {
    setEditingTemplate(template);
    setNewTemplateName(template.name);
    setSelectedColor(template.color);
    setSelectedIcon(template.icon);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!newTemplateName.trim()) return;
    
    if (editingTemplate) {
      onEditTemplate(editingTemplate.id, newTemplateName.trim(), selectedColor, selectedIcon);
    } else {
      const template = createTaskTemplate(newTemplateName.trim(), selectedColor, selectedIcon);
      onAddTemplate(template);
    }
    
    setShowModal(false);
  };

  return (
    <div className="card fade-in">
      <div className="card-header">
        <h2 className="card-title">
          <span>📝</span>
          任务模板管理
        </h2>
        <button onClick={openAddModal} className="btn btn-primary btn-sm">
          <span>+</span> 新建模板
        </button>
      </div>

      <div className="task-template-list">
        {taskTemplates.map((template) => (
          <div 
            key={template.id} 
            className="task-template-item"
            style={{
              borderLeftWidth: '3px',
              borderLeftStyle: 'solid',
              borderLeftColor: template.color
            }}
          >
            <span className="task-template-icon" style={{ fontSize: '1rem' }}>
              {template.icon}
            </span>
            <span 
              className="task-template-color" 
              style={{ backgroundColor: template.color }}
            ></span>
            <span className="task-template-name">{template.name}</span>
            {template.isDefault ? (
              <span className="badge badge-info" style={{ fontSize: '0.6875rem', marginLeft: 'auto' }}>
                默认
              </span>
            ) : (
              <div style={{ marginLeft: 'auto', display: 'flex', gap: '4px' }}>
                <button
                  onClick={() => openEditModal(template)}
                  className="btn btn-secondary btn-sm"
                >
                  编辑
                </button>
                <button
                  onClick={() => onDeleteTemplate(template.id)}
                  className="btn btn-danger btn-sm"
                >
                  删除
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {taskTemplates.length === 0 && (
        <div className="empty-state">
          <p>📝 暂无任务模板</p>
          <p className="empty-state-hint">点击"新建模板"添加任务类型</p>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal fade-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingTemplate ? '编辑任务模板' : '新建任务模板'}
              </h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">任务名称</label>
                <input
                  type="text"
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  placeholder="例如：打扫阳台"
                  className="input"
                  autoFocus
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">选择图标</label>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(8, 1fr)', 
                  gap: '6px' 
                }}>
                  {ICON_OPTIONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setSelectedIcon(icon)}
                      style={{
                        padding: '8px',
                        fontSize: '1.25rem',
                        borderRadius: '6px',
                        border: selectedIcon === icon 
                          ? '2px solid var(--primary-color)' 
                          : '2px solid var(--border-color)',
                        background: selectedIcon === icon 
                          ? 'var(--primary-light)' 
                          : 'var(--card-background)',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="form-group">
                <label className="form-label">选择颜色</label>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(6, 1fr)', 
                  gap: '8px' 
                }}>
                  {COLOR_OPTIONS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '6px',
                        background: color,
                        border: selectedColor === color 
                          ? '3px solid var(--text-primary)' 
                          : '3px solid transparent',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        boxShadow: selectedColor === color 
                          ? '0 0 0 2px white, 0 2px 8px rgba(0,0,0,0.2)' 
                          : 'none'
                      }}
                    />
                  ))}
                </div>
              </div>
              
              <div className="form-group">
                <label className="form-label">预览效果</label>
                <div 
                  style={{
                    padding: '12px 16px',
                    background: 'var(--border-light)',
                    borderRadius: 'var(--radius)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <span style={{ fontSize: '1.25rem' }}>{selectedIcon}</span>
                  <span 
                    style={{ 
                      width: '8px', 
                      height: '8px', 
                      borderRadius: '50%', 
                      backgroundColor: selectedColor 
                    }}
                  ></span>
                  <span style={{ fontWeight: 500 }}>
                    {newTemplateName || '任务名称'}
                  </span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowModal(false)} 
                className="btn btn-secondary"
              >
                取消
              </button>
              <button 
                onClick={handleSave} 
                className="btn btn-primary"
                disabled={!newTemplateName.trim()}
              >
                {editingTemplate ? '保存修改' : '创建模板'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
