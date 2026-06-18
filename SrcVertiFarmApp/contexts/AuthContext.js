import React, { createContext, useContext, useState, useEffect } from 'react';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [autoMode, setAutoModeState] = useState(true); // default true
  const [minThresholds, setMinThresholds] = useState({}); // { [towerKey]: number }
  const [maxThresholds, setMaxThresholds] = useState({}); // { [towerKey]: number }
  const [firestoreError, setFirestoreError] = useState(null);

  const signup = async (email, password, name) => {
    try {
      const userCredential = await auth().createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;
      
      // Update display name
      await user.updateProfile({
        displayName: name
      });

      // Create all required metadata fields at signup
      await firestore().collection('users').doc(user.uid).set({
        email,
        name,
        role: 'user',
        towers: [], // always present, even if empty
        preferences: {
          language: 'en',
          units: 'metric'
        },
        autoMode: true, // always present
        created_at: firestore.FieldValue.serverTimestamp()
      });

      setAutoModeState(true);
      setMinThresholds({});
      setMaxThresholds({});
      setFirestoreError(null);
      return user;
    } catch (error) {
      setFirestoreError(error?.message || 'Failed to connect to Firestore');
      throw error;
    }
  };

  const login = async (email, password) => {
    try {
      const userCredential = await auth().signInWithEmailAndPassword(email, password);
      const userDoc = await firestore().collection('users').doc(userCredential.user.uid).get();
      const userData = userDoc.data();
      // Only keep numeric values for thresholds
      const cleanMin = {};
      const cleanMax = {};
      if (userData?.minThresholds) {
        Object.entries(userData.minThresholds).forEach(([k, v]) => {
          if (typeof v === 'number') cleanMin[k] = v;
        });
      }
      if (userData?.maxThresholds) {
        Object.entries(userData.maxThresholds).forEach(([k, v]) => {
          if (typeof v === 'number') cleanMax[k] = v;
        });
      }
      setAutoModeState(userData?.autoMode ?? true);
      setMinThresholds(cleanMin);
      setMaxThresholds(cleanMax);
      setFirestoreError(null);
      return userCredential.user;
    } catch (error) {
      setFirestoreError(error?.message || 'Failed to connect to Firestore');
      throw error;
    }
  };

  const logout = async () => {
    try {
      await auth().signOut();
      await AsyncStorage.removeItem('user');
      setFirestoreError(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const resetPassword = async (email) => {
    try {
      await auth().sendPasswordResetEmail(email);
      setFirestoreError(null);
    } catch (error) {
      setFirestoreError(error?.message || 'Failed to connect to Firestore');
      throw error;
    }
  };

  const updateProfile = async (updates) => {
    try {
      const user = auth().currentUser;
      if (user) {
        await user.updateProfile(updates);
        await firestore().collection('users').doc(user.uid).update(updates);
      }
      setFirestoreError(null);
    } catch (error) {
      setFirestoreError(error?.message || 'Failed to connect to Firestore');
      throw error;
    }
  };

  // Update autoMode in Firestore and context
  const setAutoMode = async (value) => {
    const user = auth().currentUser;
    if (user) {
      await firestore().collection('users').doc(user.uid).update({ autoMode: value });
      setAutoModeState(value);
      setFirestoreError(null);
    }
  };

  // Update thresholds in Firestore and context
  const setThresholdsInMeta = async (towerKey, min, max) => {
    if (towerKey === 'default') return; // Do not store a 'default' key in Firestore
    const user = auth().currentUser;
    if (user) {
      // Update in Firestore
      const userRef = firestore().collection('users').doc(user.uid);
      await userRef.set({
        minThresholds: { [towerKey]: min },
        maxThresholds: { [towerKey]: max }
      }, { merge: true });
      // Update in context
      setMinThresholds(prev => ({ ...prev, [towerKey]: min }));
      setMaxThresholds(prev => ({ ...prev, [towerKey]: max }));
      setFirestoreError(null);
    }
  };

  useEffect(() => {
    try {
      // Check if Firebase is available
      if (!auth || !firestore) {
        console.error('Firebase services not available');
        setLoading(false);
        return;
      }

      const unsubscribe = auth().onAuthStateChanged(async (user) => {
        if (user) {
          // Get additional user data from Firestore
          try {
            const userDoc = await firestore().collection('users').doc(user.uid).get();
            const userData = userDoc.data();
            setCurrentUser({ ...user, ...userData });
            setAutoModeState(userData?.autoMode ?? true);
            // Only keep numeric values for thresholds
            const cleanMin = {};
            const cleanMax = {};
            if (userData?.minThresholds) {
              Object.entries(userData.minThresholds).forEach(([k, v]) => {
                if (typeof v === 'number') cleanMin[k] = v;
              });
            }
            if (userData?.maxThresholds) {
              Object.entries(userData.maxThresholds).forEach(([k, v]) => {
                if (typeof v === 'number') cleanMax[k] = v;
              });
            }
            setMinThresholds(cleanMin);
            setMaxThresholds(cleanMax);
            await AsyncStorage.setItem('user', JSON.stringify({ ...user, ...userData }));
          } catch (error) {
            console.error('Error fetching user data:', error);
            setCurrentUser(user);
            setAutoModeState(true);
            setMinThresholds({});
            setMaxThresholds({});
          }
        } else {
          setCurrentUser(null);
          setAutoModeState(true);
          setMinThresholds({});
          setMaxThresholds({});
          await AsyncStorage.removeItem('user');
        }
        setLoading(false);
      });

      return unsubscribe;
    } catch (error) {
      console.error('Auth state listener error:', error);
      setLoading(false);
    }
  }, []);

  const value = {
    currentUser,
    signup,
    login,
    logout,
    resetPassword,
    updateProfile,
    loading,
    autoMode,
    setAutoMode,
    minThresholds,
    maxThresholds,
    setThresholdsInMeta,
    firestoreError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 