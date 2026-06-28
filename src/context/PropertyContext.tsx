import React, { createContext, useContext, useState, useCallback } from 'react';
import type { Property, Role } from '../types';

interface PropertyContextValue {
  activeProperty: Property | null;
  activeRole: Role | null;
  setActiveContext: (property: Property, role: Role) => void;
  updateRole: (role: Role) => void;
  clearContext: () => void;
}

const PropertyContext = createContext<PropertyContextValue | null>(null);

export function PropertyProvider({ children }: { children: React.ReactNode }) {
  const [activeProperty, setActiveProperty] = useState<Property | null>(null);
  const [activeRole, setActiveRole] = useState<Role | null>(null);

  const setActiveContext = useCallback((property: Property, role: Role) => {
    setActiveProperty(property);
    setActiveRole(role);
  }, []);

  const updateRole = useCallback((role: Role) => {
    setActiveRole(role);
  }, []);

  const clearContext = useCallback(() => {
    setActiveProperty(null);
    setActiveRole(null);
  }, []);

  return (
    <PropertyContext.Provider value={{ activeProperty, activeRole, setActiveContext, updateRole, clearContext }}>
      {children}
    </PropertyContext.Provider>
  );
}

export function usePropertyContext(): PropertyContextValue {
  const ctx = useContext(PropertyContext);
  if (!ctx) throw new Error('usePropertyContext must be used inside PropertyProvider');
  return ctx;
}
