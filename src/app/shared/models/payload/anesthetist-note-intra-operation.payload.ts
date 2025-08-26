import { FormGroup } from "@angular/forms";
import { IAnesthetistVitalSign } from "../interfaces/http/IAnesthetistVitalSign";
import { OperationDetailAnesthetistNoteIntraForm } from "../forms/operation-anesthetist-note.form";
import { formatTimeSecond } from "@shared/functions";

export class AnesthetistNoteIntraOperationPayload {
	pre_induction_assignment: boolean | null | undefined;
	pre_induction_assignment_changes: string | null | undefined;
	pre_induction_assignment_changes_description: string | null | undefined;
	or_request_id: number | null | undefined;
	last_oral_intake: string | null | undefined;
	problems: string | null | undefined;
	pre_medication: string | null | undefined;
	effect: string | null | undefined;
	agents: string | null | undefined;
	medication: string | null | undefined;
	type_of_anesthesia: string | null | undefined;
	ga_inhalation: boolean | null | undefined;
	ga_inhalation_under_mask: boolean | null | undefined;
	ga_inhalation_lma: boolean | null | undefined;
	ga_inhalation_endotracheal: boolean | null | undefined;
	ga_tiva: boolean | null | undefined;
	ga_intramuscular: boolean | null | undefined;
	ra_spinal_block: boolean | null | undefined;
	ra_epidural_block: boolean | null | undefined;
	ra_epidural_block_tthoracic: boolean | null | undefined;
	ra_epidural_block_llumbar: boolean | null | undefined;
	ra_epidural_block_ccervical: boolean | null | undefined;
	ra_brachial_plexus_block: boolean | null | undefined;
	ra_intravenouse_regional_block: boolean | null | undefined;
	ra_approach: string | null | undefined;
	ra_site: string | null | undefined;
	ra_agent: string | null | undefined;
	ra_needle_size: string | null | undefined;
	ra_needle_bevel: string | null | undefined;
	ra_needle_depth: string | null | undefined;
	ra_catheter_size: string | null | undefined;
	ra_catheter_type: string | null | undefined;
	ra_catheter_depth: string | null | undefined;
	ra_attempt: string | null | undefined;
	ra_cfs: string | null | undefined;
	ra_analgesic: string | null | undefined;
	combined_ga_ra_planned: boolean | null | undefined;
	combined_ga_ra_filled: boolean | null | undefined;
	combined_ga_ra_inadequate_ra: boolean | null | undefined;
	type_of_anesthesia_other_description: string | null | undefined;
	intubation_technique: string | null | undefined;
	intubation_blind: string | null | undefined;
	intubation_direct_laryngoscopy: string | null | undefined;
	intubation_fiberopic: string | null | undefined;
	intubation_other: string | null | undefined;
	intubation_description: string | null | undefined;
	intubation_blade_straight: boolean | null | undefined;
	intubation_curved: boolean | null | undefined;
	intubation_blade_straight_description: string | null | undefined;
	intubation_curved_description: string | null | undefined;
	intubation_laryngoscopic_view: string | null | undefined;
	intubation_adjunct_stylet: boolean | null | undefined;
	intubation_adjunct_magills_forceps: boolean | null | undefined;
	intubation_adjunct_magills_other: boolean | null | undefined;
	intubation_adjunct_magills_other_description: string | null | undefined;
	intubation_attempts: string | null | undefined;
	intubation_time: string | null | undefined;
	intubation_difficulty: boolean | null | undefined;
	intubation_airway_type: string | null | undefined;
	intubation_airway_oral_airway_type: string | null | undefined;
	intubation_airway_oral_airway: boolean | null | undefined;
	intubation_airway_oral_airway_no: string | null | undefined;
	intubation_airway_oral_airway_nasal_airway: boolean | null | undefined;
	intubation_airway_oral_airway_nasal_airway_no: string | null | undefined;
	intubation_airway_oral_airway_trach_tube: boolean | null | undefined;
	intubation_airway_oral_airway_trach_tube_detail: string | null | undefined;
	intubation_airway_oral_airway_lma: boolean | null | undefined;
	intubation_airway_oral_airway_lma_no: string | null | undefined;
	intubation_airway_et_tube_cuff: boolean | null | undefined;
	intubation_airway_et_tube_cuff_size: string | null | undefined;
	intubation_airway_et_tube_cuff_depth: string | null | undefined;
	intubation_airway_et_tube_uncuff: boolean | null | undefined;
	intubation_airway_et_tube_uncuff_size: string | null | undefined;
	intubation_airway_et_tube_uncuff_depth: string | null | undefined;
	intubation_airway_other_rae: boolean | null | undefined;
	intubation_airway_other_rae_size: string | null | undefined;
	intubation_airway_other_rae_depth: string | null | undefined;
	intubation_airway_other_mlt: boolean | null | undefined;
	intubation_airway_other_mlt_size: string | null | undefined;
	intubation_airway_other_mlt_depth: string | null | undefined;
	intubation_airway_other_reinforced: boolean | null | undefined;
	intubation_airway_other_reinforced_size: string | null | undefined;
	intubation_airway_other_reinforced_depth: string | null | undefined;
	intubation_airway_other_dtl: boolean | null | undefined;
	intubation_airway_other_dtl_right: boolean | null | undefined;
	intubation_airway_other_dtl_right_size: string | null | undefined;
	intubation_airway_other_dtl_right_depth: string | null | undefined;
	intubation_airway_other_dtl_left: boolean | null | undefined;
	intubation_airway_other_dtl_left_size: string | null | undefined;
	intubation_airway_other_dtl_left_depth: string | null | undefined;
	intubation_airway_breathing_system_circle: boolean | null | undefined;
	intubation_airway_breathing_system_bain: boolean | null | undefined;
	intubation_airway_breathing_system_jackson_rees: boolean | null | undefined;
	intubation_airway_breathing_system_other: boolean | null | undefined;
	intubation_airway_breathing_system_other_description: string | null | undefined;
	intubation_airway_ventilation_spontanerous: string | null | undefined;
	intubation_airway_ventilation_assisted: string | null | undefined;
	intubation_airway_ventilation_controlled: string | null | undefined;
	intubation_airway_ventilation_jet: string | null | undefined;
	intubation_airway_monitoring_ecg: boolean | null | undefined;
	intubation_airway_monitoring_nibp: boolean | null | undefined;
	intubation_airway_monitoring_spo2: boolean | null | undefined;
	intubation_airway_monitoring_etco2: boolean | null | undefined;
	intubation_airway_monitoring_temp: boolean | null | undefined;
	intubation_airway_monitoring_precode_steth: boolean | null | undefined;
	intubation_airway_monitoring_esop_steth: boolean | null | undefined;
	intubation_airway_monitoring_urine: boolean | null | undefined;
	intubation_airway_monitoring_pip: boolean | null | undefined;
	intubation_airway_monitoring_ibp: boolean | null | undefined;
	intubation_airway_monitoring_cvp: boolean | null | undefined;
	intubation_airway_monitoring_pcwp: boolean | null | undefined;
	intubation_airway_monitoring_lap: boolean | null | undefined;
	intubation_airway_monitoring_pns: boolean | null | undefined;
	intubation_airway_monitoring_tee: boolean | null | undefined;
	intubation_airway_monitoring_ssep_mep: boolean | null | undefined;
	intubation_airway_monitoring_bis: boolean | null | undefined;
	intubation_airway_monitoring_fo: boolean | null | undefined;
	intubation_airway_monitoring_other: boolean | null | undefined;
	intubation_airway_monitoring_other_description: string | null | undefined;
	event: string | null | undefined;
	extubation_airway: string | null | undefined;
	extubation_airway_extubation: boolean | null | undefined;
	extubation_airway_extubation_retained_et_tube: boolean | null | undefined;
	extubation_airway_extubation_reintubation: boolean | null | undefined;
	extubation_airway_transfer_to_pacu: boolean | null | undefined;
	extubation_airway_transfer_to_pacu_time: string | null | undefined;
	extubation_airway_transfer_to_icu: boolean | null | undefined;
	extubation_airway_transfer_to_icu_time: string | null | undefined;
	before_extubation_response_to_verbal_command: boolean | null | undefined;
	before_extubation_adequate_spontaneous_ventilation: boolean | null | undefined;
	before_extubation_cough_on_suction: boolean | null | undefined;
	before_extubation_swallowing_gag: boolean | null | undefined;
	before_extubation_hand_grip_head_lift: boolean | null | undefined;
	after_extubation_dyspnea: boolean | null | undefined;
	after_extubation_uao: boolean | null | undefined;
	after_extubation_wheezing: boolean | null | undefined;
	after_extubation_cyancosis: boolean | null | undefined;
	after_extubation_other: string | null | undefined;
	intake_monitoring: string | null | undefined;
	output_monitoring: string | null | undefined;
	vital_sign: IAnesthetistVitalSign[] | null | undefined;
	anesthetist_intraop_complications: any | null | undefined;

	static mapFromFormModel(
		orRequestId: number,
		formData: Readonly<FormGroup<OperationDetailAnesthetistNoteIntraForm>["value"]>
	) {
		const payload: AnesthetistNoteIntraOperationPayload = new AnesthetistNoteIntraOperationPayload();

		payload.pre_induction_assignment = formData.pre_induction_assignment;
		payload.pre_induction_assignment_changes = [
			formData.sim_pre_induction_bp ? "BP" : null,
			formData.sim_pre_induction_pr ? "PR" : null,
			formData.sim_pre_induction_gcs ? "GCS" : null,
			formData.sim_pre_induction_labs ? "Labs" : null,
			formData.sim_pre_induction_other ? "Other" : null
		]
			.filter(Boolean)
			.join();
		payload.pre_induction_assignment_changes_description = formData.pre_induction_assignment_changes_description;
		payload.or_request_id = orRequestId;
		payload.last_oral_intake = formData.last_oral_intake;
		payload.problems = formData.problems;
		payload.pre_medication = formData.pre_medication;
		payload.effect = formData.effect;
		payload.agents = formData.agents;
		payload.medication = formData.medication;
		payload.type_of_anesthesia = formData.type_of_anesthesia;
		payload.ga_inhalation = formData.ga_inhalation;
		payload.ga_inhalation_under_mask = formData.ga_inhalation_under_mask;
		payload.ga_inhalation_lma = formData.ga_inhalation_lma;
		payload.ga_inhalation_endotracheal = formData.ga_inhalation_endotracheal;
		payload.ga_tiva = formData.ga_tiva;
		payload.ga_intramuscular = formData.ga_intramuscular;
		payload.ra_spinal_block = formData.ra_spinal_block;
		payload.ra_epidural_block = formData.ra_epidural_block;
		payload.ra_epidural_block_tthoracic = formData.ra_epidural_block_t_thoracic;
		payload.ra_epidural_block_llumbar = formData.ra_epidural_block_l_lumbar;
		payload.ra_epidural_block_ccervical = formData.ra_epidural_block_c_cervical;
		payload.ra_brachial_plexus_block = formData.ra_brachial_plexus_block;
		payload.ra_intravenouse_regional_block = formData.ra_intravenouse_regional_block;
		payload.ra_approach = formData.ra_approach;
		payload.ra_site = formData.ra_site;
		payload.ra_agent = formData.ra_agent;
		payload.ra_needle_size = formData.ra_needle_size;
		payload.ra_needle_bevel = formData.ra_needle_bevel;
		payload.ra_needle_depth = formData.ra_needle_depth;
		payload.ra_catheter_size = formData.ra_catheter_size;
		payload.ra_catheter_type = formData.ra_catheter_type;
		payload.ra_catheter_depth = formData.ra_catheter_depth;
		payload.ra_attempt = formData.ra_attempt;
		payload.ra_cfs = formData.ra_cfs;
		payload.ra_analgesic = formData.ra_analgesic;
		payload.combined_ga_ra_planned = formData.combined_ga_ra_planned;
		payload.combined_ga_ra_filled = formData.combined_ga_ra_filled;
		payload.combined_ga_ra_inadequate_ra = formData.combined_ga_ra_inadequate_ra;
		payload.type_of_anesthesia_other_description = formData.type_of_anesthesia_other_description;
		payload.intubation_technique = formData.intubation_technique;
		payload.intubation_blind = formData.intubation_blind;
		payload.intubation_direct_laryngoscopy = formData.intubation_direct_laryngoscopy;
		payload.intubation_fiberopic = formData.intubation_fiberopic;
		payload.intubation_other = formData.intubation_other;
		payload.intubation_description = formData.intubation_description;
		payload.intubation_blade_straight = formData.intubation_blade_straight;
		payload.intubation_curved = formData.intubation_curved;
		payload.intubation_blade_straight_description = formData.intubation_blade_straight_description;
		payload.intubation_curved_description = formData.intubation_curved_description;
		payload.intubation_laryngoscopic_view = formData.intubation_laryngoscopic_view;
		payload.intubation_adjunct_stylet = formData.intubation_adjunct_stylet;
		payload.intubation_adjunct_magills_forceps = formData.intubation_adjunct_magills_forceps;
		payload.intubation_adjunct_magills_other = formData.intubation_adjunct_magills_other;
		payload.intubation_adjunct_magills_other_description = formData.intubation_adjunct_magills_other_description;
		payload.intubation_attempts = formData.intubation_attempts;
		payload.intubation_time =
			formData.sim_minutes && formData.sim_seconds
				? AnesthetistNoteIntraOperationPayload.formatTime(formData.sim_minutes, formData.sim_seconds)
				: null;
		payload.intubation_difficulty = formData.intubation_difficulty;
		payload.intubation_airway_type = formData.intubation_airway_type;
		payload.intubation_airway_oral_airway_type = formData.intubation_airway_oral_airway_type;
		payload.intubation_airway_oral_airway = formData.intubation_airway_oral_airway;
		payload.intubation_airway_oral_airway_no = formData.intubation_airway_oral_airway_no;
		payload.intubation_airway_oral_airway_nasal_airway = formData.intubation_airway_oral_airway_nasal_airway;
		payload.intubation_airway_oral_airway_nasal_airway_no = formData.intubation_airway_oral_airway_nasal_airway_no;
		payload.intubation_airway_oral_airway_trach_tube = formData.intubation_airway_oral_airway_trach_tube;
		payload.intubation_airway_oral_airway_trach_tube_detail = formData.intubation_airway_oral_airway_trach_tube_detail;
		payload.intubation_airway_oral_airway_lma = formData.intubation_airway_oral_airway_lma;
		payload.intubation_airway_oral_airway_lma_no = formData.intubation_airway_oral_airway_lma_no;
		payload.intubation_airway_et_tube_cuff = formData.intubation_airway_et_tube_cuff;
		payload.intubation_airway_et_tube_cuff_size = formData.intubation_airway_et_tube_cuff_size;
		payload.intubation_airway_et_tube_cuff_depth = formData.intubation_airway_et_tube_cuff_depth;
		payload.intubation_airway_et_tube_uncuff = formData.intubation_airway_et_tube_uncuff;
		payload.intubation_airway_et_tube_uncuff_size = formData.intubation_airway_et_tube_uncuff_size;
		payload.intubation_airway_et_tube_uncuff_depth = formData.intubation_airway_et_tube_uncuff_depth;
		payload.intubation_airway_other_rae = formData.intubation_airway_other_rae;
		payload.intubation_airway_other_rae_size = formData.intubation_airway_other_rae_size;
		payload.intubation_airway_other_rae_depth = formData.intubation_airway_other_rae_depth;
		payload.intubation_airway_other_mlt = formData.intubation_airway_other_mlt;
		payload.intubation_airway_other_mlt_size = formData.intubation_airway_other_mlt_size;
		payload.intubation_airway_other_mlt_depth = formData.intubation_airway_other_mlt_depth;
		payload.intubation_airway_other_reinforced = formData.intubation_airway_other_reinforced;
		payload.intubation_airway_other_reinforced_size = formData.intubation_airway_other_reinforced_size;
		payload.intubation_airway_other_reinforced_depth = formData.intubation_airway_other_reinforced_depth;
		payload.intubation_airway_other_dtl = formData.intubation_airway_other_dtl;
		payload.intubation_airway_other_dtl_right = formData.intubation_airway_other_dtl_right;
		payload.intubation_airway_other_dtl_right_size = formData.intubation_airway_other_dtl_right_size;
		payload.intubation_airway_other_dtl_right_depth = formData.intubation_airway_other_dtl_right_depth;
		payload.intubation_airway_other_dtl_left = formData.intubation_airway_other_dtl_left;
		payload.intubation_airway_other_dtl_left_size = formData.intubation_airway_other_dtl_left_size;
		payload.intubation_airway_other_dtl_left_depth = formData.intubation_airway_other_dtl_left_depth;
		payload.intubation_airway_breathing_system_circle = formData.intubation_airway_breathing_system_circle;
		payload.intubation_airway_breathing_system_bain = formData.intubation_airway_breathing_system_bain;
		payload.intubation_airway_breathing_system_jackson_rees = formData.intubation_airway_breathing_system_jackson_rees;
		payload.intubation_airway_breathing_system_other = formData.intubation_airway_breathing_system_other;
		payload.intubation_airway_breathing_system_other_description =
			formData.intubation_airway_breathing_system_other_description;
		payload.intubation_airway_ventilation_spontanerous = formData.intubation_airway_ventilation_spontanerous;
		payload.intubation_airway_ventilation_assisted = formData.intubation_airway_ventilation_assisted;
		payload.intubation_airway_ventilation_controlled = formData.intubation_airway_ventilation_controlled;
		payload.intubation_airway_ventilation_jet = formData.intubation_airway_ventilation_jet;
		payload.intubation_airway_monitoring_ecg = formData.intubation_airway_monitoring_ecg;
		payload.intubation_airway_monitoring_nibp = formData.intubation_airway_monitoring_nibp;
		payload.intubation_airway_monitoring_spo2 = formData.intubation_airway_monitoring_spo2;
		payload.intubation_airway_monitoring_etco2 = formData.intubation_airway_monitoring_etco2;
		payload.intubation_airway_monitoring_temp = formData.intubation_airway_monitoring_temp;
		payload.intubation_airway_monitoring_precode_steth = formData.intubation_airway_monitoring_precode_steth;
		payload.intubation_airway_monitoring_esop_steth = formData.intubation_airway_monitoring_esop_steth;
		payload.intubation_airway_monitoring_urine = formData.intubation_airway_monitoring_urine;
		payload.intubation_airway_monitoring_pip = formData.intubation_airway_monitoring_pip;
		payload.intubation_airway_monitoring_ibp = formData.intubation_airway_monitoring_ibp;
		payload.intubation_airway_monitoring_cvp = formData.intubation_airway_monitoring_cvp;
		payload.intubation_airway_monitoring_pcwp = formData.intubation_airway_monitoring_pcwp;
		payload.intubation_airway_monitoring_lap = formData.intubation_airway_monitoring_lap;
		payload.intubation_airway_monitoring_pns = formData.intubation_airway_monitoring_pns;
		payload.intubation_airway_monitoring_tee = formData.intubation_airway_monitoring_tee;
		payload.intubation_airway_monitoring_ssep_mep = formData.intubation_airway_monitoring_ssep_mep;
		payload.intubation_airway_monitoring_bis = formData.intubation_airway_monitoring_bis;
		payload.intubation_airway_monitoring_fo = formData.intubation_airway_monitoring_fo;
		payload.intubation_airway_monitoring_other = formData.intubation_airway_monitoring_other;
		payload.intubation_airway_monitoring_other_description = formData.intubation_airway_monitoring_other_description;
		payload.event = formData.event;
		payload.extubation_airway = formData.extubation_airway;
		payload.extubation_airway_extubation = formData.extubation_airway_extubation;
		payload.extubation_airway_extubation_retained_et_tube = formData.extubation_airway_extubation_retained_et_tube;
		payload.extubation_airway_extubation_reintubation = formData.extubation_airway_extubation_reintubation;
		payload.extubation_airway_transfer_to_pacu = formData.extubation_airway_transfer_to_pacu;
		payload.extubation_airway_transfer_to_pacu_time = formData.extubation_airway_transfer_to_pacu_time
			? formatTimeSecond(formData.extubation_airway_transfer_to_pacu_time)
			: null;
		payload.extubation_airway_transfer_to_icu = formData.extubation_airway_transfer_to_icu;
		payload.extubation_airway_transfer_to_icu_time = formData.extubation_airway_transfer_to_icu_time
			? formatTimeSecond(formData.extubation_airway_transfer_to_icu_time)
			: null;
		payload.before_extubation_response_to_verbal_command = formData.before_extubation_response_to_verbal_command;
		payload.before_extubation_adequate_spontaneous_ventilation =
			formData.before_extubation_adequate_spontaneous_ventilation;
		payload.before_extubation_cough_on_suction = formData.before_extubation_cough_on_suction;
		payload.before_extubation_swallowing_gag = formData.before_extubation_swallowing_gag;
		payload.before_extubation_hand_grip_head_lift = formData.before_extubation_hand_grip_head_lift;
		payload.after_extubation_dyspnea = formData.after_extubation_dyspnea;
		payload.after_extubation_uao = formData.after_extubation_uao;
		payload.after_extubation_wheezing = formData.after_extubation_wheezing;
		payload.after_extubation_cyancosis = formData.after_extubation_cyancosis;
		payload.after_extubation_other = formData.after_extubation_other;
		payload.intake_monitoring = formData.intake_monitoring ? JSON.stringify(formData.intake_monitoring) : null;
		payload.output_monitoring = formData.output_monitoring ? JSON.stringify(formData.output_monitoring) : null;
		payload.vital_sign = formData.vital_sign?.map(element => {
			const dynamicField = { ...element };
			delete dynamicField.systolic;
			delete dynamicField.temperature;
			delete dynamicField.pulseRate;
			delete dynamicField.respiratoryRate;
			delete dynamicField.o2Sat;
			delete dynamicField.spo2;
			delete dynamicField.note;
			delete dynamicField.time;
			delete dynamicField.vitalSignId;

			for (const key of Object.keys(dynamicField)) {
				dynamicField[key] = dynamicField[key] ? dynamicField[key].toString() : null;
			}

			const vitalSign: IAnesthetistVitalSign = {
				id: element.vitalSignId ?? null,
				bp: element.systolic ? element.systolic?.toString() : null,
				temp: element.temperature ? element.temperature?.toString() : null,
				pr: element.pulseRate ? element.pulseRate?.toString() : null,
				rr: element.respiratoryRate ? element.respiratoryRate?.toString() : null,
				o2_sat: element.o2Sat ? element.o2Sat?.toString() : null,
				height: null,
				weight: null,
				spo2: element.spo2 ? element.spo2?.toString() : null,
				note: element.note ? element.note : null,
				date_time: null,
				vital_sign_time: element.time ? `${element.time?.toString()}:00` : null,
				custom_fields: dynamicField ? JSON.stringify(dynamicField) : null
			};

			return vitalSign;
		});
		payload.anesthetist_intraop_complications = [];

		return payload;
	}

	static formatTime(minutes: string, seconds: string): string {
		return `00:${minutes.padStart(2, "0")}:${seconds.padStart(2, "0")}`;
	}
}
