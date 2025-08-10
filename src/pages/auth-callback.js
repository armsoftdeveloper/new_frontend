import { useEffect } from 'react';
import { useRouter } from 'next/router';

const AuthCallback = () => {
  const router = useRouter();

  useEffect(() => {
    const { access_token, refresh_token } = router.query;
    
    if (access_token && refresh_token) {
      localStorage.setItem('access', access_token);
      localStorage.setItem('refresh', refresh_token);
      
      router.push('/me');
    } else {
      router.push('/signin?error=auth_failed');
    }
  }, [router.query]);

  return <div>Loading...</div>;
};

export default AuthCallback;