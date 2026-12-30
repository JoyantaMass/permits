import { Request, Response } from "express";
import { MasterService } from "../service/master_service";
import { IColorAddEditControllerRequest, IColorListControllerRequest, IStateListControllerRequest, IStatePriceConfigurationListRequest, IStatePriceConfigurationUpdateRequest, IStateInventoryAddRequest, IStateInventoryHistoryRequest, IPermitInventoryRequest, IMapFormConfigurationRequest, IUpdateMapFormConfigurationRequest, IStatePermitListRequest, IStatePermitPriceListRequest, ICheckPermitFieldsRequest } from "../interface/master_interface";

export class MasterControllerAdmin {
  private _masterService = new MasterService();

  constructor() { }

  initLog() {
    global.logs.logObj.file_name = "V1-MasterControllerAdmin";
    global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
  }

  /**
   * 
   * @Developer: Anjali Show
   * @Date: 2025-01-01
   * @Function: Add Edit Color Controller
   */
  public addEditColorController = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'addEditColourController' + global.Helpers.getTraceID(request.body);

    try {
      global.logs.writelog(apiname_with_trace_id, ["Request Body:", JSON.stringify(request.body)]);

      // REQUEST OBJECT ACCORDING TO REQUIREMENT
      const requestParam: IColorAddEditControllerRequest = {
        color_id: request.body.color_id,
        color_name: request.body.color_name,
        hex_code: request.body.hex_code,
        status: request.body.status,
        user_id: global.Helpers.decryptId(request.body.loginDetails.verifiedData.param.user_id)
      };

      const addEditColorResponse = await this._masterService.addEditColorService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(addEditColorResponse)]);

      if (addEditColorResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(addEditColorResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, addEditColorResponse.data_sets, addEditColorResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", addEditColorResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, addEditColorResponse.status_message);
      }

    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }

  /**
   * 
   * @Developer: Anjali Show
   * @Date: 2025-01-01
   * @Function: Colour List Controller with pagination and sorting 
  */
  public colorListController = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'colourListController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try {
      global.logs.writelog(apiname_with_trace_id, ["Request Body:", JSON.stringify(request.body)]);

      // REQUEST OBJECT ACCORDING TO REQUIREMENT
      const requestParam: IColorListControllerRequest = {
        first: request.body.first,
        rows: request.body.rows,
        status: request.body.status,
        globalFilter: request.body.globalFilter,
        sortOrder: request.body.sortOrder,
        sortField: request.body.sortField
      };
      
      const colorListResponse: any = await this._masterService.getColorListService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(colorListResponse)]);

      if (colorListResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(colorListResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, colorListResponse.data_sets, colorListResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", colorListResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, colorListResponse.status_message);
      }
    } catch (error: any) {
      // console.log(error);
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }






  public stateListController = async (request: Request, response: Response) => {
    // console.log(JSON.stringify(request.body));
    this.initLog();
    const apiname_with_trace_id: string = 'stateListController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try{
      const requestParam: IStateListControllerRequest = {
                first: request.body.first,
                rows: request.body.rows,
                sortField: request.body.sortField,
                sortOrder: request.body.sortOrder,
                filters: {
                    permit_type: request.body.filters?.permit_type,
                },
                globalFilter: request.body.globalfilter,
            };
      const stateListResponse: any = await this._masterService.getStateListService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(stateListResponse)]);
      // console.log(JSON.stringify(stateListResponse));

      if (stateListResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(stateListResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, stateListResponse.data_sets, stateListResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", stateListResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, stateListResponse.status_message);
      }
    } catch (error: any) {
      console.log(error);
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }


  public statePriceConfigurationListController = async (request: Request, response: Response) => {
    // console.log(JSON.stringify(request.body));
    this.initLog();
    const apiname_with_trace_id: string = 'statePriceConfigurationListController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try{
      const requestParam: IStatePriceConfigurationListRequest = {
                state_id: request.body.state_id,
            };
      const statePriceConfigurationListResponse: any = await this._masterService.getStatePriceConfigurationListService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(statePriceConfigurationListResponse)]);
      // console.log(JSON.stringify(stateListResponse));

      if (statePriceConfigurationListResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(statePriceConfigurationListResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, statePriceConfigurationListResponse.data_sets, statePriceConfigurationListResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", statePriceConfigurationListResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, statePriceConfigurationListResponse.status_message);
      }
    } catch (error: any) {
      console.log(error);
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }


  public statePriceConfigurationUpdateController = async (request: Request, response: Response) => {
    // console.log(JSON.stringify(request.body));
    this.initLog();
    const apiname_with_trace_id: string = 'statePriceConfigurationUpdateController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try{
      const requestParam: IStatePriceConfigurationUpdateRequest = {
                state_id: request.body.state_id,
                compliance_report_period: request.body.compliance_report_period,
                permits_price_configuration: request.body.permits_price_configuration,
            };
      const statePriceConfigurationUpdateResponse: any = await this._masterService.updateStatePriceConfigurationService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(statePriceConfigurationUpdateResponse)]);
      // console.log(JSON.stringify(statePriceConfigurationUpdateResponse));

      if (statePriceConfigurationUpdateResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(statePriceConfigurationUpdateResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, statePriceConfigurationUpdateResponse.data_sets, statePriceConfigurationUpdateResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", statePriceConfigurationUpdateResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, statePriceConfigurationUpdateResponse.status_message);
      }
    } catch (error: any) {
      console.log(error);
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }


  public stateInventoryAddController = async (request: Request, response: Response) => {
    // console.log(JSON.stringify(request.body));
    this.initLog();
    const apiname_with_trace_id: string = 'stateInventoryAddController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try{
      const requestParam: IStateInventoryAddRequest = {
                state_id: request.body.state_id,
                permit_category: request.body.permit_category,
                prefix: request.body.prefix,
                start_number: request.body.start_number,
                total_permit: request.body.total_permit
            };
      const stateInventoryAddResponse: any = await this._masterService.addStateInventoryService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(stateInventoryAddResponse)]);
      // console.log(JSON.stringify(stateInventoryAddResponse));

      if (stateInventoryAddResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(stateInventoryAddResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, stateInventoryAddResponse.data_sets, stateInventoryAddResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", stateInventoryAddResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, stateInventoryAddResponse.status_message);
      }
    } catch (error: any) {
      console.log(error);
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }


  public stateInventoryHistoryListController = async (request: Request, response: Response) => {
    // console.log(JSON.stringify(request.body));
    this.initLog();
    const apiname_with_trace_id: string = 'stateInventoryHistoryListController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try{
      const requestParam: IStateInventoryHistoryRequest = {
                first: request.body.first,
                rows: request.body.rows,
                sortField: request.body.sortField,
                sortOrder: request.body.sortOrder,
                filters: request.body.filters,
                globalFilter: request.body.globalfilter
            };
      const stateInventoryHistoryListResponse: any = await this._masterService.getInventoryHistoryListService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(stateInventoryHistoryListResponse)]);
      // console.log(JSON.stringify(stateInventoryHistoryListResponse));

      if (stateInventoryHistoryListResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(stateInventoryHistoryListResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, stateInventoryHistoryListResponse.data_sets, stateInventoryHistoryListResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", stateInventoryHistoryListResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, stateInventoryHistoryListResponse.status_message);
      }
    } catch (error: any) {
      console.log(error);
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }


  public permitInventoryListController = async (request: Request, response: Response) => {
    // console.log(JSON.stringify(request.body));
    this.initLog();
    const apiname_with_trace_id: string = 'permitInventoryListController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try{
      const requestParam: IPermitInventoryRequest = {
                first: request.body.first,
                rows: request.body.rows,
                sortField: request.body.sortField,
                sortOrder: request.body.sortOrder,
                filters: request.body.filters,
                globalFilter: request.body.globalfilter
            };
      const stateInventoryHistoryListResponse: any = await this._masterService.getPermitInventoryListService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(stateInventoryHistoryListResponse)]);
      // console.log(JSON.stringify(stateInventoryHistoryListResponse));

      if (stateInventoryHistoryListResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(stateInventoryHistoryListResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, stateInventoryHistoryListResponse.data_sets, stateInventoryHistoryListResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", stateInventoryHistoryListResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, stateInventoryHistoryListResponse.status_message);
      }
    } catch (error: any) {
      console.log(error);
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }


  public mapFormConfigurationController = async (request: Request, response: Response) => {
    // console.log(JSON.stringify(request.body));
    this.initLog();
    const apiname_with_trace_id: string = 'permitInventoryListController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try{
      const requestParam: IMapFormConfigurationRequest = {
                permit_category: request.body.permit_category,
                state_id: request.body.state_id
            };
      const mapFormConfigurationResponse: any = await this._masterService.getMapFormConfigurationService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(mapFormConfigurationResponse)]);
      // console.log(JSON.stringify(mapFormConfigurationResponse));

      if (mapFormConfigurationResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(mapFormConfigurationResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, mapFormConfigurationResponse.data_sets, mapFormConfigurationResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", mapFormConfigurationResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, mapFormConfigurationResponse.status_message);
      }
    } catch (error: any) {
      console.log(error);
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }


  public mapFormConfigurationUpdateController = async (request: Request, response: Response) => {
    // console.log(JSON.stringify(request.body));
    this.initLog();
    const apiname_with_trace_id: string = 'mapFormConfigurationUpdateController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try{
      const requestParam: IUpdateMapFormConfigurationRequest = {
        permit_category: request.body.permit_category,
        state_id: request.body.state_id,
        is_show: request.body.is_show,
        final_sections: request.body.final_sections,
      };
      const mapFormConfigurationUpdateResponse: any = await this._masterService.updateMapFormConfigurationService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(mapFormConfigurationUpdateResponse)]);
      // console.log(JSON.stringify(mapFormConfigurationUpdateResponse));

      if (mapFormConfigurationUpdateResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(mapFormConfigurationUpdateResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, mapFormConfigurationUpdateResponse.data_sets, mapFormConfigurationUpdateResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", mapFormConfigurationUpdateResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, mapFormConfigurationUpdateResponse.status_message);
      }
    } catch (error: any) {
      console.log(error);
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }


  public statePermitListController = async (request: Request, response: Response) => {
    // console.log(JSON.stringify(request.body));
    this.initLog();
    const apiname_with_trace_id: string = 'statePermitListController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try{
      const requestParam: IStatePermitListRequest = {
                first: request.body.first,
                rows: request.body.rows,
                globalFilter: request.body.globalfilter,
            };
      const statePermitListResponse: any = await this._masterService.getStatePermitListService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(statePermitListResponse)]);
      // console.log(JSON.stringify(statePermitListResponse));

      if (statePermitListResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(statePermitListResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, statePermitListResponse.data_sets, statePermitListResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", statePermitListResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, statePermitListResponse.status_message);
      }
    } catch (error: any) {
      console.log(error);
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }


  public statePermitPriceListController = async (request: Request, response: Response) => {
    // console.log(JSON.stringify(request.body));
    this.initLog();
    const apiname_with_trace_id: string = 'statePermitPriceListController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try{
      const requestParam: IStatePermitPriceListRequest = {
                state_id: request.body.state_id,
            };
      const statePermitPriceListResponse: any = await this._masterService.getStatePermitPriceListService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(statePermitPriceListResponse)]);
      // console.log(JSON.stringify(stateListResponse));

      if (statePermitPriceListResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(statePermitPriceListResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, statePermitPriceListResponse.data_sets, statePermitPriceListResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", statePermitPriceListResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, statePermitPriceListResponse.status_message);
      }
    } catch (error: any) {
      console.log(error);
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }



  public checkPermitFieldsController = async (request: Request, response: Response) => {
    // console.log(JSON.stringify(request.body));
    this.initLog();
    const apiname_with_trace_id: string = 'checkPermitFieldsController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try{
      const requestParam: ICheckPermitFieldsRequest = {
                cart_id: request.body.cart_id,
                permit_category: request.body.permit_category,
                state_id: request.body.state_id,
                user_id: request.body.user_id,
            };
      const checkPermitFieldsResponse: any = await this._masterService.getCheckPermitFieldsService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(checkPermitFieldsResponse)]);
      // console.log(JSON.stringify(stateListResponse));

      if (checkPermitFieldsResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(checkPermitFieldsResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, checkPermitFieldsResponse.data_sets, checkPermitFieldsResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", checkPermitFieldsResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, checkPermitFieldsResponse.status_message);
      }
    } catch (error: any) {
      console.log(error);
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }
  
} 