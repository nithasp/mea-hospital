import { FormControl, Validators } from "@angular/forms";
import { ALPHA_NUMERIC_REGEXP, NUMBER_WITHOUT_DECIMAL_REGEXP } from "@shared/constants/regexp";
import { getCurrentLocalDateTime, parseDate } from "@shared/functions/date.functions";

import { IBucketAttachment } from "../interfaces/http/IBucketAttachment";
import { CorpSupplyItemViewModel } from "../view/corp-supply-item.view";
import { InventoryMasterInventoryItemViewModel } from "../view/inventory-master-inventory-item.view";

export interface ICorpSupplyItemForm {
	id: FormControl<number | null> | number | null;
	item_id: FormControl<string | null> | string | null;
	item_name_english: FormControl<string | null> | string | null;
	item_name_local: FormControl<string | null> | string | null;
	default_quantity: FormControl<number | null> | number | null;
	maximum_quantity: FormControl<number | null> | number | null;

	category: FormControl<number | null> | number | null;
	sub_category: FormControl<number | null> | number | null;
	type: FormControl<string | null> | string | null;
	dispensing_unit_english: FormControl<number | null> | number | null;
	dispensing_unit_local: FormControl<number | null> | number | null;
	order_confirm_text_status: FormControl<string | null> | string | null;
	order_confirm_text: FormControl<string | null> | string | null;
	item_in_hospital: FormControl<string | null> | string | null;
	search_keyword: FormControl<string[] | null> | string[] | null;
	supply_type: FormControl<number | null> | number | null;
	is_active: FormControl<string | boolean | number | null> | string | number | boolean | null;
	start_date: FormControl<string | null> | string | null;
	account_code: FormControl<number | null> | number | null;
	billing_detail_ucf_code: FormControl<string | null> | string | null;
	permission_control: FormControl<string | boolean | null> | string | boolean | null;
	check_history: FormControl<string | boolean | null> | string | boolean | null;
	check_history_day: FormControl<number | null> | number | null;
	check_history_time_unit: FormControl<number | null> | number | null;

	tmt: FormControl<number[] | null> | number[] | null;
	ahfs: FormControl<string | null> | string | null;
	instruction: FormControl<string | null> | string | null;
	instruction_local: FormControl<string | null> | string | null;
	uploaded_image: FormControl<string | null> | string | null;
	uploaded_qr_code: FormControl<string | null> | string | null;
	price?: FormControl<number | null> | number | null;
	pricing_id?: FormControl<number | null> | number | null;

  inventory_item_id: FormControl<number | null> | number | null;
  inventory_item_name: FormControl<number | null> | number | null;
	inventory_item_info: FormControl<InventoryMasterInventoryItemViewModel | null> | InventoryMasterInventoryItemViewModel | null;
}

export class CorpSupplyItemForm implements ICorpSupplyItemForm {
	id = new FormControl<number | null>(null);
	item_id = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(ALPHA_NUMERIC_REGEXP)],
		nonNullable: true
	});
	item_name_english = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	item_name_local = new FormControl<string | null>(null);
	default_quantity = new FormControl<number | null>(null, {
		validators: [Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP)]
	});
	maximum_quantity = new FormControl<number | null>(null, {
		validators: [Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP)]
	});
	category = new FormControl<number | null>(null);
	sub_category = new FormControl<number | null>(null);
	type = new FormControl<string | null>(null);
	dispensing_unit_english = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	dispensing_unit_local = new FormControl<number | null>(null);
	order_confirm_text_status = new FormControl<string | null>(null);
	order_confirm_text = new FormControl<string | null>(null, { validators: [Validators.required] });
	item_in_hospital = new FormControl<string | null>(null);
	search_keyword = new FormControl<string[] | null>([]);
	supply_type = new FormControl<number | null>(null);
	is_active = new FormControl<boolean | number | null>(true);
	start_date = new FormControl<string | null>(getCurrentLocalDateTime());
	account_code = new FormControl<number | null>(null);
	billing_detail_ucf_code = new FormControl<string | null>(null);
	permission_control = new FormControl<boolean | null>(null);
	check_history_day = new FormControl<number | null>(null);
	check_history = new FormControl<string | boolean | null>(null);
	check_history_time_unit = new FormControl<number | null>(null);

	tmt = new FormControl<number[] | null>(null);
	ahfs = new FormControl<string | null>(null);
	instruction = new FormControl<string | null>(null);
	instruction_local = new FormControl<string | null>(null);
	uploaded_image = new FormControl<string | null>(null);
	uploaded_qr_code = new FormControl<string | null>(null);
	image_Ids = new FormControl<any>(null);
	image_files = new FormControl<any>([]);
	qr_file = new FormControl<any>([]);
	price = new FormControl<number | null>(null);
	pricing_id = new FormControl<number | null>(null);

  inventory_item_id = new FormControl<number | null>(null, { validators: [Validators.required],	nonNullable: true});
  inventory_item_name = new FormControl<number | null>(null, { validators: [Validators.required],	nonNullable: true});
  inventory_item_info =  new FormControl<InventoryMasterInventoryItemViewModel | null>(null, { 	validators: [Validators.required] });
}

export class CorpSupplyItemFormModel implements ICorpSupplyItemForm {
	id: number;
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	default_quantity: number;
	maximum_quantity: number;

	category: number;
	sub_category: number;
	type: string;
	dispensing_unit_english: number;
	dispensing_unit_local: number;
	order_confirm_text_status: string;
	order_confirm_text: string;
	item_in_hospital: string;
	search_keyword: string[];
	supply_type: number;
	is_active: number | boolean;
	start_date: string;
	account_code: number;
	billing_detail_ucf_code: string;
	permission_control: boolean;
	check_history: string | boolean;
	check_history_day: number;
	check_history_time_unit: number;

	tmt: number[];
	ahfs: string;
	instruction: string;
	instruction_local: string;
	image_files: any[];
	qr_file: any[];
	image_Ids: any;
	uploaded_image: string;
	uploaded_qr_code: string;
	price?: number;
	pricing_id?: number | null;

  inventory_item_id: number;
  inventory_item_name: number;
  inventory_item_info: InventoryMasterInventoryItemViewModel;

	static mapFromViewModel(viewData: CorpSupplyItemViewModel): CorpSupplyItemFormModel {
		let formData = new CorpSupplyItemFormModel();

		formData.id = viewData.id;
		formData.item_id = viewData.item_id;
		formData.item_name_english = viewData.item_name_english;
		formData.item_name_local = viewData.item_name_local;
		formData.default_quantity = viewData.default_quantity;
		formData.maximum_quantity = viewData.maximum_quantity;
		formData.category = viewData.category_obj.id;
		formData.sub_category = viewData.sub_category_obj.id;
		formData.dispensing_unit_english = viewData.dispensing_unit_english_obj.id;
		formData.dispensing_unit_local = viewData.dispensing_unit_local_obj.id;
		formData.order_confirm_text_status = viewData.order_confirm_text_status;
		formData.order_confirm_text = viewData.order_confirm_text;
		formData.item_in_hospital = viewData.item_in_hospital;
		formData.search_keyword = viewData.search_keyword;
		formData.supply_type = viewData.supply_type_obj.id;
		formData.is_active = viewData.is_active ? true : false;
		formData.start_date = parseDate(viewData.start_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.account_code = viewData.account_code.id;
		formData.permission_control = viewData.permission_control;
		formData.check_history = viewData?.check_history === "Y";
		formData.check_history_day = viewData.check_history_day;
		formData.check_history_time_unit = viewData.check_history_time_unit;
		formData.tmt = viewData.tmt;
		formData.ahfs = viewData.ahfs;
		formData.instruction = viewData.instruction;
		formData.instruction_local = viewData.instruction_local;
		formData.image_files = viewData.images_obj.filter((file: IBucketAttachment) => file.type === "image");
		formData.qr_file = viewData.images_obj.filter((file: IBucketAttachment) => file.type === "qr");
		formData.price = viewData.pricing.opd_price;
		formData.pricing_id = viewData.pricing.id;

    formData.inventory_item_id = viewData.inventory_item_info.id;
    formData.inventory_item_name = viewData.inventory_item_info.id;
    formData.inventory_item_info = viewData.inventory_item_info;
    
		return formData;
	}
}
