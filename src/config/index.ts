import Config from 'react-native-config';

export const config = {
  apiUrlGHRIS: Config.SERVER_URL_API,
  emailFrom: Config.REACT_APP_EMAIL_FROM,
  debug: Config.DEBUG,
  
  apiTimeout: 10000,
  uploadTimeout: 60000,
  reportTimeout: 30000,
};