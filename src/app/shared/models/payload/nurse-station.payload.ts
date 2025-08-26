import { parsePhoneNumber, PhoneNumber } from "libphonenumber-js";

import { getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import { NurseStationFormModel, QueueCounterItemsFormModel } from "@shared/models/forms/nurse-station.form";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";

export class NurseStationPayload extends ConcurrencyPayload {
	idUlid?: string;
	id: string;
	title: string;
	note: string | null;
	phoneNum: string | null;
	countryCode: string | null;
	stationType: number | null;
	subStationType: number | null;
	facilityResourceType: number;
	msoIdUlid: string;
	floorIdUlid: string | null;
	departmentIdUlid: string;
	assignedRooms: string[] | null;
	assignedEquipments: string[] | null;
	preferPharmacyOutlet: string | null;
	preferRadiologyStation: string | null;
	preferLaboratoryStation: string | null;
	isStationSubStock: boolean | null;
	isActive: boolean | null;
	startDate: string | null;
	endDate: string | null;
	queueSlot: number | null;
	stationQueue: any | null;

	static mapFromFormModel(
		formData: NurseStationFormModel,
		facilityResourceType: number,
		nurseStationIdUlid: string
	): NurseStationPayload {
		const payload = new NurseStationPayload();
		payload.idUlid = nurseStationIdUlid;
		payload.id = formData.stationCode;
		payload.title = formData.stationName;
		payload.msoIdUlid = formData.institutionId;
		payload.floorIdUlid = formData.floorId;
		payload.departmentIdUlid = formData.departmentId;
		payload.stationType = formData.stationTypeId;
		if (formData.phoneNumberCountryCode) {
			const phoneNumber = parsePhoneNumber(formData.phoneNumberCountryCode as string) as PhoneNumber;
			if (phoneNumber) {
				payload.phoneNum = phoneNumber.nationalNumber;
				payload.countryCode = `+${phoneNumber.countryCallingCode}`;
			}
		}
		payload.subStationType = formData.subStationTypeId;
		payload.assignedRooms = formData.assignRoom?.length ? formData.assignRoom : [];
		payload.assignedEquipments = formData.assignEquipment?.length ? formData.assignEquipment : [];
		payload.preferPharmacyOutlet = formData.preferPharmacyOutletId;
		payload.preferLaboratoryStation = formData.preferLaboratoryStationId;
		payload.preferRadiologyStation = formData.preferRadiologyStationId;
		payload.isStationSubStock = formData.stationSubStock;
		payload.isActive = formData.stationStatus;
		payload.startDate = formData.startDate ? getUTCStartOfDay(formData.startDate) : null;
		payload.endDate = formData.endDate ? getUTCEndOfDay(formData.endDate as string) : null;
		payload.facilityResourceType = facilityResourceType;
		payload.note = formData.note;
		payload.queueSlot = formData.queueSlot;

		payload.stationQueue = formData.queue_counter_list?.length
			? formData.queue_counter_list?.map((queueItem: QueueCounterItemsFormModel) => {
					return {
						...queueItem,
						servicePointNameThai: queueItem.servicePointNameThai
							? queueItem.servicePointNameThai
							: queueItem.servicePointNameEng
					};
			  })
			: [];
		return payload;
	}
}
