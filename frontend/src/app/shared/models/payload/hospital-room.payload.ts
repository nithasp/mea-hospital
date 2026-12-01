import { HospitalRoomFormModel } from "@shared/models/forms/hospital-room.form";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";

export class HospitalRoomPayload extends ConcurrencyPayload {
	id: string;
	idUlid: string;
	title: string;
	roomNumber: string | null;
	resourceContainerType: number;
	roomContainerCategory: number;
	msoIdUlid: string;
	buildingIdUlid: string | null;
	floorIdUlid: string | null;
	departmentIdUlid: string;
	isActive: boolean;
	assignStation: string | null;
	assignedEquipments: string[] | null;

	static mapFromFormModel(formData: HospitalRoomFormModel): HospitalRoomPayload {
		const payload = new HospitalRoomPayload();
		payload.id = formData.roomCode;
		payload.title = formData.roomName;
		payload.roomNumber = formData.roomNumber;
		payload.resourceContainerType = formData.resourceContainerId;
		payload.roomContainerCategory = formData.roomTypeId;
		payload.msoIdUlid = formData.institutionId;
		payload.buildingIdUlid = formData.buildingId;
		payload.floorIdUlid = formData.floorId;
		payload.isActive = true;
		payload.departmentIdUlid = formData.departmentId;
		payload.assignStation = formData.assignStationId;
		payload.assignedEquipments = formData.assignEquipmentId;

		return payload;
	}
}
