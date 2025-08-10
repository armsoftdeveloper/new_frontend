import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const CLIENT_URL = process.env.NEXT_PUBLIC_CLIENT_URL || 'http://localhost:3000';

export default function GithubCallback() {
  const router = useRouter();
  const [msg, setMsg] = useState('Processing GitHub login...');

  useEffect(() => {
    if (!router.isReady) return;

    const run = async () => {
      const { code, state, error, error_description } = router.query;

      // 1) Ошибка от GitHub на этапе авторизации
      if (error) {
        setMsg(`GitHub auth error: ${error_description || error}`);
        return;
      }

      if (!code) {
        setMsg('Missing authorization code.');
        return;
      }

      // 2) Проверяем CSRF state
      const expected = sessionStorage.getItem('oauth_state');
      if (!state || !expected || state !== expected) {
        setMsg('State mismatch. Please try again.');
        return;
      }

      try {
        // 3) Обмен кода на JWT у нашего бэка
        const redirect_uri = `http://ec2-54-92-150-94.compute-1.amazonaws.com/oauth/github/callback`;
        const res = await fetch(`http://ec2-54-92-150-94.compute-1.amazonaws.com/api/users/github/login/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, redirect_uri }),
        });

        if (!res.ok) {
          const text = await res.text();
          setMsg(`Social login failed: ${text}`);
          return;
        }

        const data = await res.json();

        if (data.access && data.refresh) {
          localStorage.setItem('access', data.access);
          localStorage.setItem('refresh', data.refresh);
          sessionStorage.removeItem('oauth_state');
          setMsg('Success! Redirecting to your account...');
          router.replace('/me');
        } else {
          setMsg('Unexpected response from server.');
        }
      } catch (e) {
        console.error(e);
        setMsg('Network or server error during social login.');
      }
    };

    run();
  }, [router.isReady, router.query, router]);

  return (
    <div style={{ padding: 24 }}>
      <p>{msg}</p>
    </div>
  );
}
