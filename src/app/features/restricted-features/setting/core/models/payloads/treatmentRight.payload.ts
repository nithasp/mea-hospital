import { TreatmentRightFormModel } from "../forms/treatmentRight.form";

export class AddTreatmentRightPayload {
	id: number | null;
	rights: string;
	type_rights: string;
	amount: number;

	static mapFromFormModel(formData: TreatmentRightFormModel): AddTreatmentRightPayload {
		const payload = new AddTreatmentRightPayload();
		payload.id = formData.id;
		payload.rights = formData.rightId.toString();
		payload.type_rights = formData.typeRightId.toString();
		payload.amount = formData.amount;
		return payload;
	}
}

export class UpdateTreatmentRightPayload {
	id: number;
	amount: number;

	static mapFromFormModel(formData: TreatmentRightFormModel): UpdateTreatmentRightPayload {
		const payload = new UpdateTreatmentRightPayload();
		payload.id = formData.id || 0;
		payload.amount = formData.amount;
		return payload;
	}
}

// NOTE: example from postman
// API: {{mea}}/v1/master/add-referral-welfare
// at: Wed, 11 Oct 2023 14:06:45 GMT
// example = {
// 	rights: "1", // 1=ค่าห้อง/ค่าอาหาร 2=ล้างไต
// 	type_rights: "1", // 1=พนักงาน 2=ครอบครัว
// 	amount: 1500
// };
