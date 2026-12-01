import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";

class NurseStationPayload {
	abbreviation: string;
	nurseStationType: number;
	msoDeptIdUlid: string;
}

class EquipmentPayload {
	serialNo: string;
	manufacturer: string;
}

class BedPayload {
	bedOccupancyStatus: string;
	bedConditionStatus: string;
	patientIdUlid: string;
}

export class FacilityResourcePayload extends ConcurrencyPayload {
	id: string;
	title: string;
	note: string;
	implementedDatetime: string;
	isSchedulingRequired: boolean;
	timeSlotPerSchedule: string;
	facilityResourceType: number;
	msoIdUlid: string;
	locationIdUlid: string;
	msoFacilityResourceNsAndRcptDetail?: NurseStationPayload;
	msoFacilityResourceEqpDetail?: EquipmentPayload;
	msoFacilityResourceBedDetail?: BedPayload;
}

export class FacilityResourceStatusPayload extends ConcurrencyPayload {
	isActive: boolean;
	activeStartDatetime: string;
	activeNote: string;
	inactiveStartDatetime: string;
	inactiveEndDatetime: string;
	inactiveNote: string;
}

export class AttachFacilityResourceContainerPayload {
	msoResourceContainerIdUlid: string;
}

export class FacilityResourceContainerPayload extends ConcurrencyPayload {
	id: string;
	title: string;
	note: string;
	resourceContainerType: number;
	roomContainerCategory: number;
	msoIdUlid: string;
	locationIdUlid: string;
}
