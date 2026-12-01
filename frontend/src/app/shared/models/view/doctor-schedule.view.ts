import { formatTime } from "@shared/functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IDoctorSchedule } from "../interfaces/http/IDoctorSchedule";
import { TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { Person } from "./person.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";

export class DoctorScheduleViewModel extends ConcurrencyRequestV2 {
	department_uuid: string;
	department_name: string;
	hospital_uuid: string;
	hospital_name: string;
	station_uuid: string;
	station_name: string;
	doctor_uuid: string;
	doctor_name: string;
	service_date: string;
	appointment_count: number;
	license_no: string;
	staff_details: Person;
	time_details: IChipSet[];
	isDoctor: boolean;

	static mapFromHttpModel(httpData: IDoctorSchedule): DoctorScheduleViewModel {
		const viewData = new DoctorScheduleViewModel();

		viewData.department_uuid = httpData.department_uuid;
		viewData.department_name = httpData.department_name;
		viewData.hospital_name = httpData.hospital_name;
		viewData.hospital_uuid = httpData.hospital_uuid;
		viewData.station_name = httpData.station_name;
		viewData.station_uuid = httpData.station_uuid;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.doctor_name = httpData.doctor_name;
		viewData.service_date = httpData.service_date;
		viewData.time_details = httpData.time_details.map((timeDetail, index) => {
			const startTime = timeDetail.start_time ? formatTime(timeDetail.start_time, TIME_PAYLOAD_FORMAT) : "";
			const endTime = timeDetail.end_time ? formatTime(timeDetail.end_time, TIME_PAYLOAD_FORMAT) : "";

			return { id: index + 1, value: `${startTime} - ${endTime}` };
		});
		viewData.appointment_count = httpData.appointment_count;
		viewData.license_no = httpData.staff_detail?.professional_number;

		const staffDetail = httpData.staff_detail
			? { ...httpData.staff_detail, person_detail: httpData.staff_detail.person_detail_id_ulid }
			: {};

		viewData.staff_details = Person.mapFromJavaPersonDetail(staffDetail);
		viewData.isDoctor = httpData.staff_detail?.medical_party_type?.med_label === StaffTypeEnum.DOCTOR;

		return viewData;
	}
}
