// Utility function untuk logout
export const handleLogout = (router: any) => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userId');
  localStorage.removeItem('userName');
  localStorage.removeItem('userRole');
  localStorage.removeItem('email');
  localStorage.removeItem('rememberMe');
  router.push('/login');
};
