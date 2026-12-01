import { formatDate } from "@shared/functions/date.functions";
import {
	EquipmentDetailsFormModel,
	MaintenanceDetailsFormModel,
	WarrantyDetailsFormModel
} from "@shared/models/forms/equipment.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";

/* Equipment Details	*/
export class EquipmentPayload extends ConcurrencyPayload {
	idUlid?: string;
	id: string;
	title: string;
	manufacturer: string;
	equipmentType: number;
	equipmentStatus: number;
	facilityResourceType: number;
	organizationIdUlid: string;
	serialNo: string | null;
	purchaseDate: string | null;

	maintenanceDetail: IDeletableEntity<MaintenanceDetailsPayload, string>;

	warrantyDetail: MAWarrantyPayload;

	static mapFromFormModel(
		equipmentDetailsFormData: EquipmentDetailsFormModel,
		facilityResourceType: number,
		organizationIdUlid: string,
		equipmentIdUlid: string
	): EquipmentPayload {
		const payload = new EquipmentPayload();
		if (equipmentIdUlid) payload.idUlid = equipmentIdUlid;
		payload.id = equipmentDetailsFormData.equipmentID;
		payload.manufacturer = equipmentDetailsFormData.manufacturerName;
		payload.title = equipmentDetailsFormData.equipmentName;
		payload.equipmentType = equipmentDetailsFormData.equipmentTypeId;
		payload.serialNo = equipmentDetailsFormData.serialNo;
		payload.purchaseDate = equipmentDetailsFormData.purchaseDate
			? formatDate(equipmentDetailsFormData.purchaseDate as string)
			: null;
		payload.equipmentStatus = equipmentDetailsFormData.equipmentStatusId;
		payload.facilityResourceType = facilityResourceType;
		payload.organizationIdUlid = organizationIdUlid;

		return payload;
	}

	mapMaintenanceDetails(maintenanceDetails: MaintenanceDetailsFormModel[], deleteItems: string[]) {
		this.maintenanceDetail = {
			items: maintenanceDetails.map(value =>
				MaintenanceDetailsPayload.mapFromFormModel(value, value.hasUpdated as boolean)
			),
			deletedItems: Array.isArray(deleteItems) ? deleteItems : []
		};
	}

	mapWarrantyDetails(warrantyDetails: WarrantyDetailsFormModel, warrantyIdUlid: string) {
		this.warrantyDetail = MAWarrantyPayload.mapFromFormModel(warrantyDetails);
		if (warrantyIdUlid) {
			this.warrantyDetail.idUlid = warrantyIdUlid;
		}
	}
}

/* Maintenance Details	*/
export class MaintenanceDetailsPayload extends ConcurrencyPayload {
	idUlid: string | null;
	id: string;
	maintenanceDate: string;
	calibration: boolean;
	serviceStatus: number;
	note: string | null;
	documents: IDeletableEntity<string, string>;

	static mapFromFormModel(formData: MaintenanceDetailsFormModel, hasUpdated: boolean): MaintenanceDetailsPayload {
		const payload = new MaintenanceDetailsPayload();
		payload.idUlid = formData.idUlid || null;
		payload.id = formData.maintenanceID;
		payload.maintenanceDate = formatDate(formData.maintenanceDate);
		payload.calibration = formData.calibration;
		payload.serviceStatus = Number(formData.serviceStatusId);
		payload.note = formData.serviceNotes;
		payload.documents = {
			items: formData.addedServices,
			deletedItems: formData.deletedServices
		};
		return payload;
	}
}

/* MAWarranty Details	*/
export class MAWarrantyPayload extends ConcurrencyPayload {
	idUlid?: string;
	startDate: string | null;
	endDate: string | null;
	price: number;
	maintenanceCount: number | null;
	warrantyStatus: number;
	note: string | null;
	documents: IDeletableEntity<string, string>;

	static mapFromFormModel(formData: WarrantyDetailsFormModel): MAWarrantyPayload {
		const payload = new MAWarrantyPayload();

		payload.startDate = formatDate(formData.maStartDate);
		payload.endDate = formatDate(formData.maEndDate);
		payload.price = Number(formData.maPrice);
		payload.maintenanceCount = formData.maintenanceCountPerMA;
		payload.warrantyStatus = formData.maStatusId;
		payload.note = formData.maNote;
		payload.documents = {
			items: formData.addedWarranty,
			deletedItems: formData.deletedWarranty
		};

		return payload;
	}
}
