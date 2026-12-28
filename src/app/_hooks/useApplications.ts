'use client';

import { useState, useEffect, useCallback } from 'react';
import { LocalStorageService, ApplicationReceipt } from '../_services/localStorageService';

export function useApplications() {
  const [applications, setApplications] = useState<ApplicationReceipt[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    const data = await LocalStorageService.getApplications();
    setApplications(data);
    setLoading(false);
  }, []);

  const addApplication = useCallback(async (position: string, files: string[]) => {
    const trackingReceipt = await LocalStorageService.commitApplication(position, files);
    setApplications(prev => [trackingReceipt, ...prev]);
    return trackingReceipt;
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  return {
    applications,
    loading,
    addApplication,
    refreshApplications: fetchApplications
  };
}