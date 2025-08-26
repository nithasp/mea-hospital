/*radiology.viewmodel.ts*/

import { format } from "date-fns";

import { ModalityInvestigation, PatientInvestigation } from "../interfaces/http/IRadiology";

export class RadiologyViewModel {
	id: string;
	visit_no: string;
	visit_type: string;
	patient_id: string;
	patient_name: string;
	doctor_name: string;
	department: string;
	created_at: string;
	updated_at: string;
	all_check_in: boolean;
	severity: string;
	exam: { [key: string]: any[] };
	payer_type: string;

	static mapFromModel(model: PatientInvestigation): RadiologyViewModel | null {
		if (!model || !model.examination_details) {
			return null;
		}
		const viewModel = new RadiologyViewModel();
		viewModel.id = model.id.toString();
		viewModel.visit_no = model.visit_no;
		viewModel.visit_type = model.visit_type;
		viewModel.patient_id = model.patient_id.toString();
		viewModel.patient_name = model.patient_name;
		viewModel.doctor_name = model.doctor_name;
		viewModel.department = model.department;
		viewModel.created_at = format(new Date(model.created_at), "dd-MM-yyyy HH:mm");
		viewModel.updated_at = format(new Date(model.updated_at), "dd-MM-yyyy HH:mm");
		viewModel.severity = model.severity;
		viewModel.exam = ExamViewModel.mapFromModel(model.examination_details);
		viewModel.all_check_in = model.all_check_in;
		viewModel.payer_type = model.payer_type;
		return viewModel;
	}
}

export class ExamViewModel {
	data: { [key: string]: any[] };

	constructor(data: { [key: string]: any[] }) {
		this.data = data;
	}

	static mapFromModel(data: ModalityInvestigation[]) {
		const result = data.reduce((acc, cur) => {
			const key = cur.modality.title;
			const value = cur.procedure.title;
			const status = cur.status;
			const item_ids = cur.id;
			const is_checkIn = cur.checked_in_at;

			// @ts-ignore
			if (acc[key]) {
				// @ts-ignore
				acc[key].push({ value, status, item_ids, is_checkIn });
				// return acc
				return { ...acc };
			}

			return { ...acc, [key]: [{ value, status, item_ids, is_checkIn }] };
		}, {});
		return new ExamViewModel(result).data;
	}
}
