import moment from "moment";

import { IIPDCaseTransfer } from "@shared/models/interfaces/http/IIPDCaseTransfer";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";

export class IpdCaseTransferViewModel extends ConcurrencyRequestV2 {
	transfer_datetime: string;
	previous_doctor: string;
	primary_care_doctor: string;
	department_ward: string;
	requested_by: string;
	view_note: string;

	static mapFromHttpModel(httpData: IIPDCaseTransfer, departmentWard: string): IpdCaseTransferViewModel {
		const viewData = new IpdCaseTransferViewModel();
		viewData.transfer_datetime = httpData.updated_at
			? moment.utc(httpData.updated_at).local().format("DD-MM-YYYY HH:mm")
			: "";
		viewData.previous_doctor = httpData.source_doctor_name;
		viewData.primary_care_doctor = httpData.target_doctor_name;
		viewData.department_ward = departmentWard;
		viewData.requested_by = httpData.updated_by_name || "";
		viewData.view_note = httpData.note;

		return viewData;
	}
}
