import { PhoneNumber } from "libphonenumber-js";

import { parsePhoneNumber } from "@shared/functions/form.functions";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { INurseStation, INurseStationJava, IStationAssociationCheck, IStationQueues } from "@shared/models/interfaces/http/INurseStation";
import { IChipSet } from "@ui/chips/chips.interfaces";

export class NurseStationViewModel implements IConcurrencyRequest {
	idUlid: string;
	nurseStationName: string;
	nurseStationCode: string;
	nurseStationTypeLabel: string;
	nurseStationTypeId: number;
	phoneNum: string;
	countryCode: string;
	subStationTypeLabel: string;
	subStationTypeId: number;
	parentMsoTypeId: number;
	parentMsoTypeLabel: string | null;
	institutionLabel: string;
	institutionId: string;
	institutionLabelThai: string;
	facilityResourceTypeLabel: string;
	facilityResourceTypeId: number;
	departmentId: string;
	departmentLabel: string;
	buildingLabel: string;
	buildingId: string;
	floorLabel: string;
	floorId: string;
	buildingAndFloor: string;
	attachedRoom: string[];
	attachedRoomChips: IChipSet[];
	attachedEquipment: string[];
	attachedEquipmentChips: IChipSet[];
	preferPharmacyOutletId: string;
	preferPharmacyOutletLabel: string;
	preferLaboratoryStationId: string;
	preferLaboratoryStationLabel: string;
	preferRadiologyStationId: string;
	preferRadiologyStationLabel: string;
	preferStationChips: IChipSet[] = [];
	stationSubStock: boolean;
	stationSubStockValue: string;
	isActive: boolean;
	stationStatus: boolean;
	startDate: string | null;
	endDate: string | null;
	note: string;
	recordVersion?: number;
	organizationIdUlid: string;
	queueSlot: number | null;
	stationQueues: StationQueueViewModel[];

	get phoneNumberWithCountryCode(): string {
		return this.phoneNum && this.countryCode ? `${this.countryCode} ${this.phoneNum}` : "";
	}

	static mapFromHttpModel(httpData: INurseStation): NurseStationViewModel {
		const viewData = new NurseStationViewModel();

		viewData.idUlid = httpData.idUlid;
		viewData.nurseStationName = httpData?.title;
		viewData.nurseStationCode = httpData.id;
		if (httpData.phoneNum && httpData.countryCode) {
			const phoneNumber = parsePhoneNumber(httpData.phoneNum, {
				defaultCallingCode: httpData.countryCode
			}) as PhoneNumber;
			viewData.phoneNum = phoneNumber && phoneNumber.nationalNumber;
			viewData.countryCode = httpData.countryCode;
		}
		if (httpData.stationType) {
			viewData.nurseStationTypeLabel = httpData.stationType.label;
			viewData.nurseStationTypeId = httpData.stationType.idInt;
		}
		if (httpData.subStationType) {
			viewData.subStationTypeId = httpData.subStationType.idInt;
			viewData.subStationTypeLabel = httpData.subStationType.label;
		}
		if (httpData.medicalServiceOrganization) {
			viewData.institutionLabel = httpData.medicalServiceOrganization?.title;
			viewData.institutionLabelThai = httpData.medicalServiceOrganization.title_th;
			viewData.institutionId = httpData.medicalServiceOrganization.idUlid;
			viewData.organizationIdUlid = httpData.medicalServiceOrganization.organizationIdUlid;
			if (httpData.medicalServiceOrganization.msoType) {
				viewData.parentMsoTypeLabel = httpData.medicalServiceOrganization.msoType.label;
				viewData.parentMsoTypeId = httpData.medicalServiceOrganization.msoType.idInt;
			}
		}
		if (httpData.department?.title) {
			viewData.departmentId = httpData.department.idUlid;
			viewData.departmentLabel = httpData.department.title;
		}
		if (httpData.facilityResourceType) {
			viewData.facilityResourceTypeId = httpData.facilityResourceType.idInt;
			viewData.facilityResourceTypeLabel = httpData.facilityResourceType.label;
		}
		if (httpData.floor) {
			viewData.floorLabel = httpData.floor?.title;
			viewData.floorId = httpData.floor.idUlid;
			viewData.buildingLabel = httpData.floor.building?.title as string;
			viewData.buildingId = httpData.floor.building?.idUlid as string;
			if (viewData.floorLabel && viewData.buildingLabel) {
				viewData.buildingAndFloor = (httpData.floor?.title ?? "") + "," + httpData.floor.building?.title;
			}
		}
		if (httpData.assignedRooms) {
			viewData.attachedRoom = httpData.assignedRooms.map(rooms => rooms.idUlid);
			viewData.attachedRoomChips = Array.isArray(httpData.assignedRooms)
				? httpData.assignedRooms.map(rooms => {
						return { id: rooms.idUlid, value: rooms?.title, data: rooms };
				  })
				: [];
		}
		if (httpData.assignedEquipments) {
			viewData.attachedEquipment = httpData.assignedEquipments.map(equipments => equipments.idUlid);
			viewData.attachedEquipmentChips = Array.isArray(httpData.assignedEquipments)
				? httpData.assignedEquipments.map(equipments => {
						return { id: equipments.idUlid, value: equipments?.title, data: equipments };
				  })
				: [];
		}
		if (httpData.preferPharmacyOutlet) {
			viewData.preferPharmacyOutletId = httpData.preferPharmacyOutlet.idUlid;
			viewData.preferPharmacyOutletLabel = httpData.preferPharmacyOutlet?.title;
			viewData.preferStationChips.push({
				id: viewData.preferPharmacyOutletId,
				value: viewData.preferPharmacyOutletLabel
			});
		}
		if (httpData.preferRadiologyStation) {
			viewData.preferRadiologyStationId = httpData.preferRadiologyStation.idUlid;
			viewData.preferRadiologyStationLabel = httpData.preferRadiologyStation?.title;
			viewData.preferStationChips.push({
				id: viewData.preferRadiologyStationId,
				value: viewData.preferRadiologyStationLabel
			});
		}
		if (httpData.preferLaboratoryStation) {
			viewData.preferLaboratoryStationId = httpData.preferLaboratoryStation.idUlid;
			viewData.preferLaboratoryStationLabel = httpData.preferLaboratoryStation?.title;
			viewData.preferStationChips.push({
				id: viewData.preferLaboratoryStationId,
				value: viewData.preferLaboratoryStationLabel
			});
		}
		viewData.stationSubStock = Boolean(httpData.isStationSubStock);
		viewData.stationSubStockValue = httpData.isStationSubStock ? "Yes" : "No";
		viewData.stationStatus = Boolean(httpData.status);
		viewData.isActive = Boolean(httpData.isActive);
		viewData.startDate = httpData.activeStartDatetime || null;
		viewData.endDate = httpData.activeEndDatetime || null;
		viewData.note = httpData.note;
		viewData.recordVersion = httpData.recordVersion;
		viewData.queueSlot = httpData.queueSlot;
		viewData.stationQueues = httpData.stationQueues?.map(queue => StationQueueViewModel.mapFromHttpModel(queue));

		return viewData;
	}
}

export class StationAssociationCheckViewModel {
	ScheduleMasterStationAssociation: boolean;
	canInactivate: boolean;

	static mapFromHttpModel(httpData: IStationAssociationCheck): StationAssociationCheckViewModel {
		const viewData = new StationAssociationCheckViewModel();

		viewData.ScheduleMasterStationAssociation = httpData?.ScheduleMasterStationAssociation ?? false;

		viewData.canInactivate = [viewData.ScheduleMasterStationAssociation].every(row => row === false);

		return viewData;
	}
}

export class StationQueueViewModel {
	idUlid: string;
  id: string;
	servicePointNameEng: string;
	servicePointNameThai: string;
	organizationId_Ulid: string;

	static mapFromHttpModel(httpData: IStationQueues): StationQueueViewModel {
		const viewData = new StationQueueViewModel();

		viewData.idUlid = httpData.idUlid;
    viewData.id = httpData.id;
		viewData.servicePointNameEng = httpData.servicePointNameEng;
		viewData.servicePointNameThai = httpData.servicePointNameThai;
		viewData.organizationId_Ulid = httpData.organizationId_Ulid;

		return viewData;
	}
}


export class NurseStationJavaViewModel {
  id_ulid: string;
  id: string;
  station_id: number;
  title: string;
  note: string;
  facility_resource_type: number;
  mso_id_ulid: string;
  floor_id_ulid: string;
  record_version: number;
  is_active: number;
  organization_id_ulid: string;
  sub_station_type: string;
  station_type: string;
  prefer_pharmacy_outlet: string;
  prefer_radiology_station: string;
  prefer_laboratory_station: string;

  static mapFromHttpModel(httpData: INurseStationJava): NurseStationJavaViewModel {
    const viewData = new NurseStationJavaViewModel();
    viewData.id_ulid = httpData.id_ulid;
    viewData.id = httpData.id;
    viewData.station_id = httpData?.station_id;
    viewData.title = httpData.title;
    viewData.note = httpData.note;
    viewData.facility_resource_type = httpData.facility_resource_type;
    viewData.mso_id_ulid = httpData.mso_id_ulid;
    viewData.floor_id_ulid = httpData.floor_id_ulid;
    viewData.record_version = httpData.record_version;
    viewData.is_active = httpData.is_active;
    viewData.organization_id_ulid = httpData.organization_id_ulid;
    viewData.sub_station_type = httpData.sub_station_type;
    viewData.station_type = httpData.station_type;
    viewData.prefer_pharmacy_outlet = httpData.prefer_pharmacy_outlet;
    viewData.prefer_radiology_station = httpData.prefer_radiology_station;
    viewData.prefer_laboratory_station = httpData.prefer_laboratory_station;



    return viewData;
  }
}
