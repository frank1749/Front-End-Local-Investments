/** Represents a subscription or cancellation transaction */
export interface Transaction {
  id?: number;
  fundId: number;
  fundName: string;
  type: 'apertura' | 'cancelación';
  amount: number;
  date: string; // ISO 8601 datetime string
  notificationMethod: 'email' | 'sms';
}
