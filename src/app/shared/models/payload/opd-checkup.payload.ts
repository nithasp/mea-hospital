import { EarHearingLevelFormModel, OpdCheckupEarFormModel } from "../forms/opd-checkup-ear.form";
import { OpdCheckupEyeFormModel } from "../forms/opd-checkup-eye.form";
import { OpdCheckupLungsFormModel } from "../forms/opd-checkup-lungs.form";
import { OpdCheckupOralFormModel } from "../forms/opd-checkup-oral.form";
import { OpdCheckupChestXRayFormModel, OpdCheckupEKGFormModel, OpdCheckupFormModel } from "../forms/opd-checkup.form";

export class OpdCheckupPayload {
	patient_uuid: string;
	visit_uuid: string;
	check_up_request_eye: OpdCheckupEyePayload;
	check_up_request_ear: OpdCheckupEarPayload;
	check_up_request_oral: OpdCheckupOralPayload;
	check_up_request_lung: OpdCheckupLungsPayload;
	check_up_request_ekg: OpdCheckupEKGPayload;
	check_up_request_chest_xray: OpdCheckupChestXRayPayload;

	static mapFromFormModel(formData: OpdCheckupFormModel): OpdCheckupPayload {
		const payload = new OpdCheckupPayload();

		payload.patient_uuid = formData.patient_uuid;
		payload.visit_uuid = formData.visit_uuid;
		payload.check_up_request_eye = OpdCheckupEyePayload.mapFromFormModel(formData.eye_examination);
		payload.check_up_request_ear = OpdCheckupEarPayload.mapFromFormModel(formData.ear_examination);
		payload.check_up_request_oral = OpdCheckupOralPayload.mapFromFormModel(formData.oral_examination);
		payload.check_up_request_lung = OpdCheckupLungsPayload.mapFromFormModel(formData.lung_examination);
		payload.check_up_request_ekg = OpdCheckupEKGPayload.mapFromFormModel(formData.ekg_examination);
		payload.check_up_request_chest_xray = OpdCheckupChestXRayPayload.mapFromFormModel(formData.chest_xray_examination);

		return payload;
	}
}

export class OpdCheckupEyePayload {
	id: number;
	distance_vision_va_left: number;
	distance_vision_note_left: string;
	distance_vision_ph_left: number;
	distance_vision_ph_note_left: string;
	distance_vision_va_right: number;
	distance_vision_note_right: string;
	distance_vision_ph_right: number;
	distance_vision_ph_note_right: string;
	distance_vision_summary: number;

	intermediate_vision_va_left: number;
	intermediate_vision_note_left: string;
	intermediate_vision_ph_left: number;
	intermediate_vision_ph_note_left: string;
	intermediate_vision_va_right: number;
	intermediate_vision_note_right: string;
	intermediate_vision_ph_right: number;
	intermediate_vision_ph_note_right: string;
	intermediate_vision_summary: number;

  near_vision_va_left: number;
	near_vision_note_left: string;
	near_vision_ph_left: number;
	near_vision_ph_note_left: string;
	near_vision_va_right: number;
	near_vision_note_right: string;
	near_vision_ph_right: number;
	near_vision_ph_note_right: string;
	near_vision_summary: number;

	eye_pressure_left: number;
  eye_pressure_note_left: string;
	eye_pressure_right: number;
	eye_pressure_note_right: string;
	eye_pressure_summary: number;

	color_blindness_left: number;
	color_blindness_right: number;

	light_perception_left: number;
	light_perception_right: number;

	static mapFromFormModel(formData: OpdCheckupEyeFormModel): OpdCheckupEyePayload {
		const payload = new OpdCheckupEyePayload();

		if (formData.id) payload.id = formData.id;

		payload.distance_vision_va_left = formData.distance_vision[0].va;
		payload.distance_vision_note_left = formData.distance_vision[0].va_note;
		payload.distance_vision_ph_left = formData.distance_vision[0].ph;
		payload.distance_vision_ph_note_left = formData.distance_vision[0].ph_note;
		payload.distance_vision_va_right = formData.distance_vision[1].va;
		payload.distance_vision_note_right = formData.distance_vision[1].va_note;
		payload.distance_vision_ph_right = formData.distance_vision[1].ph;
		payload.distance_vision_ph_note_right = formData.distance_vision[1].ph_note;
		payload.distance_vision_summary = formData.distance_vision_summary;

    payload.intermediate_vision_va_left = formData.intermediate_vision[0].va;
    payload.intermediate_vision_note_left = formData.intermediate_vision[0].va_note;
    payload.intermediate_vision_ph_left = formData.intermediate_vision[0].ph;
    payload.intermediate_vision_ph_note_left = formData.intermediate_vision[0].ph_note;
    payload.intermediate_vision_va_right = formData.intermediate_vision[1].va;
    payload.intermediate_vision_note_right = formData.intermediate_vision[1].va_note;
    payload.intermediate_vision_ph_right = formData.intermediate_vision[1].ph;
    payload.intermediate_vision_ph_note_right = formData.intermediate_vision[1].ph_note;
    payload.intermediate_vision_summary = formData.intermediate_vision_summary;

    payload.near_vision_va_left = formData.near_vision[0].va;
    payload.near_vision_note_left = formData.near_vision[0].va_note;
    payload.near_vision_ph_left = formData.near_vision[0].ph;
    payload.near_vision_ph_note_left = formData.near_vision[0].ph_note;
    payload.near_vision_va_right = formData.near_vision[1].va;
    payload.near_vision_note_right = formData.near_vision[1].va_note;
    payload.near_vision_ph_right = formData.near_vision[1].ph;
    payload.near_vision_ph_note_right = formData.near_vision[1].ph_note;
    payload.near_vision_summary = formData.near_vision_summary;
    
		payload.eye_pressure_left = formData.eye_pressure[0].pressure;
		payload.eye_pressure_note_left = formData.eye_pressure[0].note;
		payload.eye_pressure_right = formData.eye_pressure[1].pressure;
    payload.eye_pressure_note_right = formData.eye_pressure[1].note;
		payload.eye_pressure_summary = formData.eye_pressure_summary;

		payload.color_blindness_left = formData.color_blindness[0].result;
		payload.color_blindness_right = formData.color_blindness[1].result;

		payload.light_perception_left = formData.light_perception[0].result;
		payload.light_perception_right = formData.light_perception[1].result;

		return payload;
	}
}

export class OpdCheckupEarPayload {
	id: number;
	frequency: EarHearingLevelPayload[];
	hearing_loss_left_id: number | null;
	hearing_loss_right_id: number | null;
	hearing_loss_summary_id: number;
	hearing_loss_comparison: number;
	ear_note: string;

	static mapFromFormModel(formData: OpdCheckupEarFormModel): OpdCheckupEarPayload {
		const payload = new OpdCheckupEarPayload();

		if (formData.id) payload.id = formData.id;

		payload.frequency = formData.hearing_level.map(_y => EarHearingLevelPayload.mapFromFormModel(_y));
		payload.hearing_loss_left_id = formData.hearing_loss[0].normal ?? formData.hearing_loss[0].abnormal ?? null;
		payload.hearing_loss_right_id = formData.hearing_loss[1].normal ?? formData.hearing_loss[1].abnormal ?? null;
		payload.hearing_loss_summary_id = formData.hearing_loss_summary;
		payload.hearing_loss_comparison = Number(formData.hearing_loss_comparison);
		payload.ear_note = formData.ear_note;

		return payload;
	}
}

export class EarHearingLevelPayload {
	frequency_id: number;
	hearing_left: number | null;
	hearing_right: number | null;
	hearing_summary: string;

	static mapFromFormModel(formData: EarHearingLevelFormModel): EarHearingLevelPayload {
		const payload = new EarHearingLevelPayload();

		payload.frequency_id = formData.frequency_id;
		payload.hearing_left = formData.hearing_left;
		payload.hearing_right = formData.hearing_right;
		payload.hearing_summary = formData.hearing_summary;

		return payload;
	}
}

export class OpdCheckupOralPayload {
	id: number;
	not_decayed: number;
	teeth_felling: number;
	teeth_felling_count: number;
	tooth_extraction: number;
	tooth_extraction_count: number;
	note: string;
	tartar: number;
	oral_ulcer: number;
	torus_palatinus: number;
	dentures_to_fixing: number;
	other: number;
	other_note: string;
	gums_id: number;
	oral_hygiene: number;

	static mapFromFormModel(formData: OpdCheckupOralFormModel): OpdCheckupOralPayload {
		const payload = new OpdCheckupOralPayload();

		if (formData.id) payload.id = formData.id;

		payload.not_decayed = Number(formData.not_decayed);
		payload.teeth_felling = Number(formData.teeth_filling);
		payload.teeth_felling_count = formData.teeth_filling_count;
		payload.tooth_extraction = Number(formData.tooth_extraction);
		payload.tooth_extraction_count = formData.tooth_extraction_count;
		payload.note = formData.note;
		payload.tartar = Number(formData.tartar);
		payload.oral_ulcer = Number(formData.oral_ulcer);
		payload.torus_palatinus = Number(formData.torus_palatinus);
		payload.dentures_to_fixing = Number(formData.dentures_to_fixing);
		payload.other = Number(formData.other);
		payload.other_note = formData.other_note;
		payload.gums_id = formData.gums_id;
		payload.oral_hygiene = formData.oral_hygiene_id;

		return payload;
	}
}

export class OpdCheckupLungsPayload {
	id: number;
	fvcl: number;
	fvc: number;
	fev1: number;
	consult_doctor: number;
	other_recommendation: number;
	other_recommendation_note: string;
	summary_type_id: number;
	summary_abnormal_type: number;
	abnormal_type: number;

	static mapFromFormModel(formData: OpdCheckupLungsFormModel): OpdCheckupLungsPayload {
		const payload = new OpdCheckupLungsPayload();

		if (formData.id) payload.id = formData.id;

		payload.fvcl = formData.fvcl;
		payload.fvc = formData.fvc;
		payload.fev1 = formData.fev1;
		payload.consult_doctor = Number(formData.consult_doctor);
		payload.other_recommendation = Number(formData.other_recommendation);
		payload.other_recommendation_note = formData.other_recommendation_note;
		payload.summary_type_id = formData.summary_type_id;
		payload.summary_abnormal_type = formData.summary_abnormal_type_id;
		payload.abnormal_type = formData.abnormal_type_id;

		return payload;
	}
}

export class OpdCheckupEKGPayload {
	id: number;
	ekg_result_id: number;
	ekg_note: string;

	static mapFromFormModel(formData: OpdCheckupEKGFormModel): OpdCheckupEKGPayload {
		const payload = new OpdCheckupEKGPayload();

		if (formData.id) payload.id = formData.id;

		payload.ekg_result_id = formData.ekg_result_id;
		payload.ekg_note = formData.note;

		return payload;
	}
}

export class OpdCheckupChestXRayPayload {
	id: number;
	chest_result_id: number;
	chest_note: string;

	static mapFromFormModel(formData: OpdCheckupChestXRayFormModel): OpdCheckupChestXRayPayload {
		const payload = new OpdCheckupChestXRayPayload();

		if (formData.id) payload.id = formData.id;

		payload.chest_result_id = formData.chest_result_id;
		payload.chest_note = formData.note;

		return payload;
	}
}
