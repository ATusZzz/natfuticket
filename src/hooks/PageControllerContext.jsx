import { createContext, useContext } from 'react';

export const PageControllerContext = createContext(null);

export function usePageController() {
  const controller = useContext(PageControllerContext);
  if (!controller) throw new Error('PageControllerContext is missing');
  return controller;
}
