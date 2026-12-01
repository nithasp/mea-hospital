import { ORReviewsViewModel } from "../view/or-reviews.view";

export class GetRoomSlotsPayload {
	id?: number;
	is_active: number;
	patient_uuid: any;
	or_request_type: string[];
	hospital_name: string;
	department_name: string;
	nurse_station_name: string;
	surgeon_name: string;
	speciality: string;
	room_id: number;
	or_request_status: string[];
	or_apt_status: string[];
	priority_status: string[];
	preferred_time: string;
	preferred_date: {
		type: string;
		date: any;
		date_from: string;
		date_to: string;
	};

	static mapFromFormModel(viewData: ORReviewsViewModel): GetRoomSlotsPayload {
		const payload = new GetRoomSlotsPayload();

		payload.patient_uuid = viewData.patient_uuid;
		payload.or_request_type = [viewData.or_request_type.name];
		payload.hospital_name = viewData.hospital_name;
		payload.department_name = viewData.department_name;
		payload.nurse_station_name = viewData.nurse_station_name;
		payload.surgeon_name = viewData.surgeon_name;
		payload.speciality = viewData.speciality;
		payload.room_id = viewData.room_ids[0]?.room_info?.id;
		payload.or_request_status = [viewData.or_request_status];
		payload.or_apt_status = [viewData.or_apt_status];
		payload.priority_status = [viewData.priority_status.name];
		payload.preferred_time = viewData.preferred_time;
		payload.preferred_date = {
			type: "range",
			date: viewData.preferred_date,
			date_from: viewData.preferred_date,
			date_to: viewData.preferred_date
		};

		return payload;
	}
}
