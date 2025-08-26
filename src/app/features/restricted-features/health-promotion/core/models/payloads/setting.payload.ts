import { AddMemberLevelFormModel } from "../forms/member-level.form";

export class AddMemberLevelPayload {
	member_level_id: string | number;
	condition_id: number;
	amount: number;
	average_type: string;
	static mapFromFormModel(formData: AddMemberLevelFormModel): AddMemberLevelPayload {
		const payload = new AddMemberLevelPayload();
    payload.member_level_id = formData.member_level_id;
		payload.condition_id = formData.condition_id;
		payload.amount = formData.amount;
		payload.average_type = formData.average_type;
		return payload;
	}
}