
import { IrequestRoleParmission, IRoleListRequest, IRoleRequest, IRoleDeleteRequest, IresponseViewAllParmission, subMenuInterface, actionsInterface, mainManuInterface, IcreateUserInterface, IAddEditRoleDBRequest, IAddEditRoleResponse, IcreateUserDBRequest, IcreateUserResponse, IrequestgetParmission, IdeleteUserInterface, IcreateUserDetailsDBRequest, IUserListInterface, IdeleteAssetManagerInterface } from "../interface/acl_interface";
import { RoleResourceMappingModel } from "../models/model.role_resource_mappings";
import { RoleModel } from "../models/model.roles";
import { AuthUserModel } from "../../auth/model/model.auth_user_model";
import { MasterResources } from "../models/model.master_resources";
import { AuthUserDetailsModel } from "../../auth/model/model.auth_user_details";

export class AclService {
  private _roleModel = new RoleModel();
  private _roleResourceMappingModel = new RoleResourceMappingModel();
  private _authUserModel = new AuthUserModel();
  private _authUserDetailsModel = new AuthUserDetailsModel()
  private _masterResources = new MasterResources();

  // INITIALIZE LOG OBJECT
  initLog() {
    global.logs.logObj.file_name = "V1-AclService";
    global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
  }

  /**
   *
   * @Developer: Anjali Show
   * @Date:26-06-2025
   * @Function: Create Role 
   **/
  async createRole(reqData: IRoleRequest) {
    this.initLog()
    const apiname_with_trace_id: string = 'createAclService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {
      const { role_id, role_name, status } = reqData;

      let response: IAddEditRoleResponse = {
        role_id,
        role_name,
        status
      }

      const isNameExist = await this._roleModel.findByAnyOne({ where: { name: reqData.role_name } })
      global.logs.writelog(apiname_with_trace_id, ["isNameExist:", isNameExist]);

      const dataObject: IAddEditRoleDBRequest = {
        name: role_name,
        status: status,
      };

      // CHECKING WHETHER THE REQUEST IS FOR ADD OR UPDATE
      if (role_id == 0) {

        // CHECKING IF THE NAME IS EXIST IN DB
        if (isNameExist) {
          return global.Helpers.makeBadServiceStatus("This role name is already exist");
        };

        dataObject.created_by = reqData.logged_in_user_id;

        // CREATEING THE ROLE ACCORDING TO THE REQUEST IN ROLES TABLE
        const createData: any = await this._roleModel.addNewRecord(dataObject)
        global.logs.writelog(apiname_with_trace_id, ["createData:", createData]);

        response.role_id = createData.role_id;

      } else {
        const whereobj = { where: { role_id: reqData.role_id } }

        // FETCHING DATA ACCORDING TO ROLE ID FROM ROLE TABLE
        const isValidRoleId: any = await this._roleModel.findByAnyOne(whereobj)
        global.logs.writelog(apiname_with_trace_id, ["isValidRoleId:", isValidRoleId]);

        // CHECKING IF THE ID IS VALID OR NOT
        if (!isValidRoleId) {
          return global.Helpers.makeBadServiceStatus("Role id not found");
        }

        //IF THE NAME IS EXIST IN DB BUT NOT THE SAME NAME OF THE ID
        if (isNameExist && isValidRoleId.name != reqData.role_name) {
          return global.Helpers.makeBadServiceStatus("This role name is already exist");
        };

        //IF THE ROLE IS ALREADY USED IN USER ,THE ROLE CAN'T BE INACTIVE
        // CHECKING WHETHER THE ROLE_ID IS PRESENT IN AUTH USER TABLE 
        const isMappedWithAuthUser = await this._authUserModel.countAllByAny({ where: { fk_role_id: reqData.role_id } })
        global.logs.writelog(apiname_with_trace_id, ["isMappedWithAuthUser:", isMappedWithAuthUser]);

        // IF IT EXIT IN AUTH USER TABLE THEN ROLE IS NOT ALLOWED TO DELETE
        if (isMappedWithAuthUser > 0 && status == 0) {
          return global.Helpers.makeBadServiceStatus("Cannot inactive role this role is currently associated with a user.");
        };

        dataObject.modified_by = reqData.logged_in_user_id;
        dataObject.updated_at = Date.now()

        // UPDATING THE ROLE ACCORDING TO THE REQUEST IN THE ROLES TABLE
        const updatedRole = await this._roleModel.updateAnyRecord(dataObject, whereobj)
        global.logs.writelog(apiname_with_trace_id, ["updatedRole:", updatedRole]);

        // IF ANY ROLE IS INACTIVE ALL THE USER OF THAT ROLE TURNS INACTIVE ~~~ logic is temporary not in use
        // if (status == 0) {
        //   const updateUser = await this._authUserModel.updateAnyRecord({ user_status: 0 }, { where: { fk_role_id: role_id } })
        //   global.logs.writelog(apiname_with_trace_id, ["updateUser:", updateUser]);
        // }

      }
      return global.Helpers.makeSuccessServiceStatus(`Role ${role_id == 0 ? "added" : "updated"} successfully.`, response);
    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.stack]);
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

  /**
   *
   * @Developer: Anjali Show
   * @Date:26-06-2025
   * @Function: ROLE LIST ACCORDICNG TO STATUS
   **/
  async roleList(reqData: IRoleListRequest) {
    this.initLog()
    const apiname_with_trace_id: string = 'createAclService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {
      let whereobj: {} = { status: (reqData.status) }

      // IF THE REQUEST STATUS IS 2 THEN ALL STATUS DATA WILL SHOW
      if (reqData.status == 2) {
        whereobj = {}
      };

      // GETTING THE DATA ACCORDING TO THE STATUS COMMING FROM REQUEST 
      const roleList = await this._roleModel.findAllByAny(({
        attributes: ["role_id", ["name", "role_name"], ["no_of_users", "number_of_users"], "status"],
        where: whereobj,
        order: [['created_at', 'DESC']],
      }));
      global.logs.writelog(apiname_with_trace_id, ["roleList:", roleList]);

      return global.Helpers.makeSuccessServiceStatus(`Role list fetched successfully.`, {rows: roleList});
    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.stack]);
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

  /**
   *
   * @Developer: Anjali Show
   * @Date:26-06-2025
   * @Function: Add edit role parmissions
  **/
  async createPermission(reqData: IrequestRoleParmission) {
    this.initLog()
    const apiname_with_trace_id: string = 'createPermission - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);
    try {
      let response = {};

      // CHECK VALID ROLE ID
      let check_role_id: any = await this._roleModel.validRoleOfUser(reqData.role_id);
      check_role_id = JSON.parse(JSON.stringify(check_role_id));
      global.logs.writelog(apiname_with_trace_id, ['check_role_id : ', check_role_id]);
      
      if (check_role_id.length == 0) {
        return global.Helpers.makeBadServiceStatus("Role id not found.");
      }

      // CHECKING WHEATHER LOGGED IN USER TRYING TO UPDATE THEIR OWN PERMISSONS, THEN PREVENT THEM TO UPDATE THEIR PERMISSONS
      const isItMyRole = check_role_id.filter((item: any) => {
        if (item.au?.auth_user_id) {
          return item.au?.auth_user_id == reqData.logged_in_user_id
        }
      });
      if (isItMyRole && isItMyRole.length != 0) {
        return global.Helpers.makeBadServiceStatus("You can't update your own role access.");
      }

      // CHECK ROLE RESOURCE MAPPING EXIST OR NOT AGAINST REQUESTED ROLE ID
      const check_mappling_role_id: number = await this._roleResourceMappingModel.countAllByAny({ where: { fk_role_id: reqData.role_id } });
      global.logs.writelog(apiname_with_trace_id, ['check_mappling_role_id : ', check_mappling_role_id]);

      if (check_mappling_role_id == 0) { // IF ROLE RESOURCE MAPPING NOT EXIST AGAINST REQUESTED ROLE ID

        // ADDING PERMISSIONS TO THE ROLE
        const add_new_role_parmisstion: any = await this._roleResourceMappingModel.addNewRecord({
          fk_role_id: reqData.role_id,
          access_permission: reqData.permission_details,
          created_by: reqData.logged_in_user_id,
        });
        global.logs.writelog(apiname_with_trace_id, ['add_new_role_parmisstion : ', add_new_role_parmisstion]);

      } else { // IF EXIST, THEN UPDATE THE PERMISSON FOR THAT ROLE ID

        // UPDATING PERMISSIONS TO THE ROLE
        let update_role_parmisstion: any = await this._roleResourceMappingModel.updateAnyRecord({
          access_permission: reqData.permission_details,
          modified_by: reqData.logged_in_user_id,
          updated_at: Date.now()  
        }, { where: { fk_role_id: reqData.role_id } });
        global.logs.writelog(apiname_with_trace_id, ['update_role_parmisstion : ', update_role_parmisstion]);

      }

      return global.Helpers.makeSuccessServiceStatus(`Permission ${check_mappling_role_id == 0 ? 'added' : 'modified'} successfully.`, response);

    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.stack]);
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

  /**
   *
   * @Developer: Anjali Show
   * @Date:26-06-2025
   * @Function: GET ACL PARMISSIONS
  **/
  async getAllPermission(reqData: IrequestgetParmission) {
    this.initLog()
    const apiname_with_trace_id: string = 'viewAllPermission - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);
    try {
      let response: IresponseViewAllParmission = {
        rows: []
      };

      const check_mapping_role_id: any = await this._roleResourceMappingModel.findByAnyOne({ attributes: ['role_resource_mapping_id', 'access_permission'], where: { fk_role_id: reqData.role_id } });
      global.logs.writelog(apiname_with_trace_id, ['check_mapping_role_id : ', check_mapping_role_id]);

      if (!check_mapping_role_id) {  // IF ROLE RESOURCE MAPPING HAVE NO DATA IN DB THE CREATE PERMISSION JSON

        // IF MAPPING_DATA NOT FOUND THEN CREATE JOSN
        const fetch_all_permissions = await this._masterResources.fetchAllPermission();
        global.logs.writelog(apiname_with_trace_id, ['fetch_all_permissions : ', fetch_all_permissions]);

        if (fetch_all_permissions && fetch_all_permissions.length > 0) {
          const data = JSON.parse(JSON.stringify(fetch_all_permissions));

          for (let main_manu of data) {

            // LETS CREATE OBJECT FOR MAIN MENU
            let main_manu_obj: mainManuInterface = {
              main_menu_id: main_manu.resource_id,
              main_menu: main_manu.resource_name,
              sub_menu: [],
              value: false,
              action: []
            }
            // THIS IS FOR MAIN MENU ACTIONS
            if (main_manu.mos.length > 0) {
              for (let action of main_manu.mos) {
                let action_obj: actionsInterface = {
                  action_id: action.operation_id,
                  name: action.action_name,
                  value: false
                }
                main_manu_obj.action.push(action_obj)

              }
            }
            // LETS CREATE OBJECT FOR SUB MENU
            if (main_manu.sub.length > 0) {

              for (let sub_manu of main_manu.sub) {
                let sub_menu_obj: subMenuInterface = {
                  sub_menu_id: sub_manu.sub_manu_id,
                  name: sub_manu.sub_manu_name,
                  value: false,
                  action: []
                }
                if (sub_manu.mos.length > 0) {
                  for (let action of sub_manu.mos) {
                    let action_obj: actionsInterface = {
                      action_id: action.operation_id,
                      name: action.action_name,
                      value: false
                    }
                    sub_menu_obj.action.push(action_obj)

                  }
                }
                main_manu_obj.sub_menu.push(sub_menu_obj);
              }
            }
            response.rows.push(main_manu_obj)
          }
        }

      } else { //  IF ROLE RESOURCE MAPPING HAVE DATA IN DB THEN SEND THAT JSON IN REPONSE
        response.rows = check_mapping_role_id.dataValues.access_permission || []
      }
     
      return global.Helpers.makeSuccessServiceStatus(`Permission fetched successfully.`, response);
    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.stack]);
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }
  /**
   *
   * @Developer: Anjali Show
   * @Date:26-06-2025
   * @Function: Role delete
   **/
  async roleDelete(reqData: IRoleDeleteRequest) {
    this.initLog()
    const apiname_with_trace_id: string = 'createAclService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {
      const whereobj = { where: { role_id: reqData.role_id } };

      // FETCHING DATA ACCORDING TO ROLE ID FROM ROLE TABLE
      const isValidRoleId: any = await this._roleModel.findByAnyOne(whereobj)
      global.logs.writelog(apiname_with_trace_id, ["isValidRoleId:", isValidRoleId]);

      // CHECKING IF THE ID IS VALID OR NOT
      if (!isValidRoleId) {
        return global.Helpers.makeBadServiceStatus("Invalid Role!");
      };

      if(reqData.role_id == process.env.ASSET_MANAGER_ROLE_ID){
        return global.Helpers.makeBadServiceStatus("You can not delete this role.");
      }

      // CHECKING WHETHER THE ROLE_ID IS PRESENT IN AUTH USER TABLE 
      const isMappedWithAuthUser = await this._authUserModel.countAllByAny({ where: { fk_role_id: reqData.role_id } })
      global.logs.writelog(apiname_with_trace_id, ["isMappedWithAuthUser:", isMappedWithAuthUser]);

      // IF IT EXIT IN AUTH USER TABLE THEN ROLE IS NOT ALLOWED TO DELETE
      if (isMappedWithAuthUser > 0) {
        return global.Helpers.makeBadServiceStatus("Cannot delete role, this role is currently associated with a user.");
      };

      // DELETING DATA FROM ROLE TABLE ACCORDING TO THE ROLE ID GETTING FROM REQUEST
      const deleteData = await this._roleModel.deleteByAny(whereobj.where)
      global.logs.writelog(apiname_with_trace_id, ["deleteData:", deleteData]);

      return global.Helpers.makeSuccessServiceStatus(`Role deleted successfully`, {});

    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.stack]);
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

  /**
   *
   * @Developer: Anjali Show
   * @Date: 08-11-2024
   * @Function: checkAllPermission
   **/
  async checkAllPermission(logged_in_user_id: string) {
    this.initLog()
    const apiname_with_trace_id: string = 'checkAllPermission - ' + global.Helpers.getTraceID([logged_in_user_id]);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', logged_in_user_id]);

    try {
      // GET USER INFORMATION
      const user_details = await this._authUserModel.getUserParmission(logged_in_user_id);
      global.logs.writelog(apiname_with_trace_id, ['user_details : ', user_details]);

      let data = JSON.parse(JSON.stringify(user_details));
      let response = {
        rows: data?.rrm ? data?.rrm?.access_permission : []
      };
      
      if (!user_details) {
        return global.Helpers.makeBadServiceStatus("Invalid user.");
      };


      return global.Helpers.makeSuccessServiceStatus(`Permission fetched successfully.`, response);
    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.stack]);
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

  /**
   *
   * @Developer: Anjali Show
   * @Date: 25-06-2026
   * @Function: CREATE USER
   **/
  async createUser(reqData: IcreateUserInterface) {
    this.initLog()
    const apiname_with_trace_id: string = 'createUser - ' + global.Helpers.getTraceID([reqData.logged_in_user_id]);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);
    try {
      const isUnique = await global.Helpers.uniqueChecking({
        model: this._authUserModel.Model,
        column_name: 'user_email',
        value: reqData.user_email,
        exclude_id: reqData.user_id
      });

      if (!isUnique) {
        return global.Helpers.makeBadServiceStatus('Email already exists. Please use a different email address.');
      }

      if (reqData.phone) { // if user wants to add phone number then check it is unique or not
        const isUniquePhone = await global.Helpers.uniqueChecking({
          model: this._authUserDetailsModel.Model,
          column_name: 'phone',
          value: reqData.phone,
          exclude_id: reqData.user_id,
          id_column_name: 'fk_auth_user_id'
        });

        if (!isUniquePhone) {
          return global.Helpers.makeBadServiceStatus('Contact no already exists for different user.');
        }
      }

      // FETCHING DATA FROM ROLE TABLE ACCORDING TO ROLE ID
      const isValidRoleId: any = await this._roleModel.findByAnyOne({ attributes: ['no_of_users'], where: { role_id: reqData.role_id }, raw: true });
      global.logs.writelog(apiname_with_trace_id, ['isValidRoleId : ', isValidRoleId]);

      //CHECKING IF THE ROLE ID IS VALID OR NOT
      if (!isValidRoleId) {
        return global.Helpers.makeBadServiceStatus("Invalid role id!");
      }

      //ROLE CONDITION FOR INCREAMENTING USER COUNT
      const roleCondition = { where: { role_id: reqData.role_id } };

      const authUserReqObject: IcreateUserDBRequest = {
        user_email: reqData.user_email,
        fk_role_id: reqData.role_id,
        user_type: reqData.user_type,
        user_status: reqData.status
      };

      const userDetailsReqObject: IcreateUserDetailsDBRequest = {
        full_name: reqData.name,
        email_id: reqData.user_email,
        phone: reqData.phone,
        job_title: reqData.job_title,
        city: reqData.city,
        state: reqData.state,
        address1: reqData.address1,
        address2: reqData.address2,
        zipcode: reqData.zipcode,
      };

      let response: IcreateUserResponse = {
        user_id: reqData.user_id,
      }

      if (reqData.user_id == 0) {  // CREATE USER

        authUserReqObject.user_pwd = await global.Helpers.hashPassword(reqData.user_password);
        
        // INSERT AUTH USER ACCORDING TO REQUEST
        const insertAuthUser = await this._authUserModel.addNewRecord(authUserReqObject) as { dataValues: { auth_user_id: number } };
        global.logs.writelog(apiname_with_trace_id, ['insertAuthUser : ', insertAuthUser]);

        
        // IF INSERTION IS SUCCESSFULL
        if (insertAuthUser) {

          // INSERT AUTH USER DETAILS ACCORDING TO REQUEST
          userDetailsReqObject.fk_auth_user_id = insertAuthUser.dataValues.auth_user_id;
          const insertAuthUserDeatils = await this._authUserDetailsModel.addNewRecord(userDetailsReqObject);
          global.logs.writelog(apiname_with_trace_id, ['insertAuthUserDeatils : ', insertAuthUserDeatils]);

          // INCREASE ROLE COUNT FOR REQUESTED ROLE ID IN ROLES TABLE
          const increasedRoleCount = await this._roleModel.updateAnyRecord({ no_of_users: Number(isValidRoleId.no_of_users) + 1 }, roleCondition)
          global.logs.writelog(apiname_with_trace_id, ['increasedRoleCount : ', increasedRoleCount]);

          response.user_id = Number(insertAuthUser.dataValues.auth_user_id);

        }

      } else {  // UPDATE USER

        // FETCHNG DATA FROM REQUEST
        const isValidUser = await this._authUserModel.findByAnyOne({ attributes: ['fk_role_id'], where: { auth_user_id: reqData.user_id }, raw: true }) as { fk_role_id: number };
        global.logs.writelog(apiname_with_trace_id, ['isValidUser : ', isValidUser]);

        //CHECKING THE USER IS VALID OR NOT
        if (!isValidUser) {
          return global.Helpers.makeBadServiceStatus("Invalid User!");
        }

        //FETCHING THE OLD USER COUNT FROM ROLE TABLE
        const pastRoleCount = await this._roleModel.findByAnyOne({ attributes: ['no_of_users'], where: { role_id: isValidUser.fk_role_id }, raw: true }) as { no_of_users: number };
        global.logs.writelog(apiname_with_trace_id, ['pastRoleCount : ', pastRoleCount]);

        authUserReqObject.modified_timestamp = Date.now();
        userDetailsReqObject.modified_timestamp = Date.now();

        // UPDATING USER DATA ACCORDING TO REQUEST (IN AUTH)
        const update_auth_user: any = await this._authUserModel.updateAnyRecord(authUserReqObject, { where: { auth_user_id: reqData.user_id } });
        global.logs.writelog(apiname_with_trace_id, ['update_auth_user : ', update_auth_user]);
        
        const update_auth_user_details: any = await this._authUserDetailsModel.updateAnyRecord(userDetailsReqObject, { where: { fk_auth_user_id: reqData.user_id } });
        global.logs.writelog(apiname_with_trace_id, ['update_auth_user_details : ', update_auth_user_details]);

        if (update_auth_user[0] > 0) {
          if (isValidUser.fk_role_id && isValidUser?.fk_role_id != reqData.role_id) {  // IF USER PREVIOUS ROLE IS NOT EQUALS TO REQUEST ROLE

            //DECREACING USER COUNT IN ROLE TABLE  IF THE ROLE ID UPDATE ACCORDING TO old ROLE ID
            const decreasedRoleCount = await this._roleModel.updateAnyRecord({ no_of_users: Number(pastRoleCount.no_of_users) - 1 }, { where: { role_id: isValidUser.fk_role_id } })
            global.logs.writelog(apiname_with_trace_id, ['decreasedRoleCount : ', decreasedRoleCount]);

            //INCREASING USER COUNT IN ROLE TABLE  IF THE ROLE ID UPDATE ACCORDING TO OLD ROLE ID
            const increasedRoleCount = await this._roleModel.updateAnyRecord({ no_of_users: Number(isValidRoleId.no_of_users) + 1 }, roleCondition)
            global.logs.writelog(apiname_with_trace_id, ['increasedRoleCount : ', increasedRoleCount]);
          }
        }
      }

      return global.Helpers.makeSuccessServiceStatus(`User ${reqData.user_id == 0 ? 'added' : 'updated'} successfully.`, response);

    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.stack]);
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }


  /**
   *
   * @Developer: Anjali Show
   * @Date: 26-06-2025
   * @Function: USER LIST
   **/
  async userList(reqData: IUserListInterface) {
    this.initLog()
    const apiname_with_trace_id: string = 'userList - ' + global.Helpers.getTraceID([]);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', {}]);
    try {
      let response = {
        count: 0,
        rows: []
      };

      //FETCHING ALL USER DATA FROM AUTH USER TABLE
      const { count, rows }: any = await this._authUserModel.userList(reqData);
      global.logs.writelog(apiname_with_trace_id, ['userList : ', { count, rows }]);
      const newList = JSON.parse(JSON.stringify(rows));

      response.count = count;
      response.rows = newList.map((item: any) => {
        return {
          user_id: Number(item.auth_user_id),
          name: item.aud.full_name,
          user_email: item.user_email,
          role_id: item.r.role_id,
          role: item.r.name,
          phone: item.aud.phone,
          job_title: item.aud.job_title || "",
          status: item.user_status
        }
      });

      return global.Helpers.makeSuccessServiceStatus("User list fetched successfully.", response);

    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.stack]);
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

  /**
   *
   * @Developer: Anjali Show
   * @Date:26-06-2025
   * @Function: USER DELETE
   **/
  async deleteUser(reqData: IdeleteUserInterface) {
    this.initLog()
    const apiname_with_trace_id: string = 'deleteUser - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {
      const whereobj = { attributes: ['fk_role_id'], where: { auth_user_id: reqData.user_id }, raw: true };

      // CHECK IS VALID USER
      const isValidUser: any = await this._authUserModel.findByAnyOne(whereobj)
      global.logs.writelog(apiname_with_trace_id, ["isValidUser:", isValidUser]);

      // CHECKING IF THE ID IS VALID OR NOT
      if (!isValidUser) {
        return global.Helpers.makeBadServiceStatus("Invalid User!");
      };
      
      // DELETING DATA FROM AUTH USER TABLE
      const deleteData = await this._authUserModel.deleteByAny(whereobj.where)
      global.logs.writelog(apiname_with_trace_id, ["deleteData:", deleteData]);

      return global.Helpers.makeSuccessServiceStatus(`User deleted successfully`, {});

    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.stack]);
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

  /**
  *
  * @Developer: Sougata Bauri
  * @Date:30-07-25
  * @Function: User Details For Admin
  **/
  async useradminDetails(reqData: IUserListInterface) {
    this.initLog()
    const apiname_with_trace_id: string = 'userDetails - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {
      let gettingUser = await this._authUserModel.getUserDetails(reqData)

      gettingUser = JSON.parse(JSON.stringify(gettingUser))
      const response = {
        user_id: Number(gettingUser.auth_user_id),
        name: gettingUser?.aud?.full_name ? gettingUser.aud.full_name : "",
        email:gettingUser?.user_email ? gettingUser.user_email : "",
        role_id: Number(gettingUser?.r?.role_id),
        role_name: gettingUser?.r?.name,
        phone: gettingUser?.aud.phone ? gettingUser.aud.phone : ""
      }

      return global.Helpers.makeSuccessServiceStatus(`User details fetched successfully.`, response);

    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.stack]);
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

  /**
  *
  * @Developer: Sougata Bauri
  * @Date:30-07-25
  * @Function: User Details For Admin
  **/
  async userAppDetails(reqData: IUserListInterface) {
    this.initLog()
    const apiname_with_trace_id: string = 'userDetailsApp - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {
      // getting data of user from auth user
      let gettingUser = await this._authUserModel.getAppUserDetails(reqData)
      global.logs.writelog(apiname_with_trace_id, ["gettingUser:", gettingUser]);

      gettingUser = JSON.parse(JSON.stringify(gettingUser))
      
      // modifying response
      const response = {
        user_id: Number(gettingUser.auth_user_id),
        name: gettingUser?.aud?.full_name ? gettingUser.aud.full_name : "",
        email: gettingUser?.aud?.email_id ? gettingUser?.aud?.email_id : "",
        phone: gettingUser?.aud?.phone ? gettingUser.aud.phone : "",
        address: gettingUser?.aud?.address1 ? gettingUser.aud.address1 : ""
      }

      return global.Helpers.makeSuccessServiceStatus(`User details fetched successfully.`, response);

    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.stack]);
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }
}