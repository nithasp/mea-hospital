import { AddMedicalFeeDiseaseModalFormModel } from "../forms/add-medical-fee-disease-modal.form";

export class AddMedicalFeeDiseaseModalPayload {
	disease_id: number;
	disease_code: string;
	disease_name: string;
	amount: number;

	static mapFromFormModel(formData: AddMedicalFeeDiseaseModalFormModel): AddMedicalFeeDiseaseModalPayload {
		const payload = new AddMedicalFeeDiseaseModalPayload();
		payload.disease_id = formData.disease_id;
		payload.disease_code = formData.disease_code;
		payload.disease_name = formData.disease_name;
		payload.amount = formData.amount;
		return payload;
	}
}
