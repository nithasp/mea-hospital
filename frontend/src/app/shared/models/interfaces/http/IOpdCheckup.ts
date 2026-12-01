import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";

export interface IOpdCheckup {
	eye_examination: IOpdCheckupEye;
	ear_examination: IOpdCheckupEar;
	oral_examination: IOpdCheckupOral;
	lung_examination: IOpdCheckupLungs;
  ekg_examination: IOpdCheckupEKG;
  chest_xray_examination: IOpdCheckupChestXRay;
}

export interface IOpdCheckupEye extends IConcurrencyRequestV2 {
	distance_vision_va_left: IEnumV2;
	distance_vision_note_left: string;
	distance_vision_ph_left: IEnumV2;
	distance_vision_ph_note_left: string;
	distance_vision_va_right: IEnumV2;
	distance_vision_note_right: string;
	distance_vision_ph_right: IEnumV2;
	distance_vision_ph_note_right: string;
	distance_vision_summary: IEnumV2;

	near_vision_va_left: IEnumV2;
	near_vision_note_left: string;
	near_vision_ph_left: IEnumV2;
	near_vision_ph_note_left: string;
	near_vision_va_right: IEnumV2;
	near_vision_note_right: string;
	near_vision_ph_right: IEnumV2;
	near_vision_ph_note_right: string;
	near_vision_summary: IEnumV2;

	intermediate_vision_va_left: IEnumV2;
	intermediate_vision_note_left: string;
	intermediate_vision_ph_left: IEnumV2;
	intermediate_vision_ph_note_left: string;
	intermediate_vision_va_right: IEnumV2;
	intermediate_vision_note_right: string;
	intermediate_vision_ph_right: IEnumV2;
	intermediate_vision_ph_note_right: string;
	intermediate_vision_summary: IEnumV2;

	eye_pressure_left: number;
	eye_pressure_note_left: string;
	eye_pressure_right: number;
	eye_pressure_note_right: string;
	eye_pressure_summary: IEnumV2;
	eye_pressure_summary_note: string;

	color_blindness_left: IEnumV2;
	color_blindness_right: IEnumV2;

	light_perception_left: IEnumV2;
	light_perception_right: IEnumV2;
}

export interface IOpdCheckupEar extends IConcurrencyRequestV2 {
	frequency: Array<IOpdEarHearingLevel>;
	hearing_loss_left: IEnumV2;
	hearing_loss_right: IEnumV2;
	hearing_loss_summary: IEnumV2;
	ear_note: string;
	hearing_loss_comparison: number;
}

export interface IOpdEarHearingLevel {
  id: number;
	frequency: IEnumV2;
	hearing_left: number;
	hearing_right: number;
	hearing_summary: string;
}

export interface IOpdCheckupOral extends IConcurrencyRequestV2 {
	not_decayed: number;
	teeth_filling: number;
	teeth_filling_count: number;
	tooth_extraction: number;
	tooth_extraction_count: number;
	gums_type: IEnumV2;
	note: string;
	oral_hygiene_type: IEnumV2;
	tartar: number;
	oral_ulcer: number;
	torus_palatinus: number;
	dentures_to_fixing: number;
	other: number;
	other_note: string;
}

export interface IOpdCheckupLungs extends IConcurrencyRequestV2 {
	fvcl: number;
	fvc: number;
	fev1: number;
	summary_type: IEnumV2;
	summary_abnormal_type: IEnumV2;
	abnormal_type: IEnumV2;
	consult_doctor: number;
	other_recommendation: number;
	other_recommendation_note: string;
}

export interface IOpdCheckupEKG extends IConcurrencyRequestV2 {
	ekg_result: IEnumV2;
	note: string;
}

export interface IOpdCheckupChestXRay extends IConcurrencyRequestV2 {
	chest_result: IEnumV2;
	note: string;
}

