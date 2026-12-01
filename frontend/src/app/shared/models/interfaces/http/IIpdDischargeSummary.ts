import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";
import { IAttachmentV2 } from "./IAttachmentV2";
import { IIPDDoctorPatientList } from "./IIPDDoctorPatientList";

export interface IIpdDischargeSummary extends IConcurrencyRequestV2 {
	visit_uuid: string;
	admission: IIPDDoctorPatientList;
	document_note: string;
	discharge_summary_status: IEnumV2;
	discharge_type: IEnumV2;
	hospital_to_transfer: string;
	patient_status: IEnumV2;
	discharge_date: string;
	discharge_time: string;
	discharge_note: string;
	approved_by: string;
	approved_at: string;
	initiated_by: string;
	initiated_at: string;
	completed_by: string;
	completed_at: string;
	reverse_reason: string;
	deceased_on: string;
	deceased_by: string;
	discharge_order: Array<IEnumV2>;
	images: Array<IAttachmentV2>;
}
