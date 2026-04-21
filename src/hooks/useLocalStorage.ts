import { useState, useEffect, useCallback } from 'react';
import { DutyData, createInitialData } from '../types';

const STORAGE_KEY = 'dorm-duty-schedule';

export const useLocalStorage = () => {
  const [data, setData] = useState<DutyData>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : createInitialData();
    } catch {
      return createInitialData();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }, [data]);

  const saveData = useCallback((newData: Partial<DutyData>) => {
    setData(prev => ({
      ...prev,
      ...newData
    }));
  }, []);

  const resetData = useCallback(() => {
    setData(createInitialData());
  }, []);

  return {
    data,
    saveData,
    resetData
  };
};
