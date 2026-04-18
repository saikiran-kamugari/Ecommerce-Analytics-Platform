import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserAttribute,
} from 'amazon-cognito-identity-js';
import config from '../utils/config';

const AuthContext = createContext(null);

const userPool = config.cognito.userPoolId
  ? new CognitoUserPool({
      UserPoolId: config.cognito.userPoolId,
      ClientId: config.cognito.clientId,
    })
  : null;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check for existing session on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = useCallback(() => {
    if (!userPool) {
      // Dev mode — auto-authenticate
      if (config.isDev && !config.cognito.userPoolId) {
        setUser({ email: 'dev@localhost', name: 'Dev User' });
      }
      setLoading(false);
      return;
    }

    const cognitoUser = userPool.getCurrentUser();
    if (!cognitoUser) {
      setLoading(false);
      return;
    }

    cognitoUser.getSession((err, session) => {
      if (err || !session?.isValid()) {
        setUser(null);
        setLoading(false);
        return;
      }

      cognitoUser.getUserAttributes((err, attributes) => {
        if (err) {
          setUser({ email: cognitoUser.getUsername() });
        } else {
          const attrs = {};
          attributes.forEach((attr) => {
            attrs[attr.getName()] = attr.getValue();
          });
          setUser({
            email: attrs.email || cognitoUser.getUsername(),
            name: attrs.name || attrs.email || cognitoUser.getUsername(),
          });
        }
        setLoading(false);
      });
    });
  }, []);

  const getToken = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!userPool) {
        resolve('dev-token');
        return;
      }

      const cognitoUser = userPool.getCurrentUser();
      if (!cognitoUser) {
        reject(new Error('No user session'));
        return;
      }

      cognitoUser.getSession((err, session) => {
        if (err) reject(err);
        else resolve(session.getIdToken().getJwtToken());
      });
    });
  }, []);

  const signIn = useCallback(async (email, password) => {
    setError(null);

    if (!userPool) {
      setUser({ email, name: email.split('@')[0] });
      return;
    }

    return new Promise((resolve, reject) => {
      const cognitoUser = new CognitoUser({
        Username: email,
        Pool: userPool,
      });

      const authDetails = new AuthenticationDetails({
        Username: email,
        Password: password,
      });

      cognitoUser.authenticateUser(authDetails, {
        onSuccess: (session) => {
          cognitoUser.getUserAttributes((err, attributes) => {
            const attrs = {};
            if (attributes) {
              attributes.forEach((attr) => {
                attrs[attr.getName()] = attr.getValue();
              });
            }
            setUser({
              email: attrs.email || email,
              name: attrs.name || email.split('@')[0],
            });
            resolve(session);
          });
        },
        onFailure: (err) => {
          setError(err.message);
          reject(err);
        },
        newPasswordRequired: (userAttributes) => {
          setError('Password change required. Please contact support.');
          reject(new Error('New password required'));
        },
      });
    });
  }, []);

  const signUp = useCallback(async (email, password, name) => {
    setError(null);

    if (!userPool) {
      setUser({ email, name });
      return;
    }

    return new Promise((resolve, reject) => {
      const attributeList = [
        new CognitoUserAttribute({ Name: 'email', Value: email }),
        new CognitoUserAttribute({ Name: 'name', Value: name }),
      ];

      userPool.signUp(email, password, attributeList, null, (err, result) => {
        if (err) {
          setError(err.message);
          reject(err);
        } else {
          resolve(result);
        }
      });
    });
  }, []);

  const confirmSignUp = useCallback(async (email, code) => {
    setError(null);

    if (!userPool) return;

    return new Promise((resolve, reject) => {
      const cognitoUser = new CognitoUser({
        Username: email,
        Pool: userPool,
      });

      cognitoUser.confirmRegistration(code, true, (err, result) => {
        if (err) {
          setError(err.message);
          reject(err);
        } else {
          resolve(result);
        }
      });
    });
  }, []);

  const signOut = useCallback(() => {
    if (userPool) {
      const cognitoUser = userPool.getCurrentUser();
      if (cognitoUser) {
        cognitoUser.signOut();
      }
    }
    setUser(null);
  }, []);

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    signIn,
    signUp,
    confirmSignUp,
    signOut,
    getToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
