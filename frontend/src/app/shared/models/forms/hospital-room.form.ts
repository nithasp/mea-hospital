import { FormControl, Validators } from "@angular/forms";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { HospitalRoomViewModel } from "@shared/models/view/hospital-room.view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

export interface IEquipmentTableForm extends ProgressStatus {
	equipmentName: string;
	serialNumber: string;
	type: string;
}

interface IHospitalRoomForm {
	roomCode: FormControl<string> | string;
	roomName: FormControl<string> | string;
	roomNumber: FormControl<string | null> | string | null;
	parentMsoTypeId: FormControl<number | null> | number | null;
	parentMsoTypeLabel: FormControl<string | null> | string | null;
	institutionLabel: FormControl<string | null> | string | null;
	institutionId: FormControl<string | null> | string | null;
	buildingLabel: FormControl<string | null> | string | null;
	buildingId: FormControl<string | null> | string | null;
	floorLabel: FormControl<string | null> | string | null;
	floorId: FormControl<string | null> | string | null;
	departmentLabel: FormControl<string | null> | string | null;
	departmentId: FormControl<string | null> | string | null;
	roomTypeLabel: FormControl<string | null> | string | null;
	roomTypeId: FormControl<number | null> | number | null;
	resourceContainerId: FormControl<number | null> | number | null;
	assignStationLabel: FormControl<string | null> | string | null;
	assignStationId: FormControl<string | null> | string | null;
	assignStationChip: FormControl<Array<AutoCompleteOption<IMasterData>>> | Array<AutoCompleteOption<IMasterData>>;
	assignEquipmentLabel: FormControl<string[] | null> | string[] | null;
	assignEquipmentId: FormControl<string[] | null> | string[] | null;
	assignEquipmentTable: FormControl<IEquipmentTableForm[] | null> | IEquipmentTableForm[] | null;
	recordVersion?: FormControl<number | null> | number;
}

export class HospitalRoomForm implements IHospitalRoomForm {
	roomCode = new FormControl<string>("", { validators: [Validators.required], nonNullable: true });
	roomName = new FormControl<string>("", { validators: [Validators.required], nonNullable: true });
	roomNumber = new FormControl<string | null>("", { nonNullable: true });
	parentMsoTypeId = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	parentMsoTypeLabel = new FormControl<string | null>(null, { nonNullable: true });
	institutionId = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	institutionLabel = new FormControl<string | null>(null, { nonNullable: true });
	buildingLabel = new FormControl<string | null>(null, { nonNullable: true });
	buildingId = new FormControl<string | null>(null, { nonNullable: true });
	floorLabel = new FormControl<string | null>(null, { nonNullable: true });
	floorId = new FormControl<string | null>(null, { nonNullable: true });
	departmentLabel = new FormControl<string | null>(null, { nonNullable: true });
	departmentId = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	roomTypeLabel = new FormControl<string | null>(null, { nonNullable: true });
	roomTypeId = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	resourceContainerId = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });

	assignStationLabel = new FormControl<string | null>(null, { nonNullable: true });
	assignStationId = new FormControl<string | null>(null, { nonNullable: true });
	assignStationChip = new FormControl<Array<AutoCompleteOption<IMasterData>>>([], {
		nonNullable: true
	});
	assignEquipmentLabel = new FormControl<string[] | null>(null, { nonNullable: true });
	assignEquipmentId = new FormControl<string[] | null>(null, { nonNullable: true });
	assignEquipmentTable = new FormControl<IEquipmentTableForm[] | null>(null, { nonNullable: true });
	recordVersion = new FormControl<number | null>(null);
}

export class HospitalRoomFormModel implements IHospitalRoomForm {
	roomCode: string;
	roomName: string;
	roomNumber: string | null;
	parentMsoTypeId: number;
	parentMsoTypeLabel: string;
	institutionLabel: string;
	institutionId: string;
	buildingLabel: string | null;
	buildingId: string | null;
	floorLabel: string | null;
	floorId: string | null;
	departmentLabel: string;
	departmentId: string;
	roomTypeLabel: string;
	roomTypeId: number;
	resourceContainerId: number;
	assignStationLabel: string | null;
	assignStationId: string | null;
	assignStationChip: Array<AutoCompleteOption<IMasterData>>;
	assignEquipmentTable: IEquipmentTableForm[];
	assignEquipmentLabel: string[] | null;
	assignEquipmentId: string[] | null;
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: HospitalRoomViewModel): HospitalRoomFormModel {
		const formData = new HospitalRoomFormModel();
		formData.roomCode = viewData.roomCode;
		formData.roomName = viewData.roomName;
		formData.roomNumber = viewData.roomNumber;
		formData.parentMsoTypeId = viewData.parentMsoTypeId;
		formData.parentMsoTypeLabel = viewData.parentMsoTypeLabel;
		formData.institutionLabel = viewData.institutionLabel;
		formData.institutionId = viewData.institutionId;
		formData.buildingLabel = viewData.buildingLabel;
		formData.buildingId = viewData.buildingId;
		formData.floorLabel = viewData.floorLabel;
		formData.floorId = viewData.floorId;
		formData.departmentLabel = viewData.departmentLabel;
		formData.departmentId = viewData.departmentId;
		formData.roomTypeLabel = viewData.roomTypeLabel;
		formData.roomTypeId = viewData.roomTypeId;
		formData.assignStationLabel = viewData.assignStationLabel;
		formData.assignStationId = viewData.assignStationId;
		formData.assignStationChip = viewData.assignStationChips as Array<AutoCompleteOption<IMasterData>>;
		formData.assignEquipmentLabel = viewData.assignedEquipmentLabel;
		formData.assignEquipmentId = viewData.assignedEquipmentId;

		return formData;
	}
}
