import { useEffect } from 'react';
import { SITE_NAME } from './site';

export const useTitle = (page?: string) => {
  useEffect(() => {
    document.title = page ? `${page} | ${SITE_NAME}` : SITE_NAME;
  }, [page]);
};
