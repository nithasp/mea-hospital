import { OrRoomFormModel } from "../forms/or-room.form";

export class OrRoomPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: OrRoomFormModel): OrRoomPayload {
		const payload = new OrRoomPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
