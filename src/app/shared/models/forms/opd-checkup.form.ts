import { FormControl, FormGroup } from "@angular/forms";

import { OpdCheckupChestXRayViewModel, OpdCheckupEKGViewModel, OpdCheckupViewModel } from "../view/opd-checkup.view";
import { OpdCheckupEyeForm, OpdCheckupEyeFormModel } from "./opd-checkup-eye.form";
import { OpdCheckupEarForm, OpdCheckupEarFormModel } from "./opd-checkup-ear.form";
import { OpdCheckupOralForm, OpdCheckupOralFormModel } from "./opd-checkup-oral.form";
import { OpdCheckupLungsForm, OpdCheckupLungsFormModel } from "./opd-checkup-lungs.form";

interface IOpdCheckupEKGForm {
	id: FormControl<number | null> | number | null;
	ekg_result_id: FormControl<number | null> | number | null;
	note: FormControl<string | null> | string | null;
}

export class OpdCheckupEKGForm implements IOpdCheckupEKGForm {
	id = new FormControl<number | null>(null);
	ekg_result_id = new FormControl<number | null>(null);
	note = new FormControl<string | null>(null);
}

export class OpdCheckupEKGFormModel {
	id: number;
	ekg_result_id: number;
	note: string;

	static mapFromViewModel(viewData: OpdCheckupEKGViewModel): OpdCheckupEKGFormModel {
		const formData = new OpdCheckupEKGFormModel();

		formData.id = viewData.id;
		formData.ekg_result_id = viewData.ekg_result.id;
		formData.note = viewData.note;

		return formData;
	}
}

interface IOpdCheckupChestXRayForm {
	id: FormControl<number | null> | number | null;
	chest_result_id: FormControl<number | null> | number | null;
	note: FormControl<string | null> | string | null;
}

export class OpdCheckupChestXRayForm implements IOpdCheckupChestXRayForm {
	id = new FormControl<number | null>(null);
	chest_result_id = new FormControl<number | null>(null);
	note = new FormControl<string | null>(null);
}

export class OpdCheckupChestXRayFormModel {
	id: number;
	chest_result_id: number;
	note: string;

	static mapFromViewModel(viewData: OpdCheckupChestXRayViewModel): OpdCheckupChestXRayFormModel {
		const formData = new OpdCheckupChestXRayFormModel();

		formData.id = viewData.id;
		formData.chest_result_id = viewData.chest_result.id;
		formData.note = viewData.note;

		return formData;
	}
}

interface IOpdCheckupForm {
	visit_uuid: FormControl<string | null> | string | null;
	patient_uuid: FormControl<string | null> | string | null;
	eye_examination: FormGroup<OpdCheckupEyeForm> | OpdCheckupEyeFormModel;
	ear_examination: FormGroup<OpdCheckupEarForm> | OpdCheckupEarFormModel;
	oral_examination: FormGroup<OpdCheckupOralForm> | OpdCheckupOralFormModel;
  ekg_examination: FormGroup<OpdCheckupEKGForm> | OpdCheckupEKGForm;
  chest_xray_examination: FormGroup<OpdCheckupChestXRayForm> | OpdCheckupChestXRayForm;
  
}

export class OpdCheckupForm implements IOpdCheckupForm {
	visit_uuid = new FormControl<string | null>(null);
	patient_uuid = new FormControl<string | null>(null);
	eye_examination = new FormGroup<OpdCheckupEyeForm>(new OpdCheckupEyeForm());
	ear_examination = new FormGroup<OpdCheckupEarForm>(new OpdCheckupEarForm());
	oral_examination = new FormGroup<OpdCheckupOralForm>(new OpdCheckupOralForm());
	lung_examination = new FormGroup<OpdCheckupLungsForm>(new OpdCheckupLungsForm());
  ekg_examination = new FormGroup<OpdCheckupEKGForm>(new OpdCheckupEKGForm());
  chest_xray_examination = new FormGroup<OpdCheckupChestXRayForm>(new OpdCheckupChestXRayForm());
}

export class OpdCheckupFormModel {
	visit_uuid: string;
	patient_uuid: string;
	eye_examination: OpdCheckupEyeFormModel;
	ear_examination: OpdCheckupEarFormModel;
	oral_examination: OpdCheckupOralFormModel;
	lung_examination: OpdCheckupLungsFormModel;
  ekg_examination: OpdCheckupEKGFormModel;
  chest_xray_examination: OpdCheckupChestXRayFormModel;

	static mapFromViewModel(viewData: OpdCheckupViewModel): OpdCheckupFormModel {
		const formData = new OpdCheckupFormModel();

    
		formData.eye_examination = OpdCheckupEyeFormModel.mapFromViewModel(viewData.eye_examination ?? {});
		formData.ear_examination = OpdCheckupEarFormModel.mapFromViewModel(viewData.ear_examination ?? {});
		formData.oral_examination = OpdCheckupOralFormModel.mapFromViewModel(viewData.oral_examination ?? {});
		formData.lung_examination = OpdCheckupLungsFormModel.mapFromViewModel(viewData.lung_examination ?? {});
    formData.ekg_examination = OpdCheckupEKGFormModel.mapFromViewModel(viewData.ekg_examination ?? {});
    formData.chest_xray_examination = OpdCheckupChestXRayFormModel.mapFromViewModel(viewData.chest_xray_examination ?? {});

		return formData;
	}
}
