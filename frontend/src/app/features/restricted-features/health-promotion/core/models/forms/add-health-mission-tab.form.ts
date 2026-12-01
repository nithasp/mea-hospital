import { FormControl, Validators } from "@angular/forms";

import { IHealthComunity } from "../../interfaces/http/IHealthComunity";

interface IAddHealthMissionTabForm {
	title: FormControl<string | null> | string | null;
	status_id: FormControl<number | null> | number | null;
	status_name: FormControl<string | null> | string | null;
	detail: FormControl<string | null> | string | null;
	type_reward_id: FormControl<number | null> | number | null;
	type_reward_name: FormControl<string | null> | string | null;
	amount_coin: FormControl<number | null> | number | null;
	mission_condition_id: FormControl<number | null> | number | null;
	mission_condition_name: FormControl<string | null> | string | null;
	amount: FormControl<number | null> | number | null;
	business_type_id: FormControl<number | null> | number | null;
	business_type_name: FormControl<string | null> | string | null;
	is_edit_picture: FormControl<boolean | null> | boolean | null;
  picture: FormControl<number | null> | string | number | null;
}

export class AddHealthMissionTabForm implements IAddHealthMissionTabForm {
	title = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	status_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	status_name = new FormControl<string | null>(null);
	detail = new FormControl<string | null>(null);
	type_reward_id = new FormControl<number | null>(null);
	type_reward_name = new FormControl<string | null>(null);
	amount_coin = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	mission_condition_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	mission_condition_name = new FormControl<string | null>(null);
	amount = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	business_type_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	business_type_name = new FormControl<string | null>(null);
	is_edit_picture = new FormControl<boolean | null>(false);
  picture = new FormControl<number | null>(null);
}

export class AddHealthMissionTabFormModel implements IAddHealthMissionTabForm {
	title: string;
	status_id: number;
	status_name: string;
	detail: string;
	type_reward_id: number;
	type_reward_name: string;
	amount_coin: number;
	mission_condition_id: number;
	mission_condition_name: string;
	amount: number;
	business_type_id: number;
	business_type_name: string;
	is_edit_picture: boolean;
  picture: number | any;
	static mapFromViewModel(viewData: IHealthComunity): AddHealthMissionTabFormModel {
		const formData = new AddHealthMissionTabFormModel();
		formData.title = viewData.title;
		formData.status_id = viewData.status.id;
		formData.status_name = viewData.status.status;
		formData.detail = viewData.detail;
		formData.type_reward_id = viewData.type_reward.id;
		formData.type_reward_name = viewData.type_reward.type;
		formData.mission_condition_id = viewData.mission_condition.id;
		formData.mission_condition_name = viewData.mission_condition.name;
		formData.amount = viewData.amount;
		formData.business_type_id = viewData.business_type.id;
		formData.business_type_name = viewData.business_type.type;
		formData.amount_coin = viewData.amount_coin;
		formData.is_edit_picture = viewData.is_edit_picture;
    formData.picture = viewData.picture;
		return formData;
	}
}
