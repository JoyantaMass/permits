
export interface INotificationListRequest {
  first: number;
  rows: number;
  logged_in_user_id: string;
}

export interface IRows {
  id: number;
  title: string;
  body: string;
  time: string;
}

export interface INotificationListResponse {
  count: number;
  rows: IRows[];
}

export interface INotificationDeleteRequest {
  id: number;
  logged_in_user_id: string;
}
