import { useContext } from 'react';
import { AuthContext } from './authContextCore';

export default function useAuth() {
  return useContext(AuthContext);
}
