const config = {
  api: {
    endpoint: import.meta.env.VITE_API_ENDPOINT || 'http://localhost:3001',
  },
  cognito: {
    userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID || '',
    clientId: import.meta.env.VITE_COGNITO_CLIENT_ID || '',
    region: import.meta.env.VITE_REGION || 'us-east-1',
  },
  isDev: import.meta.env.DEV,
};

export default config;
