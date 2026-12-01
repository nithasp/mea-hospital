import { AddHealthMissionTabFormModel } from "../forms/add-health-mission-tab.form";

export class AddHealthMissionPayload {
	title: string;
	status: number;
	detail: string;
	type_reward: number | string;
	amount_coin: number;
	mission_condition_id: number;
	amount: number | string;
	business_type_id: number;
	is_edit_picture: boolean;
  picture: string| number;
	static mapFromFormModel(formData: AddHealthMissionTabFormModel): AddHealthMissionPayload {
		const payload = new AddHealthMissionPayload();
		payload.title = formData.title;
		payload.status = formData.status_id;
		payload.detail = formData.detail;
		payload.type_reward = formData.type_reward_id;
		payload.amount_coin = formData.amount_coin;
		payload.mission_condition_id = formData.mission_condition_id;
		payload.amount = formData.amount;
		payload.business_type_id = formData.business_type_id;
		payload.is_edit_picture = formData.is_edit_picture;
    payload.picture = formData.picture;
		return payload;
	}
}


export class EditHealthMissionStatusPayload {
	title: string;
	status: number;
	detail: string;
	type_reward: number | string;
	amount_coin: number;
	mission_condition_id: number;
	amount: number | string;
	business_type_id: number;

	static mapFromFormModel(data: any): any {
		const payload = new AddHealthMissionPayload();
		payload.title = data.title;
		payload.status = data.status;
		payload.detail = data.detail;
		payload.type_reward = data.type_reward.id;
		payload.amount_coin = data.amount_coin;
		payload.mission_condition_id = data.mission_condition.id;
		payload.amount = data.amount;
		payload.business_type_id = data.business_type.id;
		return payload;
	}
}