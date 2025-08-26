import { FormControl, FormGroup, Validators } from "@angular/forms";
import { IWardSetupInPatientRoomViewModel } from "../view/ward-setup-in-patient-room.view";

export interface IWardSetupInPatientRoomForm {
	hospitalUuid: FormControl<string | null>;
	buildingUuid: FormControl<string | null>;
	floorUuid: FormControl<string | null>;
	departmentUuid: FormControl<string | null>;
	wardId: FormControl<number | null>;
	wardName: FormControl<string | null>;
	nurseUuid: FormControl<string | null>;
	roomTypeId: FormControl<number | null>;
	roomNo: FormControl<string | null>;
	roomId: FormControl<number | null>;
	bedCapacity: FormControl<number | null>;
	note: FormControl<string | null>;
	activeStatus: FormControl<boolean | null>;
}

export type WardSetupInPatientRoomFormValueType = FormGroup<IWardSetupInPatientRoomForm>["value"];

export class WardSetupInPatientRoomForm implements IWardSetupInPatientRoomForm {
	hospitalUuid: FormControl<string | null> = new FormControl(null, Validators.required);
	buildingUuid: FormControl<string | null> = new FormControl({value: null, disabled: true});
	floorUuid: FormControl<string | null> = new FormControl({value: null, disabled: true});
	departmentUuid: FormControl<string | null> = new FormControl(null);
	wardId: FormControl<number | null> = new FormControl(null, Validators.required);
	wardName: FormControl<string | null> = new FormControl({value: null, disabled: true});
	nurseUuid: FormControl<string | null> = new FormControl({value: null, disabled: true});
	roomTypeId: FormControl<number | null> = new FormControl(null, Validators.required);
	roomNo: FormControl<string | null> = new FormControl(null, Validators.required);
	roomId: FormControl<number | null> = new FormControl({value: null, disabled: true});
	bedCapacity: FormControl<number | null> = new FormControl(1);
	note: FormControl<string | null> = new FormControl(null);
	activeStatus: FormControl<boolean | null> = new FormControl(true);

	static mapFromViewModel(viewData: IWardSetupInPatientRoomViewModel): IWardSetupInPatientRoomForm {
		const form: IWardSetupInPatientRoomForm = new WardSetupInPatientRoomForm();

		form.hospitalUuid.setValue(viewData.hospitalUuid!);
		form.buildingUuid.setValue(viewData.buildingUuid!);
		form.floorUuid.setValue(viewData.floorUuid!);
		form.departmentUuid.setValue(viewData.departmentUuid!);
		form.wardId.setValue(viewData.wardId!);
		form.wardName.setValue((viewData.wardId!).toString());
		form.nurseUuid.setValue(viewData.nurseStationUuid!);
		form.roomTypeId.setValue(viewData?.roomType?.at(0)?.id!);
		form.roomNo.setValue(viewData.roomNo!);
		form.roomId.setValue(viewData.id!);
		form.bedCapacity.setValue(viewData.bedCapacity!);
		form.note.setValue(viewData.note!);
		form.activeStatus.setValue(viewData.is_active ? true : false);

		return form;
	}
}
