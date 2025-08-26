import { formatDate } from "@shared/functions/date.functions";

import { CorpSupplyItemFormModel } from "../forms/corp-supply-item.form";
import { IPricing } from "../interfaces/http/ICorpSupplyItem";

export class CorpSupplyItemPayload {
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	start_date: string;
	check_history_day: number;
	tmt: any[];
	dispensing_unit_english: number;
	dispensing_unit_local: number;
	ahfs: string;
	is_active: number;
	permission_control: string;
	default_quantity: number;
	check_history_time_unit: number;
	category: number;
	sub_category: number;
	supply_type: any;
	maximum_quantity: number;
	account_code: number;
	search_keyword: string[];
	order_confirm_text_status: string;
	order_confirm_text: string;
	item_in_hospital: string;
	check_history: string;
	instruction: string;
	instruction_local: string;
	image_ids: number[];
	pricing:IPricing;

	static mapFromFormModel(formData: CorpSupplyItemFormModel): CorpSupplyItemPayload {
		const payload = new CorpSupplyItemPayload();
		payload.item_id = formData.item_id;
		payload.item_name_english = formData.item_name_english;
		payload.item_name_local = formData.item_name_local;
		payload.start_date = formatDate(formData.start_date, "DD-MM-YYYY");
		payload.check_history_day = formData.check_history_day;
		payload.tmt = formData.tmt ?? [];
		payload.dispensing_unit_english = formData.dispensing_unit_english;
		payload.dispensing_unit_local = formData.dispensing_unit_local;
		payload.ahfs = formData.ahfs;
		payload.is_active = Number(formData.is_active);
		payload.permission_control = formData.permission_control ? "Y" : "N";
		payload.default_quantity = formData.default_quantity;
		payload.check_history_time_unit = formData.check_history_time_unit;
		payload.category = formData.category;
		payload.sub_category = formData.sub_category;
		payload.supply_type = formData.supply_type;
		payload.maximum_quantity = formData.maximum_quantity;
		payload.account_code = formData.account_code;
		payload.search_keyword = formData.search_keyword;
		payload.order_confirm_text_status = formData.order_confirm_text_status ? "Y" : "N";
		payload.order_confirm_text = formData.order_confirm_text;
		payload.item_in_hospital = formData.item_in_hospital ? "Y" : "N";
		payload.check_history = (formData?.check_history || formData?.check_history == "Y") ? "Y" : "N";
		payload.instruction = formData.instruction;
		payload.instruction_local = formData.instruction_local;
		payload.image_ids = this.mapImageIds(formData);
		payload.pricing = {
			opd_price: Number(formData.price),
			id: Number(formData.pricing_id)
		};
		return payload;
	}

	static mapImageIds(formData: CorpSupplyItemFormModel): number[] {
		const imageIds = formData.image_files?.map(image => image.id) || [];
		const QrId = formData.qr_file?.map(image => image.id) || [];
		const result = [];
		if (imageIds) {
			result.push(...imageIds);
		}
		if (QrId) {
			result.push(...QrId);
		}
		return result;
	}
}
