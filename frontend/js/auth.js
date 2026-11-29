const Auth = {
  getAccessToken: () => localStorage.getItem("access_token"),
  getRefreshToken: () => localStorage.getItem("refresh_token"),
  getUserEmail: () => localStorage.getItem("user_email"),

  saveSession(data) {
    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);
    if (data.user && data.user.email) {
      localStorage.setItem("user_email", data.user.email);
    }
  },

  clearSession() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_email");
  },

  async refreshSession() {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return false;

    const resp = await fetch("/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!resp.ok) {
      this.clearSession();
      return false;
    }

    const data = await resp.json();
    this.saveSession(data);
    return true;
  },

  async apiFetch(url, options = {}) {
    const token = this.getAccessToken();
    const headers = { ...(options.headers || {}) };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    let resp = await fetch(url, { ...options, headers });

    // Если access-токен протух — пробуем обновить через refresh
    if (resp.status === 401 && this.getRefreshToken()) {
      const refreshed = await this.refreshSession();
      if (refreshed) {
        headers["Authorization"] = `Bearer ${this.getAccessToken()}`;
        resp = await fetch(url, { ...options, headers });
      }
    }
    return resp;
  },

  async checkAuth() {
    if (!this.getAccessToken() && !this.getRefreshToken()) return null;
    const resp = await this.apiFetch("/api/auth/me");
    if (!resp.ok) {
      this.clearSession();
      return null;
    }
    const data = await resp.json();
    localStorage.setItem("user_email", data.user.email);
    return data.user;
  },

  async requireAuth() {
    const user = await this.checkAuth();
    if (!user) {
      window.location.href = "/index.html";
      return null;
    }
    return user;
  },

  async logout() {
    const refreshToken = this.getRefreshToken();
    if (refreshToken) {
      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
      } catch (_) {}
    }
    this.clearSession();
    window.location.href = "/index.html";
  },
};
