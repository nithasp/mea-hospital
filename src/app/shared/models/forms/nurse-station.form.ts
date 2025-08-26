import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { formatDate } from "@shared/functions/date.functions";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { NurseStationViewModel, StationQueueViewModel } from "@shared/models/view/nurse-station.view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

interface INurseStationForm {
	stationCode: FormControl<string> | string;
	stationName: FormControl<string> | string;
	parentMsoTypeId: FormControl<number | null> | number | null;
	parentMsoTypeLabel: FormControl<string | null> | string | null;
	institutionId: FormControl<string | null> | string | null;
	institutionLabel: FormControl<string | null> | string | null;
	buildingId: FormControl<string | null> | string | null;
	buildingLabel: FormControl<string | null> | string | null;
	floorId: FormControl<string | null> | string | null;
	floorLabel: FormControl<string | null> | string | null;
	departmentId: FormControl<string | null> | string | null;
	departmentLabel: FormControl<string | null> | string | null;
	phoneNumberCountryCode: FormControl<string | null> | string | null;
	stationTypeId: FormControl<number | null> | number | null;
	stationTypeLabel: FormControl<string | null> | string | null;
	subStationTypeId: FormControl<number | null> | number | null;
	subStationTypeLabel: FormControl<string | null> | string | null;
	assignRoom: FormControl<string[] | null> | string[] | null;
	assignRoomChips: FormControl<Array<AutoCompleteOption<IMasterData>>> | Array<AutoCompleteOption<IMasterData>>;
	assignEquipment: FormControl<string[] | null> | string[] | null;
	assignEquipmentChips: FormControl<Array<AutoCompleteOption<IMasterData>>> | Array<AutoCompleteOption<IMasterData>>;
	preferPharmacyOutletId: FormControl<string | null> | string | null;
	preferPharmacyOutletLabel: FormControl<string | null> | string | null;
	preferLaboratoryStationId: FormControl<string | null> | string | null;
	preferLaboratoryStationLabel: FormControl<string | null> | string | null;
	preferRadiologyStationId: FormControl<string | null> | string | null;
	preferRadiologyStationLabel: FormControl<string | null> | string | null;
	stationSubStock: FormControl<boolean> | boolean;
	stationStatus: FormControl<boolean | null> | boolean | null;
	startDate: FormControl<string | null> | string | null;
	endDate: FormControl<string | null> | string | null;
	facilityResourceType: FormControl<number | null> | number | null;
	note: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
	queueSlot: FormControl<number | null> | number | null;
	queue_counter_list: FormArray<FormGroup<QueueCounterItemsForm>> | QueueCounterItemsFormModel[] | null;
}

export class NurseStationForm implements INurseStationForm {
	stationCode = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	stationName = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});

	phoneNumberCountryCode = new FormControl<string | null>(null);

	parentMsoTypeId = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	parentMsoTypeLabel = new FormControl<string | null>(null);
	institutionId = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	institutionLabel = new FormControl<string | null>(null, {
		nonNullable: true
	});
	buildingId = new FormControl<string | null>(null, {
		nonNullable: true
	});
	buildingLabel = new FormControl<string | null>(null, {
		nonNullable: true
	});
	floorId = new FormControl<string | null>(null, {
		nonNullable: true
	});
	floorLabel = new FormControl<string | null>(null, {
		nonNullable: true
	});
	departmentId = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	departmentLabel = new FormControl<string | null>(null, {
		nonNullable: true
	});
	stationTypeId = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	stationTypeLabel = new FormControl<string | null>(null, {
		nonNullable: true
	});
	subStationTypeId = new FormControl<number | null>(null, {
		nonNullable: true
	});
	subStationTypeLabel = new FormControl<string | null>(null, {
		nonNullable: true
	});
	assignRoom = new FormControl<string[] | null>(null, {
		nonNullable: true
	});
	assignRoomChips = new FormControl<Array<AutoCompleteOption<IMasterData>>>([], {
		nonNullable: true
	});
	assignEquipment = new FormControl<string[] | null>(null, {
		nonNullable: true
	});
	assignEquipmentChips = new FormControl<Array<AutoCompleteOption<IMasterData>>>([], {
		nonNullable: true
	});
	preferPharmacyOutletId = new FormControl<string | null>(null, {
		nonNullable: true
	});
	preferPharmacyOutletLabel = new FormControl<string | null>(null, {
		nonNullable: true
	});
	preferLaboratoryStationId = new FormControl<string | null>(null, {
		nonNullable: true
	});
	preferLaboratoryStationLabel = new FormControl<string | null>(null, {
		nonNullable: true
	});
	preferRadiologyStationId = new FormControl<string | null>(null, {
		nonNullable: true
	});
	preferRadiologyStationLabel = new FormControl<string | null>(null, {
		nonNullable: true
	});
	stationSubStock = new FormControl<boolean>(true, {
		nonNullable: true
	});
	stationStatus = new FormControl<boolean>(true, {
		nonNullable: true
	});
	startDate = new FormControl<string | null>(null);
	endDate = new FormControl<string | null>(null);
	note = new FormControl<string>("", {
		nonNullable: true
	});
	facilityResourceType = new FormControl<number | null>(null, {
		nonNullable: true
	});
	recordVersion = new FormControl<number | null>(null);
	queueSlot = new FormControl<number | null>(null);
	queue_counter_list = new FormArray<FormGroup<QueueCounterItemsForm>>([]);
}

export class NurseStationFormModel implements INurseStationForm {
	stationCode: string;
	stationName: string;
	parentMsoTypeId: number;
	parentMsoTypeLabel: string | null;
	institutionId: string;
	institutionLabel: string;
	buildingId: string | null;
	buildingLabel: string | null;
	floorId: string | null;
	floorLabel: string | null;
	departmentId: string;
	departmentLabel: string;
	stationTypeId: number | null;
	stationTypeLabel: string | null;
	phoneNumberCountryCode: string | null;
	subStationTypeId: number | null;
	subStationTypeLabel: string | null;
	assignRoom: string[] | null;
	assignRoomChips: Array<AutoCompleteOption<IMasterData>>;
	assignEquipment: string[] | null;
	assignEquipmentChips: Array<AutoCompleteOption<IMasterData>>;
	preferPharmacyOutletId: string | null;
	preferPharmacyOutletLabel: string | null;
	preferLaboratoryStationId: string | null;
	preferLaboratoryStationLabel: string | null;
	preferRadiologyStationId: string | null;
	preferRadiologyStationLabel: string | null;
	stationSubStock: boolean;
	stationStatus: boolean;
	startDate: string | null;
	endDate: string | null;
	note: string;
	facilityResourceType: number | null;
	recordVersion: number | undefined;
	queueSlot: number | null;
	queue_counter_list: any[];

	static mapFromViewModel(viewData: NurseStationViewModel): NurseStationFormModel {
		const formData = new NurseStationFormModel();
		formData.stationCode = viewData.nurseStationCode;
		formData.stationName = viewData.nurseStationName;
		formData.phoneNumberCountryCode = viewData.phoneNumberWithCountryCode;
		formData.parentMsoTypeId = viewData.parentMsoTypeId;
		formData.parentMsoTypeLabel = viewData.parentMsoTypeLabel;
		formData.institutionId = viewData.institutionId;
		formData.institutionLabel = viewData.institutionLabel;
		formData.buildingId = viewData.buildingId;
		formData.buildingLabel = viewData.buildingLabel;
		formData.floorId = viewData.floorId;
		formData.floorLabel = viewData.floorLabel;
		formData.departmentId = viewData.departmentId;
		formData.departmentLabel = viewData.departmentLabel;
		formData.stationTypeLabel = viewData.nurseStationTypeLabel;
		formData.stationTypeId = viewData.nurseStationTypeId;
		formData.subStationTypeLabel = viewData.subStationTypeLabel;
		formData.subStationTypeId = viewData.subStationTypeId || null;
		formData.assignRoom = viewData.attachedRoom;
		formData.assignRoomChips = viewData.attachedRoomChips.map(value => {
			return { id: value.id, value: value.value, data: value };
		}) as [];
		formData.assignEquipment = viewData.attachedEquipment;
		formData.assignEquipmentChips = viewData.attachedEquipmentChips.map(value => {
			return { id: value.id, value: value.value, data: value };
		}) as [];
		formData.preferPharmacyOutletId = viewData.preferPharmacyOutletId;
		formData.preferPharmacyOutletLabel = viewData.preferPharmacyOutletLabel;
		formData.preferLaboratoryStationId = viewData.preferLaboratoryStationId;
		formData.preferLaboratoryStationLabel = viewData.preferLaboratoryStationLabel;
		formData.preferRadiologyStationId = viewData.preferRadiologyStationId;
		formData.preferRadiologyStationLabel = viewData.preferRadiologyStationLabel;
		formData.stationSubStock = viewData.stationSubStock;
		formData.stationStatus = viewData.isActive;
		formData.startDate = viewData.startDate ? formatDate(viewData.startDate) : null;
		formData.endDate = viewData.endDate ? formatDate(viewData.endDate) : null;
		formData.facilityResourceType = viewData.facilityResourceTypeId;
		formData.note = viewData.note;
		formData.queueSlot = viewData.queueSlot;

		if (Array.isArray(viewData.stationQueues) && viewData.stationQueues.length > 0) {
			formData.queue_counter_list = viewData.stationQueues.map(row => QueueCounterItemsFormModel.mapFromViewModel(row));
		} else {
			formData.queue_counter_list = [];
		}

		return formData;
	}
}

interface IQueueCounterItemsForm {
	idUlid: FormControl<string | null> | string | null;
	servicePointNameEng: FormControl<string | null> | string | null;
	servicePointNameThai: FormControl<string | null> | string | null;
	organizationId_Ulid: FormControl<string | null> | string | null;
}

export class QueueCounterItemsForm implements IQueueCounterItemsForm {
	idUlid = new FormControl<string | null>(null);
	servicePointNameEng = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	servicePointNameThai = new FormControl<string | null>(null);
	organizationId_Ulid = new FormControl<string | null>(null);
}

export class QueueCounterItemsFormModel {
	idUlid: string | null;
	servicePointNameEng: string | null;
	servicePointNameThai: string | null;
	organizationId_Ulid: string | null;

	static mapFromViewModel(viewData: StationQueueViewModel): QueueCounterItemsFormModel {
		const formData = new QueueCounterItemsFormModel();

		formData.idUlid = viewData.idUlid;
		formData.servicePointNameEng = viewData.servicePointNameEng;
		formData.servicePointNameThai = viewData.servicePointNameThai;
		formData.organizationId_Ulid = viewData.organizationId_Ulid;
		return formData;
	}
}
