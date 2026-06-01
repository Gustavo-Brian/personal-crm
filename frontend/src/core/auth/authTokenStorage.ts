const AUTH_TOKEN_KEY = 'personal-crm.auth-token';

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export const authTokenStorage = {
  getToken() {
    if (!canUseStorage()) {
      return null;
    }
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  },

  setToken(token: string) {
    if (canUseStorage()) {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
  },

  clearToken() {
    if (canUseStorage()) {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  },
};
