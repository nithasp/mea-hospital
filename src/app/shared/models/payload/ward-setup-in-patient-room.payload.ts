import { WardSetupInPatientRoomFormValueType } from "../forms/ward-setup-in-patient-room.form";

export interface IWardSetupInPatientRoomPayload {
	ward_id: number;
	room_type: number;
	room_number: string;
	bed_capacity: number;
	note: string;
	is_active: number;
}

export class WardSetupInPatientRoomPayload implements IWardSetupInPatientRoomPayload {
	ward_id: number;
	room_type: number;
	room_number: string;
	bed_capacity: number;
	note: string;
	is_active: number;

	static mapFromFormModel(formData: WardSetupInPatientRoomFormValueType): IWardSetupInPatientRoomPayload {
		const payload: IWardSetupInPatientRoomPayload = new WardSetupInPatientRoomPayload();

		payload.ward_id = formData.wardId!;
		payload.room_type = formData.roomTypeId!;
		payload.room_number = formData.roomNo!;
		payload.bed_capacity = formData.bedCapacity!;
		payload.note = formData.note!;
		payload.is_active = formData.activeStatus ? 1 : 0;

		return payload;
	}
}
