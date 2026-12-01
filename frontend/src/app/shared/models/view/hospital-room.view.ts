import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IHospitalRoom } from "@shared/models/interfaces/http/IHospitalRoom";
import { IChipSet } from "@ui/chips/chips.interfaces";

export class HospitalRoomViewModel extends ConcurrencyRequest {
	idUlid: string;
	roomCode: string;
	roomName: string;
	roomNumber: string;
	parentMsoTypeId: number;
	parentMsoTypeLabel: string;
	institutionId: string;
	institutionLabel: string;
	institutionThai: string;
	departmentLabel: string;
	departmentId: string;
	buildingAndFloor: string;
	buildingLabel: string;
	buildingId: string;
	floorLabel: string;
	floorId: string;
	roomTypeLabel: string;
	roomTypeId: number;
	assignStationLabel: string;
	assignStationId: string;
	assignStationChips: IChipSet[];
	assignedEquipmentLabel: string[];
	assignedEquipmentId: string[];
	assignedEquipmentChips: IChipSet[];

	static mapFromHttpModel(httpData: IHospitalRoom): HospitalRoomViewModel {
		const viewData = new HospitalRoomViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.roomCode = httpData.id;
		viewData.roomName = httpData.title;
		viewData.roomNumber = httpData.roomNumber;
		if (httpData.medicalServiceOrg) {
			viewData.institutionId = httpData.medicalServiceOrg.idUlid;
			viewData.institutionLabel = httpData.medicalServiceOrg.title;
			viewData.institutionThai = httpData.medicalServiceOrg.title_th;
			if (httpData.medicalServiceOrg.msoType) {
				viewData.parentMsoTypeId = httpData.medicalServiceOrg.msoType.idInt;
				viewData.parentMsoTypeLabel = httpData.medicalServiceOrg.msoType.label;
			}
			if (httpData.department) {
				viewData.departmentId = httpData.department.idUlid as string;
				viewData.departmentLabel = httpData.department.title as string;
			}
		}
		if (httpData.floor && httpData.floor.building) {
			viewData.buildingId = httpData.floor.building.idUlid;
			viewData.buildingLabel = httpData.floor.building?.title as string;
			viewData.floorId = httpData.floor.idUlid;
			viewData.floorLabel = httpData.floor.title as string;
		}
		if (viewData.buildingLabel && viewData.floorLabel) {
			viewData.buildingAndFloor = httpData.floor.title + "," + httpData.floor.building?.title;
		}
		if (httpData.roomContainerCategory) {
			viewData.roomTypeId = httpData.roomContainerCategory.idInt;
			viewData.roomTypeLabel = httpData.roomContainerCategory.label;
		}
		if (httpData.assignStation) {
			viewData.assignStationId = httpData.assignStation.idUlid;
			viewData.assignStationLabel = httpData.assignStation.title;
			viewData.assignStationChips = [{ id: httpData.assignStation.idUlid, value: httpData.assignStation.title }];
		}
		if (httpData.assignedEquipments) {
			viewData.assignedEquipmentId = httpData.assignedEquipments.map(equipments => equipments.idUlid);
			viewData.assignedEquipmentLabel = httpData.assignedEquipments.map(equipments => equipments.title);
			viewData.assignedEquipmentChips = httpData.assignedEquipments.map(equipments => {
				return { id: equipments.idUlid, value: equipments.title, data: equipments };
			});
		}
		viewData.recordVersion = httpData.recordVersion;

		return viewData;
	}
}
