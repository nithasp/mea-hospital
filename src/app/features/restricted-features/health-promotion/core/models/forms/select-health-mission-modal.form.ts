import { FormControl, Validators } from "@angular/forms";

import { IHealthComunity } from "../../interfaces/http/IHealthComunity";
import { IBusinessType, IMissionCondition } from "../../interfaces/http/IHealthMissionList";
import { IMissionRewardType } from "../../interfaces/http/IMissionRewardType";
import { IStatus } from "../../interfaces/http/IStatus";

interface ISelectHealthMissionModalForm {
	id: FormControl<number | null> | number | null;
	mission_id: FormControl<number | null> | number | null;
	picture: FormControl<string | number | null> | number | string | null;
	title: FormControl<string | null> | string | null;
	status: FormControl<IStatus | null> | IStatus | null;
	status_id: FormControl<number | null> | number | null;
	status_name: FormControl<string | null> | string | null;
	detail: FormControl<string | null> | string | null;
	type_reward: FormControl<IMissionRewardType | null> | IMissionRewardType | null;
	type_reward_id: FormControl<number | null> | number | null;
	type_reward_name: FormControl<string | null> | string | null;
	mission_condition_id: FormControl<number | null> | number | null;
	mission_condition_name: FormControl<string | null> | string | null;
	business_type: FormControl<IBusinessType | null> | IBusinessType | null;
	business_type_id: FormControl<number | null> | number | null;
	business_type_name: FormControl<string | null> | string | null;
	member_level: FormControl<number[] | null> | number[] | null;
	member_level_name: FormControl<string[] | null> | string[] | null;
	special_officer: FormControl<number[] | null> | number[] | null;
	average_mission: FormControl<number | null> | number | null;
	amount: FormControl<number | null> | number | null;
	amount_coin: FormControl<number | null> | number | null;
}

export class SelectHealthMissionModalForm implements ISelectHealthMissionModalForm {
	id = new FormControl<number | null>(null);
	mission_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	picture = new FormControl<string | number | null>(null);
	title = new FormControl<string | null>(null);
	status = new FormControl<IStatus | null>(null);
	status_id = new FormControl<number | null>(null);
	status_name = new FormControl<string | null>(null);
	detail = new FormControl<string | null>(null);
	type_reward = new FormControl<IMissionRewardType | null>(null);
	type_reward_id = new FormControl<number | null>(null);
	type_reward_name = new FormControl<string | null>(null);
	mission_condition = new FormControl<IMissionCondition | null>(null);
	mission_condition_id = new FormControl<number | null>(null);
	mission_condition_name = new FormControl<string | null>(null);
	mission_condition_counting_unit = new FormControl<string | null>(null);
	business_type = new FormControl<IBusinessType | null>(null);
	business_type_id = new FormControl<number | null>(null);
	business_type_name = new FormControl<string | null>(null);
	amount = new FormControl<number | null>(null);
	member_level = new FormControl<number[] | null>(null, {
		validators: [Validators.required]
	});
	member_level_name = new FormControl<string[] | null>(null);
	special_officer = new FormControl<number[] | null>(null);
	average_mission = new FormControl<number | null>(null);
	amount_coin = new FormControl<number | null>(null);
}

export class SelectHealthMissionModalFormModel implements ISelectHealthMissionModalForm {
	id: number;
	mission_id: number;
	picture: string | number;
	title: string;
	status: IStatus;
	status_id: number;
	status_name: string;
	detail: string;
	type_reward: IMissionRewardType;
	type_reward_id: number;
	type_reward_name: string;
	mission_condition: IMissionCondition;
	mission_condition_id: number;
	mission_condition_name: string;
	mission_condition_counting_unit: string;
	business_type: IBusinessType;
	business_type_id: number;
	business_type_name: string;
	member_level: number[];
	member_level_name: string[];
	special_officer: number[];
	average_mission: number;
	amount: number;
	amount_coin: number;
	static mapFromViewModel(viewData: IHealthComunity): SelectHealthMissionModalFormModel {
		const formData = new SelectHealthMissionModalFormModel();
		formData.id = viewData.id;
		formData.mission_id = viewData.mission_id;
		formData.picture = viewData.picture;
		formData.title = viewData.title;
		formData.status = viewData.status;
		formData.status_id = viewData.status.id;
		formData.status_name = viewData.status.status;
		formData.detail = viewData.detail;
		formData.type_reward = viewData.type_reward;
		formData.type_reward_id = viewData.type_reward.id;
		formData.type_reward_name = viewData.type_reward.type;
		formData.mission_condition = viewData.mission_condition;
		formData.mission_condition_id = viewData.mission_condition.id;
		formData.mission_condition_name = viewData.mission_condition.name;
		formData.mission_condition_counting_unit = viewData.mission_condition.counting_unit;
		formData.business_type = viewData.business_type;
		formData.business_type_id = viewData.business_type.id;
		formData.business_type_name = viewData.business_type.type;
		formData.member_level = viewData.member_level;
		formData.member_level_name = viewData.member_level_name;
		formData.special_officer = viewData.special_officer;
		formData.average_mission = viewData.average_mission;
		formData.amount = viewData.amount;
		formData.amount_coin = viewData.amount_coin;
		return formData;
	}
}
