

export interface IRoleRequest {
    role_id: number,   
    role_name: string,
    status: number,
    logged_in_user_id: string    
}

export interface IAddEditRoleDBRequest {
    name: string,
    status: number,
    created_by?: string ,
    modified_by?: string,
    updated_at?: number   
}

export interface IAddEditRoleResponse {
    role_id: number,
    role_name: string,
    status: number
}


export interface IRoleListRequest {
    status: number     
}

export interface IRoleDeleteRequest {
    role_id: number | string
}


export interface IcreateUserInterface {
    user_id: number,
    name: string,
    user_email: string,
    user_password: string,
    phone: string,
    job_title: string,
    city: string,
    state: string,
    address1: string,
    address2: string,
    zipcode: string,
    role_id: number,
    user_type: number,
    status: number,
    logged_in_user_id: string
}

export interface IcreateUserDBRequest {
    user_email: string,
    user_pwd?: string,
    fk_role_id: number,
    user_type: number,
    user_status: number,
    created_by?: string,
    modified_by?: string,
    modified_timestamp?: number
}

export interface IcreateUserDetailsDBRequest {
    full_name: string,
    email_id: string,
    phone: string,
    job_title: string,
    city: string,
    state: string,
    address1: string,
    address2: string,
    zipcode: string,
    fk_auth_user_id?: number,
    modified_timestamp?: number
}

export interface IcreateUserResponse {
    user_id: number,
}

export interface IrequestRoleParmission {
    role_id : number,
    permission_details : [],
    logged_in_user_id: string
}


export interface IrequestgetParmission{
    role_id : number
};

export interface IresponseViewAllParmission{
    rows :mainManuInterface []
};

export interface mainManuInterface {
    main_menu_id : number,
    main_menu : string,
    sub_menu :subMenuInterface[],
    value : boolean,
    action:actionsInterface[],
};

export interface subMenuInterface {
    
    sub_menu_id :number,
    name : string,
    value : boolean,
    action : actionsInterface[]
};

export interface actionsInterface {
    action_id : number,
    name : string,
    value : boolean,
}

export interface IdeleteUserInterface{
    user_id: number
}

export interface IUserListInterface{
     logged_in_user_id: string
}

export interface IAssetManagerListControllerRequest {
  first: number;
  rows: number;
  status?: number | string;
  globalFilter?: string;
  sortOrder?: number;
  sortField?: string;
}

export interface IAssetManagerListObj {
  id: number;
  name: string;
}

export interface IdeleteAssetManagerInterface{
    city_id: number;
    asset_manager_id: number;
}