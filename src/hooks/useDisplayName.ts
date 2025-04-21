import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export const useDisplayName = () => {
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [userImage , setUserImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setDisplayName(user?.displayName || null);
      setUserImage(user?.photoURL || null)
      setLoading(false);
      console.log(user?.displayName);
    });

    // Cleanup subscription
    return () => unsubscribe();
  }, []);

  return { displayName, loading,userImage };
}; 