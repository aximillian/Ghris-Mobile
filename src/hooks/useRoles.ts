import { useEffect, useState } from 'react';
import axios from 'axios';
import { config } from '../config';
import { URL_LIST_ROLE } from '../services/UrlPathConstant';

export function useRoles() {
  const [roles, setRoles] = useState<{ RoleName: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    const url = `${config.apiUrlGHRIS}${URL_LIST_ROLE}`;
    // console.log('ROLE URL:', url);
    axios
      .post(url, { timeout: config.apiTimeout })
      .then(res => {
        console.log('ROLE RESPONSE:', res.data);
        if (mounted) {
          setRoles(res.data?.data?.roles || []);
          setError(null);
        }
      })
      .catch(err => {
        // console.log('ROLE ERROR:', err);
        if (mounted) {
          setRoles([]);
          setError('Gagal memuat daftar jabatan');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return { roles, loading, error };
}