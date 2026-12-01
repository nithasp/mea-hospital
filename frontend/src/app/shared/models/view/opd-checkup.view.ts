import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import {
	IOpdCheckup,
	IOpdCheckupChestXRay,
	IOpdCheckupEar,
	IOpdCheckupEKG,
	IOpdCheckupEye,
	IOpdCheckupLungs,
	IOpdCheckupOral,
	IOpdEarHearingLevel
} from "../interfaces/http/IOpdCheckup";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { EnumV2ViewModel } from "./enum-v2.view";

export class OpdCheckupViewModel {
	eye_examination: OpdCheckupEyeViewModel;
	ear_examination: OpdCheckupEarViewModel;
	oral_examination: OpdCheckupOralViewModel;
	lung_examination: OpdCheckupLungsViewModel;
	ekg_examination: OpdCheckupEKGViewModel;
	chest_xray_examination: OpdCheckupChestXRayViewModel;

	static mapFromHttpModel(httpData: IOpdCheckup): OpdCheckupViewModel {
		const viewData = new OpdCheckupViewModel();

		viewData.eye_examination = OpdCheckupEyeViewModel.mapFromHttpModel(httpData.eye_examination ?? {});
		viewData.ear_examination = OpdCheckupEarViewModel.mapFromHttpModel(httpData.ear_examination ?? {});
		viewData.oral_examination = OpdCheckupOralViewModel.mapFromHttpModel(httpData.oral_examination ?? {});
		viewData.lung_examination = OpdCheckupLungsViewModel.mapFromHttpModel(httpData.lung_examination ?? {});
    viewData.ekg_examination = OpdCheckupEKGViewModel.mapFromHttpModel(httpData.ekg_examination ?? {});
    viewData.chest_xray_examination = OpdCheckupChestXRayViewModel.mapFromHttpModel(httpData.chest_xray_examination ?? {});

		return viewData;
	}
}

export class OpdCheckupEyeViewModel extends ConcurrencyRequestV2 {
	distance_vision_va_left: EnumV2ViewModel;
	distance_vision_note_left: string;
	distance_vision_ph_left: EnumV2ViewModel;
	distance_vision_ph_note_left: string;
	distance_vision_va_right: EnumV2ViewModel;
	distance_vision_note_right: string;
	distance_vision_ph_right: EnumV2ViewModel;
	distance_vision_ph_note_right: string;
	distance_vision_summary: EnumV2ViewModel;

	near_vision_va_left: EnumV2ViewModel;
	near_vision_note_left: string;
	near_vision_ph_left: EnumV2ViewModel;
	near_vision_ph_note_left: string;
	near_vision_va_right: EnumV2ViewModel;
	near_vision_note_right: string;
	near_vision_ph_right: EnumV2ViewModel;
	near_vision_ph_note_right: string;
	near_vision_summary: EnumV2ViewModel;

	intermediate_vision_va_left: EnumV2ViewModel;
	intermediate_vision_note_left: string;
	intermediate_vision_ph_left: EnumV2ViewModel;
	intermediate_vision_ph_note_left: string;
	intermediate_vision_va_right: EnumV2ViewModel;
	intermediate_vision_note_right: string;
	intermediate_vision_ph_right: EnumV2ViewModel;
	intermediate_vision_ph_note_right: string;
	intermediate_vision_summary: EnumV2ViewModel;

	eye_pressure_left: number;
	eye_pressure_note_left: string;
	eye_pressure_right: number;
	eye_pressure_note_right: string;
	eye_pressure_summary: EnumV2ViewModel;
	eye_pressure_summary_note: string;

	color_blindness_left: EnumV2ViewModel;
	color_blindness_right: EnumV2ViewModel;

	light_perception_left: EnumV2ViewModel;
	light_perception_right: EnumV2ViewModel;

	static mapFromHttpModel(httpData: IOpdCheckupEye): OpdCheckupEyeViewModel {
		const viewData = new OpdCheckupEyeViewModel();

		viewData.id = httpData.id;
		viewData.distance_vision_va_left = EnumV2ViewModel.mapFromHttpModel(httpData.distance_vision_va_left ?? {});
		viewData.distance_vision_note_left = httpData.distance_vision_note_left;
		viewData.distance_vision_ph_left = EnumV2ViewModel.mapFromHttpModel(httpData.distance_vision_ph_left ?? {});
		viewData.distance_vision_ph_note_left = httpData.distance_vision_ph_note_left;
		viewData.distance_vision_va_right = EnumV2ViewModel.mapFromHttpModel(httpData.distance_vision_va_right ?? {});
		viewData.distance_vision_note_right = httpData.distance_vision_note_right;
		viewData.distance_vision_ph_right = EnumV2ViewModel.mapFromHttpModel(httpData.distance_vision_ph_right ?? {});
		viewData.distance_vision_ph_note_right = httpData.distance_vision_ph_note_right;
		viewData.distance_vision_summary = EnumV2ViewModel.mapFromHttpModel(httpData.distance_vision_summary ?? {});
		viewData.near_vision_va_left = EnumV2ViewModel.mapFromHttpModel(httpData.near_vision_va_left ?? {});
		viewData.near_vision_note_left = httpData.near_vision_note_left;
		viewData.near_vision_ph_left = EnumV2ViewModel.mapFromHttpModel(httpData.near_vision_ph_left ?? {});
		viewData.near_vision_ph_note_left = httpData.near_vision_ph_note_left;
		viewData.near_vision_va_right = EnumV2ViewModel.mapFromHttpModel(httpData.near_vision_va_right ?? {});
		viewData.near_vision_note_right = httpData.near_vision_note_right;
		viewData.near_vision_ph_right = EnumV2ViewModel.mapFromHttpModel(httpData.near_vision_ph_right ?? {});
		viewData.near_vision_ph_note_right = httpData.near_vision_ph_note_right;
		viewData.near_vision_summary = EnumV2ViewModel.mapFromHttpModel(httpData.near_vision_summary ?? {});
		viewData.intermediate_vision_va_left = EnumV2ViewModel.mapFromHttpModel(httpData.intermediate_vision_va_left ?? {});
		viewData.intermediate_vision_note_left = httpData.intermediate_vision_note_left;
		viewData.intermediate_vision_ph_left = EnumV2ViewModel.mapFromHttpModel(httpData.intermediate_vision_ph_left ?? {});
		viewData.intermediate_vision_ph_note_left = httpData.intermediate_vision_ph_note_left;
		viewData.intermediate_vision_va_right = EnumV2ViewModel.mapFromHttpModel(
			httpData.intermediate_vision_va_right ?? {}
		);
		viewData.intermediate_vision_note_right = httpData.intermediate_vision_note_right;
		viewData.intermediate_vision_ph_right = EnumV2ViewModel.mapFromHttpModel(
			httpData.intermediate_vision_ph_right ?? {}
		);
		viewData.intermediate_vision_ph_note_right = httpData.intermediate_vision_ph_note_right;
		viewData.intermediate_vision_summary = EnumV2ViewModel.mapFromHttpModel(httpData.intermediate_vision_summary ?? {});
		viewData.eye_pressure_left = httpData.eye_pressure_left;
		viewData.eye_pressure_note_left = httpData.eye_pressure_note_left;
		viewData.eye_pressure_right = httpData.eye_pressure_right;
		viewData.eye_pressure_note_right = httpData.eye_pressure_note_right;
		viewData.eye_pressure_summary = EnumV2ViewModel.mapFromHttpModel(httpData.eye_pressure_summary ?? {});
		viewData.eye_pressure_summary_note = httpData.eye_pressure_summary_note;
		viewData.color_blindness_left = EnumV2ViewModel.mapFromHttpModel(httpData.color_blindness_left ?? {});
		viewData.color_blindness_right = EnumV2ViewModel.mapFromHttpModel(httpData.color_blindness_right ?? {});
		viewData.light_perception_left = EnumV2ViewModel.mapFromHttpModel(httpData.light_perception_left ?? {});
		viewData.light_perception_right = EnumV2ViewModel.mapFromHttpModel(httpData.light_perception_right ?? {});

		return viewData;
	}
}

export class OpdCheckupEarViewModel extends ConcurrencyRequestV2 {
	frequency: Array<OpdEarHearingLevelViewModel>;
	hearing_loss_left: EnumV2ViewModel;
	hearing_loss_right: EnumV2ViewModel;
	hearing_loss_summary: EnumV2ViewModel;
	ear_note: string;
	hearing_loss_comparison: number;

	static mapFromHttpModel(httpData: IOpdCheckupEar): OpdCheckupEarViewModel {
		const viewData = new OpdCheckupEarViewModel();

		viewData.id = httpData.id;
		viewData.frequency = httpData.frequency?.map(_x => OpdEarHearingLevelViewModel.mapFromHttpModel(_x)) ?? [];
		viewData.hearing_loss_left = EnumV2ViewModel.mapFromHttpModel(httpData.hearing_loss_left ?? {});
		viewData.hearing_loss_right = EnumV2ViewModel.mapFromHttpModel(httpData.hearing_loss_right ?? {});
		viewData.hearing_loss_summary = EnumV2ViewModel.mapFromHttpModel(httpData.hearing_loss_summary ?? {});
		viewData.ear_note = httpData.ear_note;
		viewData.hearing_loss_comparison = httpData.hearing_loss_comparison;

		return viewData;
	}
}

export class OpdEarHearingLevelViewModel {
	frequency: EnumV2ViewModel;
	hearing_left: number | null;
	hearing_right: number | null;
	hearing_summary: string;

	static mapFromHttpModel(httpData: IOpdEarHearingLevel): OpdEarHearingLevelViewModel {
		const viewData = new OpdEarHearingLevelViewModel();

		viewData.frequency = EnumV2ViewModel.mapFromHttpModel(httpData.frequency ?? {});
		viewData.hearing_left = httpData.hearing_left;
		viewData.hearing_right = httpData.hearing_right;
		viewData.hearing_summary = httpData.hearing_summary;

		return viewData;
	}
}

export class OpdCheckupOralViewModel extends ConcurrencyRequestV2 {
	not_decayed: boolean;
	teeth_filling: boolean;
	teeth_filling_count: number;
	tooth_extraction: boolean;
	tooth_extraction_count: number;
	gums_type: EnumV2ViewModel;
	note: string;
	oral_hygiene_type: EnumV2ViewModel;
	tartar: boolean;
	oral_ulcer: boolean;
	torus_palatinus: boolean;
	dentures_to_fixing: boolean;
	other: boolean;
	other_note: string;

	static mapFromHttpModel(httpData: IOpdCheckupOral): OpdCheckupOralViewModel {
		const viewData = new OpdCheckupOralViewModel();

		viewData.id = httpData.id;
		viewData.not_decayed = !!httpData.not_decayed;
		viewData.teeth_filling = !!httpData.teeth_filling;
		viewData.teeth_filling_count = httpData.teeth_filling_count;
		viewData.tooth_extraction = !!httpData.tooth_extraction;
		viewData.tooth_extraction_count = httpData.tooth_extraction_count;
		viewData.gums_type = EnumV2ViewModel.mapFromHttpModel(httpData.gums_type ?? {});
		viewData.note = httpData.note;
		viewData.oral_hygiene_type = EnumV2ViewModel.mapFromHttpModel(httpData.oral_hygiene_type ?? {});
		viewData.tartar = !!httpData.tartar;
		viewData.oral_ulcer = !!httpData.oral_ulcer;
		viewData.torus_palatinus = !!httpData.torus_palatinus;
		viewData.dentures_to_fixing = !!httpData.dentures_to_fixing;
		viewData.other = !!httpData.other;
		viewData.other_note = httpData.other_note;

		return viewData;
	}
}

export class OpdCheckupLungsViewModel extends ConcurrencyRequestV2 {
	fvcl: number;
	fvc: number;
	fev1: number;
	summary_type: EnumV2ViewModel;
	summary_abnormal_type: EnumV2ViewModel;
	abnormal_type: EnumV2ViewModel;
	consult_doctor: boolean;
	other_recommendation: boolean;
	other_recommendation_note: string;

	static mapFromHttpModel(httpData: IOpdCheckupLungs): OpdCheckupLungsViewModel {
		const viewData = new OpdCheckupLungsViewModel();

		viewData.id = httpData.id;
		viewData.fvcl = httpData.fvcl;
		viewData.fvc = httpData.fvc;
		viewData.fev1 = httpData.fev1;
		viewData.summary_type = EnumV2ViewModel.mapFromHttpModel(httpData.summary_type ?? {});
		viewData.summary_abnormal_type = EnumV2ViewModel.mapFromHttpModel(httpData.summary_abnormal_type ?? {});
		viewData.abnormal_type = EnumV2ViewModel.mapFromHttpModel(httpData.abnormal_type ?? {});
		viewData.consult_doctor = !!httpData.consult_doctor;
		viewData.other_recommendation = !!httpData.other_recommendation;
		viewData.other_recommendation_note = httpData.other_recommendation_note;

		return viewData;
	}
}

export class OpdCheckupEKGViewModel extends ConcurrencyRequestV2 {
	ekg_result: EnumV2ViewModel;
	note: string;

	static mapFromHttpModel(httpData: IOpdCheckupEKG): OpdCheckupEKGViewModel {
		const viewData = new OpdCheckupEKGViewModel();


		viewData.id = httpData.id;
		viewData.ekg_result = EnumV2ViewModel.mapFromHttpModel(httpData.ekg_result ?? {});
		viewData.note = httpData.note;

		return viewData;
	}
}

export class OpdCheckupChestXRayViewModel extends ConcurrencyRequestV2 {
	chest_result: EnumV2ViewModel;
	note: string;

	static mapFromHttpModel(httpData: IOpdCheckupChestXRay): OpdCheckupChestXRayViewModel {
		const viewData = new OpdCheckupChestXRayViewModel();

		viewData.id = httpData.id;
		viewData.chest_result = EnumV2ViewModel.mapFromHttpModel(httpData.chest_result ?? {});
		viewData.note = httpData.note;

		return viewData;
	}
}
