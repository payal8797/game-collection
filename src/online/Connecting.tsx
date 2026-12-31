import { useEffect, useState } from 'react';

const SLOW_MS = 8000;

const Connecting = () => {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(timer);
  }, []);
  return <p role="status">{slow ? 'Still connecting. Check your internet connection.' : 'Connecting…'}</p>;
};

export default Connecting;
