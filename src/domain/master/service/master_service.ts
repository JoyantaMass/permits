import { Op, where } from "sequelize";
import {  IColorAddEditControllerRequest, IColorAddEditDBRequest, IColorAddEditResponse, IColorListControllerRequest, IGetColorListResponse, IStateListControllerRequest, IGetStateListResponse, IStatePriceConfigurationListRequest, IStatePriceConfigurationUpdateRequest, IStateInventoryAddRequest, IStateInventoryHistoryRequest, IPermitInventoryRequest, IMapFormConfigurationRequest, IUpdateMapFormConfigurationRequest, IStatePermitListRequest, ICheckPermitFieldsRequest } from "../interface/master_interface";

import { MasterColorSwatchesModel } from '../models/model.master_color_swatches';
import { MasterStatesModel } from '../models/model.master_states';
import { StatePriceConfigurationModel } from '../models/model.state_price_configuration';
import { FilesModel } from '../models/model.files';
import { StateInventoryModel } from '../models/model.state_inventory';
import { MapFormConfigurationModel } from '../models/model.map_form_configuration';
import { StatePermitCartModel } from '../models/model.state_permit_cart';
import { AuthUserModel } from '../../auth/model/model.auth_user_model';

export class MasterService {

  private _masterColorSwatchesModel = new MasterColorSwatchesModel();
  private _masterStatesModel = new MasterStatesModel();
  private _statePriceConfigurationModel = new StatePriceConfigurationModel();
  private _filesModel = new FilesModel();
  private _stateInventory = new StateInventoryModel();
  private _mapFormConfiguration = new MapFormConfigurationModel();
  private _statePermitCart = new StatePermitCartModel();
  private _authUserModel = new AuthUserModel();


  initLog() {
    global.logs.logObj.file_name = "V1-MasterService";
    global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
  }

  /**
   *
   * @Developer: Anjali Show
   * @Date: 2025-01-01
   * @Function: Add Edit Color
   */
  async addEditColorService(reqData: IColorAddEditControllerRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'addEditColorService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request:', JSON.stringify(reqData)]);

    try {
      let response: IColorAddEditResponse = {
        color_id: 0,
        created_at: '',
        updated_at: ''
      };

      const isColorUnique = await global.Helpers.uniqueChecking({
        model: this._masterColorSwatchesModel.Model,
        column_name: 'color_name',
        value: reqData.color_name,
        exclude_id: reqData.color_id
      });

      if (!isColorUnique) {
        return global.Helpers.makeBadServiceStatus('Colour name already exists. Please use a different colour name.');
      };

      let dbReqObj: IColorAddEditDBRequest = {
        color_name: reqData.color_name,
        hex_code: reqData.hex_code,
        status: reqData.status
      };
      global.logs.writelog(apiname_with_trace_id, ['DB Request Object:', JSON.stringify(dbReqObj)]);

      if (reqData.color_id == 0) { // CREATE RECORD
        
        dbReqObj.created_by = reqData.user_id;
        
        // ADD NEW COLOR 
        const addNewColor: any = await this._masterColorSwatchesModel.addNewRecord(dbReqObj);
        global.logs.writelog(apiname_with_trace_id, ['Add new colour result:', JSON.stringify(addNewColor)]);

        if (addNewColor) {
          response = {
            color_id: Number(addNewColor.dataValues.color_id),
            created_at: global.Helpers.getDateTimeOnlyWithFormat(new Date(), 'MMM DD, YYYY') || '',
            updated_at: '',
          }
        }

      } else { // UPDATE RECORD
        // FIRST, GET THE EXISTING RECORD TO CHECK CURRENT STATUS
        const existingColor: any = await this._masterColorSwatchesModel.findByAnyOne({attributes: ['created_at'], where: { color_id: reqData.color_id }, raw: true });
        global.logs.writelog(apiname_with_trace_id, ['Find existing colour result:', JSON.stringify(existingColor)]);

        if (!existingColor) { // CHECK COLOR ID IS VALID OR NOT
          global.logs.writelog(apiname_with_trace_id, ['Colour not found:', reqData.color_id], 'ERROR');
          return global.Helpers.makeBadServiceStatus("Invalid Colour!");
        };

        dbReqObj.modified_by = reqData.user_id;
        dbReqObj.updated_at = Date.now();

        // NOW WE CAN EDIT
        const update_colour = await this._masterColorSwatchesModel.updateAnyRecord(dbReqObj, { where: { color_id: reqData.color_id } });
        global.logs.writelog(apiname_with_trace_id, ["Update colour result:", update_colour]);
        
        response = {
          color_id: Number(reqData.color_id),
          created_at: global.Helpers.getDateTimeOnlyWithFormat(existingColor.created_at as Date || new Date(), 'MMM DD, YYYY') || '',
          updated_at: global.Helpers.getDateTimeOnlyWithFormat(new Date(), 'MMM DD, YYYY') || ''
        }
      }

      return global.Helpers.makeSuccessServiceStatus(`Colour ${reqData.color_id == 0 ? 'added' : 'updated'} successfully.`, response);

    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

  /**
   *
   * @Developer: Anjali Show
   * @Date: 2025-01-01
   * @Function: Get Colour List with pagination, sorting and filtering
   */
  async getColorListService(reqData: IColorListControllerRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'getColourListService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);
    
    try {
      let response: IGetColorListResponse = {
        count: 0,
        rows: []
      };

      // GET COLOR LIST WITH PAGINATION, SORTING AND FILTERING
      const { count, rows }: any = await this._masterColorSwatchesModel.getColorList(reqData);
      global.logs.writelog(apiname_with_trace_id, ['Colour list response:', JSON.stringify({ count, rows })]);

      response.count = count;

      response.rows = rows.map((elm: any) => {
        return {
          colour_id: Number(elm.color_id),
          colour_name: elm.color_name,
          hex_code: elm.hex_code,
          status: elm.status,
          created_at: global.Helpers.getDateTimeOnlyWithFormat(elm.created_at, 'MMM DD, YYYY'),
          updated_at: elm.updated_at ? global.Helpers.getDateTimeOnlyWithFormat(elm.updated_at, 'MMM DD, YYYY') : ""
        }
      });

      return global.Helpers.makeSuccessServiceStatus(`Colour list fetched successfully.`, response);

    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }




  async getStateListService(reqData: IStateListControllerRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'getStateListService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

    try {
      let response: IGetStateListResponse = {
        count: 0,
        rows: []
      };

      // GET STATE LIST WITH PAGINATION, SORTING AND FILTERING
      const { count, rows }: any = await this._masterStatesModel.getStateList(reqData);
      global.logs.writelog(apiname_with_trace_id, ['State list response:', JSON.stringify({ count, rows })]);

      response.count = count;

      response.rows = rows.map((elm: any) => {
        return {
          state_id: Number(elm.state_id),
          state_name: elm.state_name,
          code: elm.code,
          fuel_permit_stock: elm.fuel_permit_stock,
          trip_permit_stock: elm.trip_permit_stock,
          combo_permit_stock: elm.combo_permit_stock,
          is_published: elm.status,
          configuration_status: elm.configuration_status,
          // created_at: global.Helpers.getDateTimeOnlyWithFormat(elm.added_timestamp, 'MMM DD, YYYY'),
          // updated_at: elm.updated_at ? global.Helpers.getDateTimeOnlyWithFormat(elm.updated_timestamp, 'MMM DD, YYYY') : ""
        }
      });

      return global.Helpers.makeSuccessServiceStatus(`State list fetched successfully.`, response);

    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }


  async getStatePriceConfigurationListService(reqData: IStatePriceConfigurationListRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'getStatePriceConfigurationListService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

    try {

      const existingState: any = await this._masterStatesModel.findByAnyOne({attributes: ['compliance_report_period'], where: { state_id: reqData.state_id }, raw: true });
      global.logs.writelog(apiname_with_trace_id, ['Find existing state result:', JSON.stringify(existingState)]);

      if (!existingState) { // CHECK STATE ID IS VALID OR NOT
        global.logs.writelog(apiname_with_trace_id, ['State not found:', reqData.state_id], 'ERROR');
        return global.Helpers.makeBadServiceStatus("Invalid State!");
      };

      console.log("\n\n=====Existing State=====\n\n"+JSON.stringify(existingState));

      let response: any = {
        count: 0,
        compliance_report_period: existingState.compliance_report_period,
        rows: []
      };

      
      const { count, rows }: any = await this._statePriceConfigurationModel.getStatePriceConfigurationList(reqData);
      global.logs.writelog(apiname_with_trace_id, ['State Price Configuration list response:', JSON.stringify({ count, rows })]);

      response.count = count;
      // console.log("\n\n=======Actual Response========\n\n"+JSON.stringify(rows));
      // response.rows = rows;

      const permit_categories: Record<number, string> = {
        1: "Fuel",
        2: "Trip",
        3: "Combo Trip"
      }
      const validity_periods: Record<number, string> = {
        1: "3 Days(72 Hours)",
        7: "7 Days",
        30: "30 Days",
        90: "90 Days"
      }
      response.rows = rows.map((elm: any) => {
        const permit_category_id = Number(elm.permit_category);
        const validity_period_id = Number(elm.validity_period);

        const result: any = {
          price_configuration_id: Number(elm.price_configuration_id),
          state_id: Number(elm.fk_state_id),
          permit_category: permit_category_id, // 1=> Fuel, 2=> Trip, 3=> Combo Trip          
          permit_type: Number(elm.permit_type), // 1=> Instant, 2=> Click
          permit_fees: Number(elm.permit_fees).toFixed(2),
          processing_fees: Number(elm.processing_fees).toFixed(2),
          fax_delivery_fees: Number(elm.fax_delivery_fees).toFixed(2),
          overladen_fees: Number(elm.overladen_fees).toFixed(2),
          validity_period: validity_period_id, // 1=> 3 Days(72 Hours), 7=> 7 Days, 30=> 30 Days, 90=> 90 Days,
          file: elm.file?.file_name ?? "",
          file_id: elm.file?.file_id ? Number(elm.file.file_id) : null,         
          status: Number(elm.status) // 1=> Enabled, 0=> Disabled
        };

        
        if (permit_categories[permit_category_id]) {
          result.permit_category_name = permit_categories[permit_category_id];
        }

        if (validity_periods[validity_period_id]) {
          result.validity_period_name = validity_periods[validity_period_id];
        }        

        return result;
      });
      console.log("\n\n=======Formatted Response========\n\n"+JSON.stringify(response));
      return global.Helpers.makeSuccessServiceStatus(`State Price Configuration list fetched successfully.`, response);

    } catch (err: any) {
      console.log(err);
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }


  async updateStatePriceConfigurationService(reqData: IStatePriceConfigurationUpdateRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'updateStatePriceConfigurationService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

    // const { state_id, compliance_report_period, permits_price_configuration } = reqData;
    try {

      const existingState: any = await this._masterStatesModel.findByAnyOne({attributes: ['compliance_report_period'], where: { state_id: reqData.state_id }, raw: true });
      global.logs.writelog(apiname_with_trace_id, ['Find existing state result:', JSON.stringify(existingState)]);

      if (!existingState) { // CHECK STATE ID IS VALID OR NOT
        global.logs.writelog(apiname_with_trace_id, ['State not found:', reqData.state_id], 'ERROR');
        return global.Helpers.makeBadServiceStatus("Invalid State!");
      };

      console.log("\n\n=====Existing State=====\n\n"+JSON.stringify(existingState));

      let response: any = {
        updated_count: 0,
        price_configuration_ids: []
      };

      
      const update_state_price_conf: any = await this._statePriceConfigurationModel.UpdateStatePriceConfiguration(reqData);
      global.logs.writelog(apiname_with_trace_id, ['State Price Configuration update response:', JSON.stringify(update_state_price_conf)]);

      // console.log("\n\n=======Actual Response========\n\n"+JSON.stringify(update_state_price_conf));
      response.updated_count = update_state_price_conf.updated_count;      
      response.price_configuration_ids = update_state_price_conf.price_configuration_ids;
      
      
      return global.Helpers.makeSuccessServiceStatus(`Price configuration updated successfully.`, response);

    } catch (err: any) {
      console.log(err);
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }


  async addStateInventoryService(reqData: IStateInventoryAddRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'addStateInventoryService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

    try {

      const existingState: any = await this._masterStatesModel.findByAnyOne({attributes: ['compliance_report_period'], where: { state_id: reqData.state_id }, raw: true });
      global.logs.writelog(apiname_with_trace_id, ['Find existing state result:', JSON.stringify(existingState)]);

      if (!existingState) { // CHECK STATE ID IS VALID OR NOT
        global.logs.writelog(apiname_with_trace_id, ['State not found:', reqData.state_id], 'ERROR');
        return global.Helpers.makeBadServiceStatus("Invalid State!");
      };

      console.log("\n\n=====Existing State=====\n\n"+JSON.stringify(existingState));
           
      const newStateInventory: any = await this._stateInventory.addStateInventory(reqData);
      global.logs.writelog(apiname_with_trace_id, ['State Inventpory Added response:', JSON.stringify(newStateInventory)]);

      console.log("\n\n=======Actual Response========\n\n"+JSON.stringify(newStateInventory));      
      return global.Helpers.makeSuccessServiceStatus(`State Inventory added successfully.`, newStateInventory);

    } catch (err: any) {
      console.log(err);
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }


  async getInventoryHistoryListService(reqData: IStateInventoryHistoryRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'getInventoryHistoryListService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

    try {

      const existingState: any = await this._masterStatesModel.findByAnyOne({attributes: ['compliance_report_period'], where: { state_id: reqData.filters.state_id }, raw: true });
      global.logs.writelog(apiname_with_trace_id, ['Find existing state result:', JSON.stringify(existingState)]);

      if (!existingState) { // CHECK STATE ID IS VALID OR NOT
        global.logs.writelog(apiname_with_trace_id, ['State not found:', reqData.filters.state_id], 'ERROR');
        return global.Helpers.makeBadServiceStatus("Invalid State!");
      };

      console.log("\n\n=====Existing State=====\n\n"+JSON.stringify(existingState));

      let response: any = {
        count: 0,
        rows: []
      };

      
      const { count, rows }: any = await this._stateInventory.getInventoryHistoryList(reqData);
      global.logs.writelog(apiname_with_trace_id, ['State Inventory History list response:', JSON.stringify({ count, rows })]);

      response.count = count;
      // console.log("\n\n=======Actual Response========\n\n"+JSON.stringify(rows));
      // response.rows = rows;

      const permit_categories: Record<number, string> = {
        1: "Fuel",
        2: "Trip",
        3: "Combo Trip"
      }
      response.rows = rows.map((elm: any) => {
        const permit_category_id = Number(elm.permit_category);

        const result: any = {
          inventory_id: Number(elm.inventory_id),
          prefix: elm.prefix,          
          start_number: Number(elm.start_number),
          end_number: Number(elm.end_number),
          permit_category: permit_category_id, // 1=> Fuel, 2=> Trip, 3=> Combo Trip
          total_permits: Number(elm.total_permit),
          available_permits: Number(elm.available_permits),
          added_on: global.Helpers.getDateTimeOnlyWithFormat(elm.added_timestamp as Date, 'DD MMM, YYYY') || '',
        };

        
        if (permit_categories[permit_category_id]) {
          result.permit_category_name = permit_categories[permit_category_id];
        }

        return result;
      });
      console.log("\n\n=======Formatted Response========\n\n"+JSON.stringify(response));
      return global.Helpers.makeSuccessServiceStatus(`Inventory History list fetched successfully.`, response);

    } catch (err: any) {
      console.log(err);
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }


  async getPermitInventoryListService(reqData: IPermitInventoryRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'getPermitInventoryListService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

    try {      

      let response: any = {
        count: 0,
        rows: []
      };

      
      const { count, rows }: any = await this._stateInventory.getPermitInventoryList(reqData);
      global.logs.writelog(apiname_with_trace_id, ['State Inventory History list response:', JSON.stringify({ count, rows })]);

      response.count = count;
      console.log("\n\n=======Actual Response========\n\n"+JSON.stringify(rows));
      // response.rows = rows;

      const permit_categories: Record<number, string> = {
        1: "Fuel",
        2: "Trip",
        3: "Combo Trip"
      }
      response.rows = rows.map((elm: any) => {
        const permit_category_id = Number(elm.permit_category);

        const result: any = {
          inventory_id: Number(elm.inventory_id),
          state_id: Number(elm.fk_state_id),
          state_name: elm.master_state.state_name,
          code: elm.master_state.code,
          prefix: elm.prefix,          
          start_number: Number(elm.start_number),
          end_number: Number(elm.end_number),
          permit_category: permit_category_id, // 1=> Fuel, 2=> Trip, 3=> Combo Trip
          total_permits: Number(elm.total_permit),
          available_permits: Number(elm.available_permits),
          added_on: global.Helpers.getDateTimeOnlyWithFormat(elm.added_timestamp as Date, 'DD MMM, YYYY') || '',
        };
        
        
        if (permit_categories[permit_category_id]) {
          result.permit_category_name = permit_categories[permit_category_id];
        }

        return result;
      });
      console.log("\n\n=======Formatted Response========\n\n"+JSON.stringify(response));
      return global.Helpers.makeSuccessServiceStatus(`Inventory History list fetched successfully.`, response);

    } catch (err: any) {
      console.log(err);
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }


  async getMapFormConfigurationService(reqData: IMapFormConfigurationRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'getMapFormConfigurationService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

    try {
      const existingState: any = await this._masterStatesModel.findByAnyOne({
        attributes: ['compliance_report_period'],
        where: { state_id: reqData.state_id },
        raw: true
      });
      global.logs.writelog(apiname_with_trace_id, ['Find existing state result:', JSON.stringify(existingState)]);

      if (!existingState) { // CHECK STATE ID IS VALID OR NOT
        global.logs.writelog(apiname_with_trace_id, ['State not found:', reqData.state_id], 'ERROR');
        return global.Helpers.makeBadServiceStatus("Invalid State!");
      }

      const { count, rows }: any = await this._mapFormConfiguration.getMapFormConfiguration(reqData);
      global.logs.writelog(apiname_with_trace_id, ['Map Form Configuration response:', JSON.stringify({ count, rows })]);
      // console.log("\n\n=======Actual Response========\n\n"+JSON.stringify(rows));

      // let response: any = {
      //   count: 0,
      //   rows: []
      // };
      // response.count = count;
      // response.rows = rows;

      let response: any = {
        is_show: 0,
        original_sections: [],
        final_sections: []
      };          
      

      if (rows && rows.length > 0) {
        const elm: any = rows[0];
        const sections: any[] = Array.isArray(elm.config_json) ? elm.config_json : [];

        const formatFieldConfig = (fieldConfigObj: any) => {
          const result: any[] = [];
          if (!fieldConfigObj || typeof fieldConfigObj !== 'object') {
            return result;
          }
          for (const [key, value] of Object.entries(fieldConfigObj)) {
            result.push({
              field_config_name: key,
              field_config_value: value
            });
          }
          return result;
        };

        const original_sections: any[] = sections.map((sec: any) => ({
          section_id: Number(sec.section_id),
          section_name: sec.section_name,
          master_fields: (sec.master_fields || []).map((field: any) => ({
            field_id: Number(field.field_id),
            field_name: field.field_name,
            field_code: field.field_code,
            type: field.type,
            field_config: formatFieldConfig(field.field_config)
          }))
        }));

        const final_sections: any[] = sections.map((sec: any) => ({
          section_id: Number(sec.section_id),
          is_completed: Boolean(sec.is_completed),
          section_name: sec.section_name,
          master_fields: (sec.master_fields || []).map((field: any) => ({
            field_id: Number(field.field_id),
            field_name: field.field_name,
            field_code: field.field_code,
            type: field.type,
            sort_order: Number(field.sort_order),
            is_required: Boolean(field.is_required),
            field_config: formatFieldConfig(field.field_config)
          }))
        }));

        // response.rows = [
        //   {
        //     is_show: Number(elm.is_show), // 1=> Active, 0=> Inactive
        //     original_sections,
        //     final_sections
        //   }
        // ];
        response =
          {
            is_show: Number(elm.is_show), // 1=> Active, 0=> Inactive
            original_sections,
            final_sections
          }
        ;
      }

      console.log("\n\n=======Formatted Response========\n\n" + JSON.stringify(response));
      return global.Helpers.makeSuccessServiceStatus(`Manage fields fetched successfully.`, response);

    } catch (err: any) {
      console.log(err);
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }


  async updateMapFormConfigurationService(reqData: IUpdateMapFormConfigurationRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'updateMapFormConfigurationService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

    try {
      const existingState: any = await this._masterStatesModel.findByAnyOne({
        attributes: ['compliance_report_period'],
        where: { state_id: reqData.state_id },
        raw: true
      });
      global.logs.writelog(apiname_with_trace_id, ['Find existing state result:', JSON.stringify(existingState)]);

      if (!existingState) { // CHECK STATE ID IS VALID OR NOT
        global.logs.writelog(apiname_with_trace_id, ['State not found:', reqData.state_id], 'ERROR');
        return global.Helpers.makeBadServiceStatus("Invalid State!");
      }

      let response: any = {
        is_show: 0,
        original_sections: [],
        final_sections: []
      };

      const update_map_form_conf: any = await this._mapFormConfiguration.updateMapFormConfiguration(reqData);
      global.logs.writelog(apiname_with_trace_id, ['Map Form Configuration update response:', JSON.stringify(update_map_form_conf)]);
      // console.log("\n\n=======Actual Response========\n\n"+JSON.stringify(update_map_form_conf));

      if (!update_map_form_conf || update_map_form_conf.updated_count === 0 || !update_map_form_conf.record) {
        global.logs.writelog(apiname_with_trace_id, ['Form Configuration not found for update:', JSON.stringify({ state_id: reqData.state_id, permit_category: reqData.permit_category })], 'ERROR');
        return global.Helpers.makeBadServiceStatus("Form configuration not found!");
      }

      const dbRecord: any = update_map_form_conf.record;

      const formatFieldConfig = (fieldConfigObj: any) => {
        const result: any[] = [];
        if (!fieldConfigObj || typeof fieldConfigObj !== 'object') {
          return result;
        }
        for (const [key, value] of Object.entries(fieldConfigObj)) {
          result.push({
            field_config_name: key,
            field_config_value: value
          });
        }
        return result;
      };

      const sections: any[] = Array.isArray(dbRecord.config_json) ? dbRecord.config_json : [];
      const original_sections: any[] = [];
      const final_sections: any[] = [];

      for (const sec of sections) {
        const originalFields: any[] = [];
        const finalFields: any[] = [];

        if (Array.isArray(sec.master_fields)) {
          for (const field of sec.master_fields) {
            originalFields.push({
              field_id: Number(field.field_id),
              field_name: field.field_name,
              field_code: field.field_code,
              type: field.type,
              sort_order: Number(field.sort_order),
              field_config: formatFieldConfig(field.field_config)
            });

            finalFields.push({
              field_id: Number(field.field_id),
              field_name: field.field_name,
              field_code: field.field_code,
              type: field.type,
              sort_order: Number(field.sort_order),
              is_required: Boolean(field.is_required),
              field_config: formatFieldConfig(field.field_config)
            });
          }
        }

        original_sections.push({
          section_id: Number(sec.section_id),
          section_name: sec.section_name,
          master_fields: originalFields
        });

        final_sections.push({
          section_id: Number(sec.section_id),
          is_completed: Boolean(sec.is_completed),
          section_name: sec.section_name,
          master_fields: finalFields
        });
      }

      response.is_show = Number(dbRecord.is_show);
      response.original_sections = original_sections;
      response.final_sections = final_sections;

      return global.Helpers.makeSuccessServiceStatus(`Manage fields updated successfully.`, response);

    } catch (err: any) {
      console.log(err);
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

  
  async getStatePermitListService(reqData: IStatePermitListRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'getStatePermitListService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

    try {
      let response: any = {
        count: 0,
        rows: []
      };

      // GET STATE PERMIT LIST WITH PAGINATION, FILTERING
      const { count, rows }: any = await this._masterStatesModel.getStatePermitList(reqData);
      global.logs.writelog(apiname_with_trace_id, ['State Permit list response:', JSON.stringify({ count, rows })]);

      response.count = count;

      response.rows = rows.map((elm: any) => {
        return {
          state_id: Number(elm.state_id),
          state_name: elm.state_name,
          code: elm.code,
          is_published: elm.status,
        }
      });

      return global.Helpers.makeSuccessServiceStatus(`State Permit list fetched successfully.`, response);

    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }


  async getStatePermitPriceListService(reqData: IStatePriceConfigurationListRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'getStatePermitPriceListService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

    try {
      const trimmed_state_id = String(reqData.state_id).trim();
      const request_state_id = Number(trimmed_state_id);
      const existingState: any = await this._masterStatesModel.findByAnyOne({attributes: ['state_name'], where: { state_id: request_state_id }, raw: true });
      global.logs.writelog(apiname_with_trace_id, ['Find existing state result:', JSON.stringify(existingState)]);

      if (!existingState) { // CHECK STATE ID IS VALID OR NOT
        global.logs.writelog(apiname_with_trace_id, ['State not found:', reqData.state_id], 'ERROR');
        return global.Helpers.makeBadServiceStatus("Invalid State!");
      };

      console.log("\n\n=====Existing State=====\n\n"+JSON.stringify(existingState));

      let response: any = {
        state_id: request_state_id,
        state_name: existingState.state_name,
        permits: []
      };

      
      const { count, rows }: any = await this._statePriceConfigurationModel.getStatePermitPriceList(reqData);
      global.logs.writelog(apiname_with_trace_id, ['State permit Price list response:', JSON.stringify({ count, rows })]);

      // response.count = count;
      // console.log("\n\n=======Actual Response========\n\n"+JSON.stringify(rows));
      // response.permits = rows;

      
      response.permits = rows.map((elm: any) => {
        const permit_category_id = Number(elm.permit_category);

        const result: any = {
          permit_category: permit_category_id, // 1=> Fuel, 2=> Trip, 3=> Combo Trip          
          permit_type: Number(elm.permit_type), // 1=> Instant, 2=> Click
          permit_fee: Number(elm.permit_fees).toFixed(2),
          processing_fee: Number(elm.processing_fees).toFixed(2),
          fax_delivery_fee: Number(elm.fax_delivery_fees).toFixed(2),
          overladen_fee: Number(elm.overladen_fees).toFixed(2)
        };

        return result;
      });
      console.log("\n\n=======Formatted Response========\n\n"+JSON.stringify(response));
      return global.Helpers.makeSuccessServiceStatus(`Permit configuration fetched successfully.`, response);

    } catch (err: any) {
      console.log(err);
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }


  async getCheckPermitFieldsService(reqData: ICheckPermitFieldsRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'getCheckPermitFieldsService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

    try {
      // Validate State ID
      const trimmed_state_id = String(reqData.state_id).trim();
      const request_state_id = Number(trimmed_state_id);
      const existingState: any = await this._masterStatesModel.findByAnyOne({
        attributes: ['state_name'],
        where: { state_id: request_state_id, status: 1 },
        raw: true
      });
      global.logs.writelog(apiname_with_trace_id, ['Find existing state result:', JSON.stringify(existingState)]);
      if (!existingState) {
        global.logs.writelog(apiname_with_trace_id, ['State not found or inactive:', reqData.state_id], 'ERROR');
        return global.Helpers.makeBadServiceStatus("Invalid State!");
      }

      // Validate Cart ID when cart_id > 0
      const trimmed_cart_id = String(reqData.cart_id ?? 0).trim();
      const request_cart_id = Number(trimmed_cart_id);
      if (request_cart_id > 0) {
        const existingStatePermitCart: any = await this._statePermitCart.findByAnyOne({
          attributes: ['fk_state_id'],
          where: { state_permit_cart_id: request_cart_id },
          raw: true
        });
        global.logs.writelog(apiname_with_trace_id, ['Find existing cart result:', JSON.stringify(existingStatePermitCart)]);
        if (!existingStatePermitCart) {
          global.logs.writelog(apiname_with_trace_id, ['Cart not found:', reqData.cart_id], 'ERROR');
          return global.Helpers.makeBadServiceStatus("Invalid Cart!");
        }
      }

      // Validate User ID
      const trimmed_user_id = String(reqData.user_id).trim();
      const request_user_id = Number(trimmed_user_id);
      const existingAuthUsers: any = await this._authUserModel.findByAnyOne({
        attributes: ['user_status'],
        where: { auth_user_id: request_user_id },
        raw: true
      });
      global.logs.writelog(apiname_with_trace_id, ['Find existing user result:', JSON.stringify(existingAuthUsers)]);
      if (!existingAuthUsers) {
        global.logs.writelog(apiname_with_trace_id, ['User not found:', reqData.user_id], 'ERROR');
        return global.Helpers.makeBadServiceStatus("Invalid User!");
      }

      // Fetch Price, Form Config, and Cart Data (creates cart if cart_id is 0)
      const CheckPermitFieldsDetails: any = await this._statePermitCart.getCheckPermitFields(reqData);
      global.logs.writelog(apiname_with_trace_id, ['Instant Permit Details response:', JSON.stringify(CheckPermitFieldsDetails)]);

      if (!CheckPermitFieldsDetails || !CheckPermitFieldsDetails.priceData) {
        global.logs.writelog(apiname_with_trace_id, ['Permit price configuration not found:', JSON.stringify(reqData)], 'ERROR');
        return global.Helpers.makeBadServiceStatus("Permit price configuration not found for the selected state and category!");
      }

      const { priceData, formData, cartData } = CheckPermitFieldsDetails;

      // Format config_json sections
      const rawConfigJson =
        typeof formData?.config_json === 'string'
          ? JSON.parse(formData.config_json)
          : formData?.config_json;

      const rawSections: any[] = Array.isArray(rawConfigJson) ? rawConfigJson : [];

      const formatFieldConfig = (fieldConfigObj: any) => {
        const result: any[] = [];
        if (!fieldConfigObj || typeof fieldConfigObj !== 'object') {
          return result;
        }
        for (const [key, value] of Object.entries(fieldConfigObj)) {
          result.push({
            field_config_name: key,
            field_config_value: value
          });
        }
        return result;
      };

      const sections: any[] = rawSections.map((sec: any) => ({
        section_id: Number(sec.section_id),
        is_completed: Boolean(sec.is_completed),
        section_name: sec.section_name,
        master_fields: (sec.master_fields || []).map((field: any) => ({
          field_id: Number(field.field_id),
          field_name: field.field_name,
          field_code: field.field_code,
          type: field.type,
          value: '', // Not found in the config_json field
          sort_order: Number(field.sort_order),
          is_required: Boolean(field.is_required),
          field_config: formatFieldConfig(field.field_config)
        }))
      }));

      const formatEffectiveTime = (rawTime: any): string => {
        const timeStr = String(rawTime ?? '').trim();
        if (!timeStr) return '';

        const match = timeStr.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
        if (!match) return timeStr;

        const hour24 = Number(match[1]);
        const minute = match[2];

        if (hour24 < 0 || hour24 > 23) return timeStr;

        const period = hour24 >= 12 ? 'PM' : 'AM';
        const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;

        return `${String(hour12).padStart(2, '0')}:${minute} ${period}`;
      };

      // Format Final Response
      const response: any = {
        // cart_id: Number(cartData?.state_permit_cart_id ?? request_cart_id),
        permit_category: Number(priceData.permit_category), // 1=Fuel, 2=Trip, 3=Combo
        permit_type: Number(priceData.permit_type ?? 1), // 1=Instant, 2=Click
        permit_fee: Number(priceData.permit_fees ?? 0).toFixed(2), 
        processing_fee: Number(priceData.processing_fees ?? 0).toFixed(2),
        fax_delivery_fee: Number(priceData.fax_delivery_fees ?? 0).toFixed(2),
        overladen_fee: Number(priceData.overladen_fees ?? 0).toFixed(2),
        effective_date: cartData?.effective_date ?? '',
        effective_time: cartData?.effective_time ? formatEffectiveTime(cartData.effective_time) : '',
        timezone: cartData?.timezone ?? '',
        delivery_option: Number(cartData?.delivery_type ?? 0), // 1 => Download, 2 => Email
        delivery_email: cartData?.delivery_email ?? '',
        delivery_phone: cartData?.phone ?? '',
        sections: sections
      };

      global.logs.writelog(apiname_with_trace_id, ['Formatted Response:', JSON.stringify(response)]);
      return global.Helpers.makeSuccessServiceStatus(`CheckPermitFields fetched successfully.`, response);

    } catch (err: any) {
      console.log(err);
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

} 