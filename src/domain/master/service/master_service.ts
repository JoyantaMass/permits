import { Op, where } from "sequelize";
import {  IColorAddEditControllerRequest, IColorAddEditDBRequest, IColorAddEditResponse, IColorListControllerRequest, IGetColorListResponse, IStateListControllerRequest, IGetStateListResponse } from "../interface/master_interface";

import { MasterColorSwatchesModel } from '../models/model.master_color_swatches';
import { MasterStatesModel } from '../models/model.master_states';

export class MasterService {

  private _masterColorSwatchesModel = new MasterColorSwatchesModel();
  private _masterStatesModel = new MasterStatesModel();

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
    const apiname_with_trace_id: string = 'getColourListService - ' + global.Helpers.getTraceID(reqData);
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
          code: elm.hex_code,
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


} 