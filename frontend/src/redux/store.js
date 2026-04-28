import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import weddingReducer from './slices/weddingSlice';
import vendorReducer from './slices/vendorSlice';
import taskReducer from './slices/taskSlice';
import guestReducer from './slices/guestSlice';
import expenseReducer from './slices/expenseSlice';
import bookingReducer from './slices/bookingSlice';
import chatReducer from './slices/chatSlice';
import notificationReducer from './slices/notificationSlice';
import uiReducer from './slices/uiSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    wedding: weddingReducer,
    vendor: vendorReducer,
    task: taskReducer,
    guest: guestReducer,
    expense: expenseReducer,
    booking: bookingReducer,
    chat: chatReducer,
    notification: notificationReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

export default store;
