import { EnumV2ViewModel } from '@shared/models/view/enum-v2.view';
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IEmergencyAccidentCPR, IEmergencyAndAccident } from "../interfaces/http/IEmergencyAndAccident";
import { formatLocalDateTime, formatUTCDateAndTimeToLocal, parseDate } from "@shared/functions/date.functions";
import { IJavaPatientDetails, IJavaVisit } from "../interfaces/http/IJavaVisit";
import { IMasterDataV2 } from '../interfaces/base/IMasterData';
import { DATE_PAYLOAD_FORMAT, DATETIME_DISPLAY_FORMAT, DAYJS_DATE_FORMAT } from '@shared/constants/date-time';

export class EmergencyAndAccidentCPRViewModel extends ConcurrencyRequestV2 {
	start_time: string;
  end_time: string;
  start_date: string;
  end_date: string;
  duration: string;
  perform_by: string;
  chest_compression: string;
  airway_management: string;
  medication: string;
  defibrillation: string;
  cpr_score: EnumV2ViewModel | null;
  cpr_outcome: EnumV2ViewModel | null;
  note: string;
  performed_by_name: string;
  performed_by_local_name: string;
  duration_hours: string;
  duration_minutes: string;

	static mapFromHttpModel(httpData: IEmergencyAccidentCPR): EmergencyAndAccidentCPRViewModel {
		const viewData = new EmergencyAndAccidentCPRViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		[viewData.start_date, viewData.start_time] = formatUTCDateAndTimeToLocal(parseDate(httpData.start_date, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT), httpData.start_time);
		[viewData.end_date, viewData.end_time] = formatUTCDateAndTimeToLocal(parseDate(httpData.end_date ?? "", DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT), httpData.end_time);
		viewData.duration = httpData.duration;
    if (viewData.duration) {
      const [durationHours, durationMinutes] = viewData.duration.split(":");
      viewData.duration_hours = durationHours;
      viewData.duration_minutes = durationMinutes;
    }
    viewData.performed_by_name= httpData?.perform_by_details?.person_detail_id_ulid?.person_full_name;
    viewData.performed_by_local_name= httpData?.perform_by_details?.person_detail_id_ulid?.translation_detail?.person_full_name;
		viewData.perform_by = httpData.perform_by_details?.id_ulid;
		viewData.chest_compression = httpData.chest_compression;
		viewData.airway_management = httpData.airway_management;
		viewData.medication = httpData.medication;
		viewData.defibrillation = httpData.defibrillation;
		viewData.cpr_score = httpData?.cpr_score ? EnumV2ViewModel.mapFromHttpModel(httpData.cpr_score) : null;
		viewData.cpr_outcome = httpData?.cpr_outcome ? EnumV2ViewModel.mapFromHttpModel(httpData.cpr_outcome) : null;
		viewData.note = httpData.note;

		return viewData;
	}
}

export class EmergencyAndAccidentViewModel extends ConcurrencyRequestV2 {
	patient_details: IJavaPatientDetails;
  visit_details: IJavaVisit;
  start_date: string;
  start_time: string;
  end_date: string | null;
  end_time: string | null;
  patient_status: string | null;
  arrived_by: IMasterDataV2;
  accompanied_by: string | null;
  priority: EnumV2ViewModel | null;
  emergency_type: EnumV2ViewModel[] | null;
  emergency_patient_status: IMasterDataV2 | null;
  accident: number;
  location: string | null;
  helmet_use: EnumV2ViewModel | null;
  helmet_note: string | null;
  alcohol_consumption: EnumV2ViewModel | null;
  alcohol_note: string | null;
  emergency_accident_cprs: EmergencyAndAccidentCPRViewModel[];

	static mapFromHttpModel(httpData: IEmergencyAndAccident): EmergencyAndAccidentViewModel {
		const viewData = new EmergencyAndAccidentViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.patient_details = httpData.patient_details;
		viewData.visit_details = httpData.visit_details;
		[viewData.start_date, viewData.start_time] = formatUTCDateAndTimeToLocal(parseDate(httpData.start_date, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT), httpData.start_time);
		[viewData.end_date, viewData.end_time] = formatUTCDateAndTimeToLocal(parseDate(httpData.end_date ?? "", DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT), httpData.end_time);
		viewData.patient_status = httpData.patient_status;
		viewData.arrived_by = httpData.arrived_by;
		viewData.accompanied_by = httpData.accompanied_by;
		viewData.priority = httpData?.priority ? EnumV2ViewModel.mapFromHttpModel(httpData.priority) : null;
		viewData.emergency_type = (httpData?.emergency_type ?? []).map(_enum => EnumV2ViewModel.mapFromHttpModel(_enum));
		viewData.emergency_patient_status = httpData.emergency_patient_status;
		viewData.accident = httpData.accident;
		viewData.location = httpData.location;
		viewData.helmet_use = httpData?.helmet_use ? EnumV2ViewModel.mapFromHttpModel(httpData.helmet_use) : null;
		viewData.helmet_note = httpData.helmet_note;
		viewData.alcohol_consumption = httpData?.alcohol_consumption ? EnumV2ViewModel.mapFromHttpModel(httpData.alcohol_consumption) : null;
		viewData.alcohol_note = httpData.alcohol_note;
		viewData.emergency_accident_cprs = (httpData?.emergency_cprlist ?? []).map(_cpr => EmergencyAndAccidentCPRViewModel.mapFromHttpModel(_cpr));

		return viewData;
	}
}
