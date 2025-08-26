import { concatDateTime, formatLocalDate, formatLocalDateTime, parseDate } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IDentalTreatment, IToothAndArea } from "../interfaces/http/IDentalTreatment";
import { IEnumData } from "../interfaces/http/IEnumData";

import { CorpServiceItemViewModel } from "./corp-service-item.view";
import { TimerEnumStatus } from "@shared/components/wrapper/timer/TimeStatusEnum";
import { TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class DentalTreatmentViewModel extends ConcurrencyRequestV2 {
	service_id: CorpServiceItemViewModel;
	quantity: number;
	tooth_and_areas: IToothAndArea[];
	status_id: IEnumData;
	visit_start_date: string;
	service_start_date: string;
	start_time: string;
	end_time: string;
	duration: string;
	doctor_id: number;
	doctor_uuid: string;
	doctor_name: string;
	doctor_organization_id: string;
	assigned_to_id: string;
	assigned_to_name: string;
	billing_status_id: IEnumData;
	price: number;
	note: string;
	patient_id: number;
	patient_uuid: string;
	patient_name: string;
	visit_id: number;
	visit_uuid: string;
	department_id: number;
	department_uuid: string;
	hospital_uuid: string;
	patient_type: IEnumData;
	timer_status: string;

	static mapFromHttpModel(httpData: IDentalTreatment): DentalTreatmentViewModel {
		const viewData = new DentalTreatmentViewModel();
    const formattedDate=parseDate(httpData.service_start_date,"YYYY-MM-DD","YYYY-MM-DD")
    const formattedStartTime=formattedDate && httpData.start_time
    ? concatDateTime(formattedDate,httpData.start_time):"";
    const formattedEndTime=formattedDate && httpData.end_time
    ? concatDateTime(formattedDate,httpData.end_time):"";
		viewData.id = httpData.id;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		if (httpData.service_id) {
			viewData.service_id = CorpServiceItemViewModel.mapFromHttpModel(httpData.service_id);
		}
		viewData.quantity = httpData.quantity;
		viewData.tooth_and_areas = httpData.tooth_and_areas;
		viewData.status_id = httpData.status_id;
		viewData.visit_start_date = httpData.visit_start_date;
		viewData.service_start_date = httpData.service_start_date;
		viewData.start_time = formatLocalDate(formattedStartTime,TIME_PAYLOAD_FORMAT);
		viewData.end_time =  formatLocalDate(formattedEndTime,TIME_PAYLOAD_FORMAT);
		viewData.duration = httpData.duration;
		viewData.doctor_id = httpData.doctor_id;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.doctor_name = httpData.doctor_name;
		viewData.doctor_organization_id = httpData.doctor_organization_id;
		viewData.assigned_to_id = httpData.assigned_to_id;
		viewData.assigned_to_name = httpData.assigned_to_name;
		viewData.billing_status_id = httpData.billing_status_id;
		viewData.price = httpData.price ?? (httpData.service_id?.pricing?.opd_price ?? 0);
		viewData.note = httpData.note;
		viewData.patient_id = httpData.patient_id;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.patient_name = httpData.patient_name;
		viewData.visit_id = httpData.visit_id;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.department_id = httpData.department_id;
		viewData.department_uuid = httpData.department_uuid;
		viewData.hospital_uuid = httpData.hospital_uuid;
		viewData.patient_type = httpData.patient_type;
		viewData.timer_status = httpData?.timer_status ?? TimerEnumStatus.START;
		return viewData;
	}
}
