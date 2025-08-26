import { FormControl, Validators } from "@angular/forms";

import { IHealthComunity } from "../../interfaces/http/IHealthComunity";
import { IMissionRewardType } from "../../interfaces/http/IMissionRewardType";

interface ISelectHealthRewardModalForm {
	id: FormControl<number | null> | number | null;
	reward_condition_id: FormControl<number | null> | number | null;
	reward_id: FormControl<number | null> | number | null;
	running_no: FormControl<string | null> | string | null;
	name: FormControl<string | null> | string | null;
	description_th: FormControl<string | null> | string | null;
	reward_status: FormControl<number | string | null> | string | number | null;
	reward_type: FormControl<IMissionRewardType | null> | IMissionRewardType | null;
	reward_type_id: FormControl<number | null> | number | null;
	reward_type_name: FormControl<string | null> | string | null;
	amount: FormControl<number | string | null> | string | number | null;
	amount_stock: FormControl<number | null> | number | null;
	unique_index: FormControl<number | null> | number | null;
	start_index: FormControl<number | null> | number | null;
	end_index: FormControl<number | null> | number | null;
	reward_index: FormControl<number | null> | number | null;
	healthy_score_start: FormControl<number | null> | number | null;
	healthy_score_end: FormControl<number | null> | number | null;
}

export class SelectHealthRewardModalForm implements ISelectHealthRewardModalForm {
	id = new FormControl<number | null>(null);
	reward_condition_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	reward_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	running_no = new FormControl<string | null>(null);
	name = new FormControl<string | null>(null);
	description_th = new FormControl<string | null>(null);
	reward_type = new FormControl<IMissionRewardType | null>(null);
	reward_type_id = new FormControl<number | null>(null);
	reward_type_name = new FormControl<string | string | null>(null);
	amount = new FormControl<number | string | null>(null);
	amount_stock = new FormControl<number | null>(null);
	unique_index = new FormControl<number | null>(null);
	start_index = new FormControl<number | null>(null);
	end_index = new FormControl<number | null>(null);
	reward_status = new FormControl<number | string | null>(null);
	reward_index = new FormControl<number | null>(null);
	healthy_score_start = new FormControl<number | null>(null);
	healthy_score_end = new FormControl<number | null>(null);
}

export class SelectHealthRewardModalFormModel implements ISelectHealthRewardModalForm {
	id: number;
	reward_condition_id: number;
	reward_id: number;
	running_no: string;
	name: string;
	description_th: string;
	reward_status: number | string;
	reward_type: IMissionRewardType;
	reward_type_id: number;
	reward_type_name: string;
	amount: number | string;
	amount_stock: number;
	unique_index: number;
	start_index: number;
	end_index: number;
	reward_index: number;
	healthy_score_start: number;
	healthy_score_end: number;
	static mapFromViewModel(viewData: IHealthComunity): SelectHealthRewardModalFormModel {
		const formData = new SelectHealthRewardModalFormModel();
		formData.id = viewData.id;
		formData.reward_condition_id = viewData.reward_condition_id;
		formData.reward_id = viewData.reward_id;
		formData.running_no = viewData.running_no;
		formData.name = viewData.name;
		formData.description_th = viewData.description_th;
		formData.reward_status = viewData.reward_status;
		formData.reward_type = viewData.reward_type;
		formData.reward_type_id = viewData.reward_type.id;
		formData.reward_type_name = viewData.reward_type.type;
		formData.amount = viewData.amount;
		formData.amount_stock = viewData.amount_stock;
		formData.unique_index = viewData.unique_index;
		formData.start_index = viewData.start_index;
		formData.end_index = viewData.end_index;
		formData.reward_index = viewData.reward_index;
		formData.healthy_score_start = viewData.healthy_score_start;
		formData.healthy_score_end = viewData.healthy_score_end;
		return formData;
	}
}
