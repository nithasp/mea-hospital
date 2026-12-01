import { FormControl, FormGroup, Validators } from "@angular/forms";
import { InventoryMasterStockOverviewViewModel } from "../view/inventory-master-stock-overview.view";
import { getCurrentDateTime, formatDate, parseDate } from "@shared/functions";

interface IInventoryMasterStockOverviewForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<boolean | null> | boolean | null;
  stock_info: FormControl<number | null>| number | null;
  institution_uuid: FormControl<string | null>| string | null;
  institution_name: FormControl<string | null>| string | null;
  department_uuid: FormControl<string | null>| string | null;
  department_name: FormControl<string | null>| string | null;
  station_uuid: FormControl<string | null>| string | null;
  station_name: FormControl<string | null>| string | null;
  stock_id: FormControl<string | null>| string | null;
  stock_name: FormControl<string | null>| string | null;
  stock_category: FormControl<number | null>| number | null;
  stock_type: FormControl<number | null>| number | null;
  note: FormControl<string | null>| string | null;
  reference_code: FormControl<string | null>| string | null;
  cost_center: FormControl<string | null>| string | null;
  respond_cost_center: FormControl<string | null>| string | null;
  erp_stock_id: FormControl<string | null>| string | null;
  start_date: FormControl<string | null>| string | null;
  receive_by_po: FormControl<number | null>| number | null;
  tr_stock_in: FormControl<number | null>| number | null;
  tr_stock_out: FormControl<number | null>| number | null;
  purchase_request: FormControl<number | null>| number | null;
  purchase_request_prefix: FormControl<string | null>| string | null;
  adjust_stock: FormControl<number | null>| number | null;
  waiting_receive: FormControl<number | null>| number | null;  
}

export class InventoryMasterStockOverviewForm implements IInventoryMasterStockOverviewForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<boolean | null>(true);
  stock_info = new FormControl<number | null>(null);
  institution_uuid = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
  institution_name = new FormControl<string | null>(null);
  department_uuid = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
  department_name = new FormControl<string | null>(null);
  station_uuid = new FormControl<string | null>(null);
  station_name = new FormControl<string | null>(null);
  stock_id = new FormControl<string | null>(null,{
		validators: [Validators.required],
		nonNullable: true
	});
  stock_name = new FormControl<string | null>(null,{
    validators: [Validators.required],
		nonNullable: true
  });
  stock_category = new FormControl<number | null>(null);
  stock_type = new FormControl<number | null>(null);
  note = new FormControl<string | null>(null);
  reference_code = new FormControl<string | null>(null);
  cost_center = new FormControl<string | null>(null);
  respond_cost_center = new FormControl<string | null>(null);
  erp_stock_id = new FormControl<string | null>(null);
  start_date = new FormControl<string | null>(getCurrentDateTime("YYYY-MM-DD"), { validators: [Validators.required] });
  receive_by_po = new FormControl<number | null>(null);
  tr_stock_in = new FormControl<number | null>(null);
  tr_stock_out = new FormControl<number | null>(null);
  purchase_request = new FormControl<number | null>(null);
  purchase_request_prefix = new FormControl<string | null>(null);
  adjust_stock = new FormControl<number | null>(null);
  waiting_receive = new FormControl<number | null>(null);
}

export class InventoryMasterStockOverviewFormModel {
	id: number;
	is_active: boolean;
  stock_info: number;
  institution_uuid: string;
  institution_name: string;
  department_uuid: string;
  department_name: string;
  station_uuid: string;
  station_name: string;
  stock_id: string;
  stock_name: string;
  stock_category: number;
  stock_type: number;
  note: string;
  reference_code: string;
  cost_center: string;
  respond_cost_center: string;
  erp_stock_id: string;
  start_date: string;
  receive_by_po: number;
  tr_stock_in: number;
  tr_stock_out: number;
  purchase_request: number;
  purchase_request_prefix: string;
  adjust_stock: number;
  waiting_receive: number;

	static mapFromViewModel(viewData: InventoryMasterStockOverviewViewModel): InventoryMasterStockOverviewFormModel {
		const formData = new InventoryMasterStockOverviewFormModel();

		formData.id = viewData.id;
		formData.is_active = !!viewData.is_active;
    formData.stock_info = viewData.stock_info?.id;
    formData.institution_uuid = viewData.institution_uuid;
    formData.institution_name = viewData.institution_name;
    formData.department_uuid = viewData.department_uuid;
    formData.department_name = viewData.department_name;
    formData.station_uuid = viewData.station_uuid;
    formData.station_name = viewData.station_name;
    formData.stock_id = viewData.stock_id;
    formData.stock_name = viewData.stock_name;
    formData.stock_category = viewData.stock_category?.id ?? null
    formData.stock_type = viewData.stock_type?.id;
    formData.note = viewData.note;
    formData.reference_code = viewData.reference_code;
    formData.cost_center = viewData.cost_center;
    formData.respond_cost_center = viewData.respond_cost_center;
    formData.erp_stock_id = viewData.erp_stock_id;
    formData.start_date = (viewData.start_date) ? formatDate(parseDate(viewData.start_date,"DD-MM-YYYY"), "YYYY-MM-DD") : "";
    formData.receive_by_po = (viewData.receive_by_po) ? 1 : 0;
    formData.tr_stock_in = (viewData.tr_stock_in) ? 1 : 0; 
    formData.tr_stock_out = (viewData.tr_stock_out)? 1 : 0;
    formData.purchase_request = (viewData.purchase_request) ? 1 : 0; 
    formData.purchase_request_prefix = viewData.purchase_request_prefix;
    formData.adjust_stock = (viewData.adjust_stock)? 1 : 0; 
    formData.waiting_receive = (viewData.waiting_receive )? 1 : 0; 

		return formData;
	}
}
