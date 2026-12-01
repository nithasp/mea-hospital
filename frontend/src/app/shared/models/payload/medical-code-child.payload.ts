import { MedicalCodeChildFormModal } from "../forms/medical-code-child.form";

export class MedicalCodeChild {
	id: number | null;
	master_code_id: number | null;
	code_id: string | null;
	is_active: number | null;
	english_name: string | null;
	regional_name: string | null;
	keywords: Array<any> | null;
	large_category: string | null;
	medium_category: string | null;
	chronic_disease_id: number | null;

	static mapFromFormModel(formData: MedicalCodeChildFormModal): MedicalCodeChild {
		const payload = new MedicalCodeChild();
		payload.master_code_id = formData.master_code_id;
		payload.code_id = formData.code_id;
		payload.is_active = Number(formData.is_active);
		payload.english_name = formData.english_name;
		payload.regional_name = formData.regional_name;
		payload.keywords = formData.keywords;
		payload.large_category = formData.large_category;
		payload.medium_category = formData.medium_category;
		payload.chronic_disease_id = formData.chronic_disease_id;
		return payload;
	}
}

export class MedicalCodeChildPayload {
	medical_code_child: MedicalCodeChild;

	static mapFromFormModel(formData: MedicalCodeChildFormModal): MedicalCodeChildPayload {
		const payload = new MedicalCodeChildPayload();
		payload.medical_code_child = MedicalCodeChild.mapFromFormModel(formData) || {};
		return payload;
	}
}
