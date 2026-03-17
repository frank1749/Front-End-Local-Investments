/** Represents the single user's portfolio state */
export interface User {
  id: number;
  balance: number;
  notificationMethod: 'email' | 'sms';
}
