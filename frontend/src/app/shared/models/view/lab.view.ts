/*lab.viewmodel.ts*/

import { formatDateTime } from "@shared/functions/date.functions";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { ExaminationDetail, PatientInvestigation } from "../interfaces/http/ILab";

export class LabViewModel {
	id: string;
	patient_id: string;
	doctor_id: string;
	doctor_uuid: any;
	note: any;
	visit_no: string;
	visit_type: string;
	patient_name: string;
	doctor_name: string;
	department: string;
	is_block: boolean;
	created_at: string;
	updated_at: string;
	exam: { [key: string]: IChipSet[] };
	examination_id?: any;
	lab_class_id?: any;
	lab_item_id?: any;
	status: any;
	severity: any;
	canceled_reason: any;

	static mapFromModel(model: PatientInvestigation): LabViewModel | null {
		if (!model || !model.examination_details) {
			return null;
		}
		const viewModel = new LabViewModel();
		viewModel.id = model.id.toString();
		viewModel.visit_no = model.visit_no;
		viewModel.visit_type = model.visit_type;
		viewModel.patient_id = model.patient_id.toString();
		viewModel.patient_name = model.patient_name;
		viewModel.doctor_name = model.doctor_name;
		viewModel.department = model.department;
		viewModel.created_at = formatDateTime(new Date(model.created_at), "DD-MM-YYYY HH:mm");
		viewModel.updated_at = formatDateTime(new Date(model.updated_at), "DD-MM-YYYY HH:mm");
		viewModel.exam = ExamViewModel.mapFromModel(model.examination_details);
		viewModel.examination_id = model.examination_id;
		viewModel.lab_class_id = model.lab_class_id;
		viewModel.lab_item_id = model.lab_item_id;
		viewModel.status = model.status;
		viewModel.severity = model.severity;
		viewModel.canceled_reason = model.canceled_reason;
		return viewModel;
	}
}

export class ExamViewModel {
	data: { [key: string]: IChipSet[] };

	constructor(data: { [key: string]: IChipSet[] }) {
		this.data = data;
	}

	static mapFromModel(data: ExaminationDetail[]) {
		const result = data.reduce((acc, cur) => {
			const key = cur.investigation.title;
			const value = cur.investigation_class.title;
			const status = cur.status;
			const priority = cur?.priority;
			const priorityName: any = {
				EMERGENCY: StatusEnum.error,
				NORMAL: StatusEnum.success,
				URGENT: StatusEnum.danger
			};
			const icon: any = {
				EMERGENCY: "angle-double-up",
				NORMAL: "",
				URGENT: "angle-up"
			};
			const item_ids = cur.id; // to checked status of modality
			// @ts-ignore
			if (acc[key]) {
				// @ts-ignore
				acc[key].push({ value, status, item_ids, statusIcon: icon[priority], statusColor: priorityName[priority] });
				// return acc
				return { ...acc };
			}

			return {
				...acc,
				[key]: [{ value, status, item_ids, statusIcon: icon[priority], statusColor: priorityName[priority] }]
			};
		}, {});

		return new ExamViewModel(result).data;
	}
}
