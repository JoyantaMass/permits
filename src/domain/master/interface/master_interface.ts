
export interface IColorAddEditControllerRequest {
  color_id: number;
  color_name: string;
  hex_code: string;
  status: number;
  user_id: string;
}

export interface IColorAddEditDBRequest {
  color_name: string;
  hex_code: string;
  status: number;
  created_by?: string;
  modified_by?: string;
  updated_at?: number;
}

export interface IColorAddEditResponse {
  color_id: number;
  created_at: string;
  updated_at: string;
}

export interface IColorListControllerRequest {
  first: number;
  rows: number;
  status?: number | string;
  globalFilter?: string;
  sortOrder?: number;
  sortField?: string;
}

export interface IColorListObj {
  colour_id: number;
  colour_name: string;
  hex_code: string;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface IGetColorListResponse {
  count: number;
  rows: IColorListObj[];
}


export interface IColorDeleteControllerRequest {
  color_id: number;
}


