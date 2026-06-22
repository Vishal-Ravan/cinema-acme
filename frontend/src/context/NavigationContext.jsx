import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const NavigationContext = createContext(null);

export function NavigationProvider({ children }) {
  const { currentUser } = useAuth();
  const [currentPath, setCurrentPath] = useState('login');
  const [params, setParams] = useState({});
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash || '#/';
      const cleanHash = hash.replace('#', '');
      const [pathPart, queryPart] = cleanHash.split('?');
      
      const path = pathPart.replace(/^\//, '') || getDefaultPathForUser();
      
      const queryParams = {};
      if (queryPart) {
        queryPart.split('&').forEach(param => {
          const [key, val] = param.split('=');
          queryParams[key] = decodeURIComponent(val);
        });
      }

      setCurrentPath(path);
      setParams(queryParams);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentUser]);

  const getDefaultPathForUser = () => {
    if (!currentUser) return 'login';
    if (currentUser.role === 'admin') return 'admin-dashboard';
    if (currentUser.role === 'tl') return 'tl-dashboard';
    return 'ops-dashboard';
  };

  const navigate = (path, newParams = {}) => {
    setHistory(prev => [...prev, { path: currentPath, params }]);
    
    let hashUrl = `#/${path}`;
    const keys = Object.keys(newParams);
    if (keys.length > 0) {
      const queryStr = keys.map(k => `${k}=${encodeURIComponent(newParams[k])}`).join('&');
      hashUrl += `?${queryStr}`;
    }
    
    window.location.hash = hashUrl;
  };

  const goBack = () => {
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setHistory(prevHistory => prevHistory.slice(0, -1));
      navigate(prev.path, prev.params);
    } else {
      navigate(getDefaultPathForUser());
    }
  };

  useEffect(() => {
    if (!currentUser && currentPath !== 'login') {
      navigate('login');
    } else if (currentUser && currentPath === 'login') {
      navigate(getDefaultPathForUser());
    }
  }, [currentUser, currentPath]);

  return (
    <NavigationContext.Provider value={{
      currentPath,
      params,
      navigate,
      goBack,
      getDefaultPathForUser
    }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigate() {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigate must be used within a NavigationProvider');
  }
  return context;
}
