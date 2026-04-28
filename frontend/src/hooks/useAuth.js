import { useSelector, useDispatch } from 'react-redux';
import { loginUser, registerUser, googleLogin, logoutUser, getMe } from '../redux/slices/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, accessToken, isAuthenticated, isLoading, error, isInitialized } = useSelector(s => s.auth);

  const login = (credentials) => dispatch(loginUser(credentials));
  const register = (data) => dispatch(registerUser(data));
  const loginWithGoogle = (idToken) => dispatch(googleLogin(idToken));
  const logout = () => dispatch(logoutUser());
  const fetchMe = () => dispatch(getMe());

  return { user, accessToken, isAuthenticated, isLoading, error, isInitialized, login, register, loginWithGoogle, logout, fetchMe };
};
