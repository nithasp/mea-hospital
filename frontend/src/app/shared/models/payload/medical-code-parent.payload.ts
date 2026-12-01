import { MedicalCodeParentFormModel } from "../forms/medical-code-parent.form";

export class MedicalCodeParent {
	code_id: string | null;
	code_name: string | null;
	is_active: number | null;

	static mapFromFormModel(formData: MedicalCodeParentFormModel): MedicalCodeParent {
		const payload = new MedicalCodeParent();
		payload.code_name = formData.code_name;
		payload.code_id = formData.code_id;
		payload.is_active = Number(formData.is_active);
		return payload;
	}
}

export class MedicalCodeParentPayload {
	medical_code_parent: MedicalCodeParent;

	static mapFromFormModel(formData: MedicalCodeParentFormModel): MedicalCodeParentPayload {
		const payload = new MedicalCodeParentPayload();
		payload.medical_code_parent = MedicalCodeParent.mapFromFormModel(formData) || {};
		return payload;
	}
}
