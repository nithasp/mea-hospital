import { RoomTypeFormModel } from "../forms/roomType.form";

export class RoomTypePayload {
  is_active: number | null;
  room_type: string | null;
  hospital_uuid: string | null;
  hospital_name: string | null;
  department_uuid: string | null;
  department_name: string | null;

	static mapFromFormModel(formData: RoomTypeFormModel): RoomTypePayload {
		const payload = new RoomTypePayload();
		payload.is_active = Number(formData.is_active);
    payload.room_type = formData.room_type;
    payload.hospital_uuid = formData.hospital_uuid;
    payload.hospital_name = formData.hospital_name;
    payload.department_uuid = formData.department_uuid;
    payload.department_name = formData.department_name;
		return payload;
	}
}

export class UpdateRoomTypePayload {
  id: number | null;
  is_active: number | null;
  room_type: string | null;
  hospital_uuid: string | null;
  hospital_name: string | null;
  department_uuid: string | null;
  department_name: string | null;

	static mapFromFormModel(formData: RoomTypeFormModel): UpdateRoomTypePayload {
		const payload = new UpdateRoomTypePayload();
    payload.id = Number(formData.id);
		payload.is_active = Number(formData.is_active);
    payload.room_type = formData.room_type;
    payload.hospital_uuid = formData.hospital_uuid;
    payload.hospital_name = formData.hospital_name;
    payload.department_uuid = formData.department_uuid;
    payload.department_name = formData.department_name;
		return payload;
	}
}

