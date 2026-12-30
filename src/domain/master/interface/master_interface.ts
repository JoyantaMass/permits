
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




export interface IStateListControllerRequest {
  first: number;
  rows: number;
  sortField?: string;
  sortOrder?: number;
  filters: {
      permit_type: number,
  };
  globalFilter?: string;
  // status?: number | string;
}
export interface IStateListObj {
  state_id: number;
  state_name: string;
  code: string;
  fuel_permit_stock: number;
  trip_permit_stock: number;
  combo_permit_stock: number;
  is_published: number;
  configuration_status: number;
  created_at: string;
  updated_at: string;
}
export interface IGetStateListResponse {
  count: number;
  rows: IStateListObj[];
}



export interface IStatePriceConfigurationListRequest {
  state_id: number;
}


export interface PermitPriceConfiguration {
  price_configuration_id: number; // Required
  permit_category: 1 | 2 | 3; // Required: 1 => Fuel, 2 => Trip, 3 => Combo Trip
  permit_type: 1 | 2; // Required: 1 => Instant, 2 => Click
  permit_fees?: number;
  processing_fees?: number;
  fax_delivery_fees?: number;
  overladen_fees?: number;
  validity_period?: 1 | 7 | 30 | 90; // 1 => 3 Days(72 Hours), 7 => 7 Days, 30 => 30 Days, 90 => 90 Days
  status?: 0 | 1; // 1 => Enabled, 0 => Disabled
}
export interface IStatePriceConfigurationUpdateRequest {
  state_id: number; // Required
  compliance_report_period?: 1 | 2 | 3; // 1 = W (Weekly), 2 = M (Monthly), 3 = Y (Yearly)
  permits_price_configuration: PermitPriceConfiguration[];
}



export interface IStateInventoryAddRequest {
  state_id: number; // Required
  permit_category: 1 | 2 | 3; // Required: 1=>Fuel, 2=>Trip, 3=>Combo Trip
  prefix: string; // Required
  start_number: number, // Required
  total_permit: number // Required
}



export interface InventoryHistoryFilters {
  state_id: number; // Required
  permit_category?: 1 | 2 | 3; // 1 => Fuel, 2 => Trip, 3 => Combo Trip
  start_date?: string; // Format: YYYY-MM-DD
  end_date?: string;   // Format: YYYY-MM-DD
}
export interface IStateInventoryHistoryRequest {
  first: number; // Required
  rows: number;  // Required
  sortField?: 'start_number' | 'end_number' | 'total_permits';
  sortOrder?: 1 | -1;
  filters: InventoryHistoryFilters; // Required because it contains a required field (state_id)
  globalFilter?: string; // Matches values like prefix, start_number, end_number, etc.
}



export interface PermitInventoryFilters {
  permit_category?: 1 | 2 | 3; // 1 => Fuel, 2 => Trip, 3 => Combo Trip
  start_date?: string; // Format: YYYY-MM-DD
  end_date?: string;   // Format: YYYY-MM-DD
}
export interface IPermitInventoryRequest {
  first: number; // Required
  rows: number;  // Required
  sortField?: 'start_number' | 'end_number' | 'total_permits' | 'state';
  sortOrder?: 1 | -1;
  filters?: PermitInventoryFilters; // Optional since all inner fields are optional
  globalFilter?: string; // Matches values like prefix, start_number, end_number, total_permits, available_permits
}



export interface IMapFormConfigurationRequest {
  permit_category: 1 | 2 | 3; // Required: 1=>Fuel, 2=>Trip, 3=>Combo Trip
  state_id: number; // Required
}


export interface IUpdateMapFormConfigurationRequest {
  permit_category: 1 | 2 | 3; // Required: 1=>Fuel, 2=>Trip, 3=>Combo Trip
  state_id: number; // Required
  is_show: 0 | 1; // Required: 1=>Active, 0=>Inactive
  final_sections: any[]; // Required: Array of section objects
}


export interface IStatePermitListRequest {
  first: number; // Required
  rows: number; // Required
  globalFilter?: string; // state_name
}


export interface IStatePermitPriceListRequest {
  state_id: number;
}


export interface ICheckPermitFieldsRequest {
    cart_id: number; // Required 0=Add new record, state_permit_cart_id=Update existing record
    permit_category: number; // Required
    state_id: number; // Required
    user_id: number; // Required
}