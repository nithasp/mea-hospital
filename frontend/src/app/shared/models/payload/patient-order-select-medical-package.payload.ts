import { MedicalPackageViewModel } from "../view/medical-package.view";

export class PatientOrderSelectMedicalPackagePayload {
	patient_id: string;
	visit_id: string;
	is_custom: boolean;
	is_active: number;
	search_keyword: string;
	total_package_price: number | null;
	is_order_placed: number;
	package_complete_status: number;
	medical_package_id: number;

	static mapFromViewModel(
		viewData: MedicalPackageViewModel,
		patientId: string,
		visitId: string
	): PatientOrderSelectMedicalPackagePayload {
		const payload: PatientOrderSelectMedicalPackagePayload = new PatientOrderSelectMedicalPackagePayload();

		payload.patient_id = patientId;
		payload.visit_id = visitId;
		payload.is_custom = viewData.is_custom_price;
		payload.is_active = viewData.is_active ?? 1;
		payload.search_keyword = "";
		payload.total_package_price = viewData.total_price ?? null;
		payload.is_order_placed = 0;
		payload.package_complete_status = 0;
		payload.medical_package_id = viewData.id;

		return payload;
	}
}
