import { FormControl, FormGroup } from "@angular/forms";
import { convertJsonString, convertTime24to12, extractMinutesAndSeconds } from "@shared/functions";
import {
	IAnesthetistOperationVitalSignValue,
	IMonitoringInputTableForm
} from "src/app/features/restricted-features/operation/patient-list/patient-list-requests/patient-view/anesthetist-operation/shared/ui/models/forms";

interface IOperationItemAnesthetistNoteForm {}

export class OperationItemAnesthetistNoteForm implements IOperationItemAnesthetistNoteForm {
	pre_files = new FormControl<any>([]);
	intra_files = new FormControl<any>([]);
	post_files = new FormControl<any>([]);
}

export class OperationDetailAnesthetistNoteIntraForm implements IOperationItemAnesthetistNoteForm {
	extubation_airway_transfer_to_icu_time = new FormControl<string | null>(null);
	or_request_id = new FormControl<number | null>(null);
	sim_pre_induction_bp = new FormControl<boolean | null>(null);
	sim_pre_induction_pr = new FormControl<boolean | null>(null);
	sim_pre_induction_gcs = new FormControl<boolean | null>(null);
	sim_pre_induction_labs = new FormControl<boolean | null>(null);
	sim_pre_induction_other = new FormControl<boolean | null>(null);
	sim_minutes = new FormControl<string | null>(null);
	sim_seconds = new FormControl<string | null>(null);
	pre_induction_assignment = new FormControl<boolean | null>(null);
	pre_induction_assignment_changes = new FormControl<string | null>(null);
	pre_induction_assignment_changes_description = new FormControl<string | null>(null);
	last_oral_intake = new FormControl<string | null>(null);
	problems = new FormControl<string | null>(null);
	pre_medication = new FormControl<string | null>(null);
	effect = new FormControl<string | null>(null);
	agents = new FormControl<string | null>(null);
	medication = new FormControl<string | null>(null);
	type_of_anesthesia = new FormControl<string | null>(null);
	ga_inhalation = new FormControl<boolean | null>(null);
	ga_inhalation_under_mask = new FormControl<boolean | null>(null);
	ga_inhalation_lma = new FormControl<boolean | null>(null);
	ga_inhalation_endotracheal = new FormControl<boolean | null>(null);
	ga_tiva = new FormControl<boolean | null>(null);
	ga_intramuscular = new FormControl<boolean | null>(null);
	ra_spinal_block = new FormControl<boolean | null>(null);
	ra_epidural_block = new FormControl<boolean | null>(null);
	ra_epidural_block_t_thoracic = new FormControl<boolean | null>(null);
	ra_epidural_block_l_lumbar = new FormControl<boolean | null>(null);
	ra_epidural_block_c_cervical = new FormControl<boolean | null>(null);
	ra_brachial_plexus_block = new FormControl<boolean | null>(null);
	ra_intravenouse_regional_block = new FormControl<boolean | null>(null);
	ra_approach = new FormControl<string | null>(null);
	ra_site = new FormControl<string | null>(null);
	ra_agent = new FormControl<string | null>(null);
	ra_needle_size = new FormControl<string | null>(null);
	ra_needle_bevel = new FormControl<string | null>(null);
	ra_needle_depth = new FormControl<string | null>(null);
	ra_catheter_size = new FormControl<string | null>(null);
	ra_catheter_type = new FormControl<string | null>(null);
	ra_catheter_depth = new FormControl<string | null>(null);
	ra_attempt = new FormControl<string | null>(null);
	ra_cfs = new FormControl<string | null>(null);
	ra_analgesic = new FormControl<string | null>(null);
	combined_ga_ra_planned = new FormControl<boolean | null>(null);
	combined_ga_ra_filled = new FormControl<boolean | null>(null);
	combined_ga_ra_inadequate_ra = new FormControl<boolean | null>(null);
	type_of_anesthesia_other_description = new FormControl<string | null>(null);
	intubation_technique = new FormControl<string | null>(null);
	intubation_blade_straight = new FormControl<boolean | null>(null);
	intubation_laryngoscopic_view = new FormControl<string | null>(null);
	intubation_attempts = new FormControl<string | null>(null);
	intubation_time = new FormControl<string | null>(null);
	intubation_airway_et_tube_cuff = new FormControl<boolean | null>(null);
	intubation_airway_et_tube_cuff_size = new FormControl<string | null>(null);
	intubation_airway_et_tube_cuff_depth = new FormControl<string | null>(null);
	intubation_blind = new FormControl<string | null>(null);
	intubation_direct_laryngoscopy = new FormControl<string | null>(null);
	intubation_fiberopic = new FormControl<string | null>(null);
	intubation_other = new FormControl<string | null>(null);
	intubation_description = new FormControl<string | null>(null);
	intubation_curved = new FormControl<boolean | null>(null);
	intubation_blade_straight_description = new FormControl<string | null>(null);
	intubation_curved_description = new FormControl<string | null>(null);
	intubation_adjunct_stylet = new FormControl<boolean | null>(null);
	intubation_adjunct_magills_forceps = new FormControl<boolean | null>(null);
	intubation_adjunct_magills_other = new FormControl<boolean | null>(null);
	intubation_adjunct_magills_other_description = new FormControl<string | null>(null);
	intubation_difficulty = new FormControl<boolean | null>(null);
	intubation_airway_type = new FormControl<string | null>(null);
	intubation_airway_oral_airway_type = new FormControl<string | null>(null);
	intubation_airway_monitoring_nibp = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_spo2 = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_etco2 = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_temp = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_precode_steth = new FormControl<boolean | null>(null);
	event = new FormControl<string | null>(null);
	extubation_airway = new FormControl<string | null>(null);
	extubation_airway_extubation = new FormControl<boolean | null>(null);
	extubation_airway_extubation_retained_et_tube = new FormControl<boolean | null>(null);
	extubation_airway_extubation_reintubation = new FormControl<boolean | null>(null);
	extubation_airway_transfer_to_pacu = new FormControl<boolean | null>(null);
	extubation_airway_transfer_to_pacu_time = new FormControl<string | null>(null);
	extubation_airway_transfer_to_icu = new FormControl<boolean | null>(null);
	vital_sign: FormControl<Partial<IAnesthetistOperationVitalSignValue>[] | null> = new FormControl([]);
	anesthetist_intraop_complications = new FormControl<any[]>([]);

	intubation_airway_oral_airway = new FormControl<boolean | null>(null);
	intubation_airway_oral_airway_no = new FormControl<string | null>(null);
	intubation_airway_oral_airway_nasal_airway = new FormControl<boolean | null>(null);
	intubation_airway_oral_airway_nasal_airway_no = new FormControl<string | null>(null);
	intubation_airway_oral_airway_trach_tube = new FormControl<boolean | null>(null);
	intubation_airway_oral_airway_trach_tube_detail = new FormControl<string | null>(null);
	intubation_airway_oral_airway_lma = new FormControl<boolean | null>(null);
	intubation_airway_oral_airway_lma_no = new FormControl<string | null>(null);
	intubation_airway_et_tube_uncuff = new FormControl<boolean | null>(null);
	intubation_airway_et_tube_uncuff_size = new FormControl<string | null>(null);
	intubation_airway_et_tube_uncuff_depth = new FormControl<string | null>(null);
	intubation_airway_other_rae = new FormControl<boolean | null>(null);
	intubation_airway_other_rae_size = new FormControl<string | null>(null);
	intubation_airway_other_rae_depth = new FormControl<string | null>(null);
	intubation_airway_other_mlt = new FormControl<boolean | null>(null);
	intubation_airway_other_mlt_size = new FormControl<string | null>(null);
	intubation_airway_other_mlt_depth = new FormControl<string | null>(null);
	intubation_airway_other_reinforced = new FormControl<boolean | null>(null);
	intubation_airway_other_reinforced_size = new FormControl<string | null>(null);
	intubation_airway_other_reinforced_depth = new FormControl<string | null>(null);
	intubation_airway_other_dtl = new FormControl<boolean | null>(null);
	intubation_airway_other_dtl_right = new FormControl<boolean | null>(null);
	intubation_airway_other_dtl_right_size = new FormControl<string | null>(null);
	intubation_airway_other_dtl_right_depth = new FormControl<string | null>(null);
	intubation_airway_other_dtl_left = new FormControl<boolean | null>(null);
	intubation_airway_other_dtl_left_size = new FormControl<string | null>(null);
	intubation_airway_other_dtl_left_depth = new FormControl<string | null>(null);
	intubation_airway_breathing_system_circle = new FormControl<boolean | null>(null);
	intubation_airway_breathing_system_bain = new FormControl<boolean | null>(null);
	intubation_airway_breathing_system_jackson_rees = new FormControl<boolean | null>(null);
	intubation_airway_breathing_system_other = new FormControl<boolean | null>(null);
	intubation_airway_breathing_system_other_description = new FormControl<string | null>(null);
	intubation_airway_ventilation_spontanerous = new FormControl<string | null>(null);
	intubation_airway_ventilation_assisted = new FormControl<string | null>(null);
	intubation_airway_ventilation_controlled = new FormControl<string | null>(null);
	intubation_airway_ventilation_jet = new FormControl<string | null>(null);
	intubation_airway_monitoring_ecg = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_esop_steth = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_urine = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_pip = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_ibp = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_cvp = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_pcwp = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_lap = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_pns = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_tee = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_ssep_mep = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_bis = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_fo = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_other = new FormControl<boolean | null>(null);
	intubation_airway_monitoring_other_description = new FormControl<string | null>(null);
	before_extubation_response_to_verbal_command = new FormControl<boolean | null>(null);
	before_extubation_adequate_spontaneous_ventilation = new FormControl<boolean | null>(null);
	before_extubation_cough_on_suction = new FormControl<boolean | null>(null);
	before_extubation_swallowing_gag = new FormControl<boolean | null>(null);
	before_extubation_hand_grip_head_lift = new FormControl<boolean | null>(null);
	after_extubation_dyspnea = new FormControl<boolean | null>(null);
	after_extubation_uao = new FormControl<boolean | null>(null);
	after_extubation_wheezing = new FormControl<boolean | null>(null);
	after_extubation_cyancosis = new FormControl<boolean | null>(null);
	after_extubation_other = new FormControl<string | null>(null);
	intake_monitoring: FormControl<FormGroup<IMonitoringInputTableForm>["value"] | null> = new FormControl(null);
	output_monitoring: FormControl<FormGroup<IMonitoringInputTableForm>["value"] | null> = new FormControl(null);

	surgeon_postop_complications = new FormControl<any[]>([]);

	static mapFromViewModel(viewData: any): OperationDetailAnesthetistNoteIntraForm {
		const formData = new OperationDetailAnesthetistNoteIntraForm();

		let bp = false;
		let pr = false;
		let gcs = false;
		let labs = false;
		let other = false;

		if (viewData.pre_induction_assignment_changes) {
			if (viewData.pre_induction_assignment_changes.includes("BP")) {
				bp = true;
			}
			if (viewData.pre_induction_assignment_changes.includes("PR")) {
				pr = true;
			}
			if (viewData.pre_induction_assignment_changes.includes("GCS")) {
				gcs = true;
			}
			if (viewData.pre_induction_assignment_changes.includes("Labs")) {
				labs = true;
			}
			if (viewData.pre_induction_assignment_changes.includes("Other")) {
				other = true;
			}
		}

		let icuTime = null;
		if (viewData.extubation_airway_transfer_to_icu_time) {
			icuTime = convertTime24to12(viewData.extubation_airway_transfer_to_icu_time);
		}

		let pacuTime = null;
		if (viewData.extubation_airway_transfer_to_pacu_time) {
			pacuTime = convertTime24to12(viewData.extubation_airway_transfer_to_pacu_time);
		}

		let minutes = null;
		let seconds = null;
		if (viewData.intubation_time) {
			[minutes, seconds] = extractMinutesAndSeconds(viewData.intubation_time);
		}

		formData.extubation_airway_transfer_to_icu_time.setValue(icuTime);
		formData.or_request_id.setValue(viewData.or_request_id);
		formData.sim_pre_induction_bp.setValue(bp);
		formData.sim_pre_induction_pr.setValue(pr);
		formData.sim_pre_induction_gcs.setValue(gcs);
		formData.sim_pre_induction_labs.setValue(labs);
		formData.sim_pre_induction_other.setValue(other);
		formData.sim_minutes.setValue(minutes);
		formData.sim_seconds.setValue(seconds);
		formData.pre_induction_assignment.setValue(viewData.pre_induction_assignment);
		formData.pre_induction_assignment_changes.setValue(viewData.pre_induction_assignment_changes);
		formData.pre_induction_assignment_changes_description.setValue(
			viewData.pre_induction_assignment_changes_description
		);
		formData.last_oral_intake.setValue(viewData.last_oral_intake);
		formData.problems.setValue(viewData.problems);
		formData.pre_medication.setValue(viewData.pre_medication);
		formData.effect.setValue(viewData.effect);
		formData.agents.setValue(viewData.agents);
		formData.medication.setValue(viewData.medication);
		formData.type_of_anesthesia.setValue(viewData.type_of_anesthesia);
		formData.ga_inhalation.setValue(viewData.ga_inhalation);
		formData.ga_inhalation_under_mask.setValue(viewData.ga_inhalation_under_mask);
		formData.ga_inhalation_lma.setValue(viewData.ga_inhalation_lma);
		formData.ga_inhalation_endotracheal.setValue(viewData.ga_inhalation_endotracheal);
		formData.ga_tiva.setValue(viewData.ga_tiva);
		formData.ga_intramuscular.setValue(viewData.ga_intramuscular);
		formData.ra_spinal_block.setValue(viewData.ra_spinal_block);
		formData.ra_epidural_block.setValue(viewData.ra_epidural_block);
		formData.ra_epidural_block_t_thoracic.setValue(viewData.ra_epidural_block_tthoracic);
		formData.ra_epidural_block_l_lumbar.setValue(viewData.ra_epidural_block_llumbar);
		formData.ra_epidural_block_c_cervical.setValue(viewData.ra_epidural_block_ccervical);
		formData.ra_brachial_plexus_block.setValue(viewData.ra_brachial_plexus_block);
		formData.ra_intravenouse_regional_block.setValue(viewData.ra_intravenouse_regional_block);
		formData.ra_approach.setValue(viewData.ra_approach);
		formData.ra_site.setValue(viewData.ra_site);
		formData.ra_agent.setValue(viewData.ra_agent);
		formData.ra_needle_size.setValue(viewData.ra_needle_size);
		formData.ra_needle_bevel.setValue(viewData.ra_needle_bevel);
		formData.ra_needle_depth.setValue(viewData.ra_needle_depth);
		formData.ra_catheter_size.setValue(viewData.ra_catheter_size);
		formData.ra_catheter_type.setValue(viewData.ra_catheter_type);
		formData.ra_catheter_depth.setValue(viewData.ra_catheter_depth);
		formData.ra_attempt.setValue(viewData.ra_attempt);
		formData.ra_cfs.setValue(viewData.ra_cfs);
		formData.ra_analgesic.setValue(viewData.ra_analgesic);
		formData.combined_ga_ra_planned.setValue(viewData.combined_ga_ra_planned);
		formData.combined_ga_ra_filled.setValue(viewData.combined_ga_ra_filled);
		formData.combined_ga_ra_inadequate_ra.setValue(viewData.combined_ga_ra_inadequate_ra);
		formData.type_of_anesthesia_other_description.setValue(viewData.type_of_anesthesia_other_description);
		formData.intubation_technique.setValue(viewData.intubation_technique);
		formData.intubation_blade_straight.setValue(viewData.intubation_blade_straight);
		formData.intubation_laryngoscopic_view.setValue(viewData.intubation_laryngoscopic_view);
		formData.intubation_attempts.setValue(viewData.intubation_attempts);
		formData.intubation_time.setValue(viewData.intubation_time);
		formData.intubation_airway_et_tube_cuff.setValue(viewData.intubation_airway_et_tube_cuff);
		formData.intubation_airway_et_tube_cuff_size.setValue(viewData.intubation_airway_et_tube_cuff_size);
		formData.intubation_airway_et_tube_cuff_depth.setValue(viewData.intubation_airway_et_tube_cuff_depth);
		formData.intubation_blind.setValue(viewData.intubation_blind);
		formData.intubation_direct_laryngoscopy.setValue(viewData.intubation_direct_laryngoscopy);
		formData.intubation_fiberopic.setValue(viewData.intubation_fiberopic);
		formData.intubation_other.setValue(viewData.intubation_other);
		formData.intubation_description.setValue(viewData.intubation_description);
		formData.intubation_curved.setValue(viewData.intubation_curved);
		formData.intubation_blade_straight_description.setValue(viewData.intubation_blade_straight_description);
		formData.intubation_curved_description.setValue(viewData.intubation_curved_description);
		formData.intubation_adjunct_stylet.setValue(viewData.intubation_adjunct_stylet);
		formData.intubation_adjunct_magills_forceps.setValue(viewData.intubation_adjunct_magills_forceps);
		formData.intubation_adjunct_magills_other.setValue(viewData.intubation_adjunct_magills_other);
		formData.intubation_adjunct_magills_other_description.setValue(
			viewData.intubation_adjunct_magills_other_description
		);
		formData.intubation_difficulty.setValue(viewData.intubation_difficulty);
		formData.intubation_airway_type.setValue(viewData.intubation_airway_type);
		formData.intubation_airway_oral_airway_type.setValue(viewData.intubation_airway_oral_airway_type);
		formData.intubation_airway_oral_airway.setValue(viewData.intubation_airway_oral_airway);
		formData.intubation_airway_oral_airway_no.setValue(viewData.intubation_airway_oral_airway_no);
		formData.intubation_airway_oral_airway_nasal_airway.setValue(viewData.intubation_airway_oral_airway_nasal_airway);
		formData.intubation_airway_oral_airway_nasal_airway_no.setValue(
			viewData.intubation_airway_oral_airway_nasal_airway_no
		);
		formData.intubation_airway_oral_airway_trach_tube_detail.setValue(
			viewData.intubation_airway_oral_airway_trach_tube_detail
		);
		formData.intubation_airway_oral_airway_lma_no.setValue(viewData.intubation_airway_oral_airway_lma_no);
		formData.intubation_airway_et_tube_uncuff.setValue(viewData.intubation_airway_et_tube_uncuff);
		formData.intubation_airway_et_tube_uncuff_size.setValue(viewData.intubation_airway_et_tube_uncuff_size);
		formData.intubation_airway_et_tube_uncuff_depth.setValue(viewData.intubation_airway_et_tube_uncuff_depth);
		formData.intubation_airway_other_rae.setValue(viewData.intubation_airway_other_rae);
		formData.intubation_airway_other_rae_size.setValue(viewData.intubation_airway_other_rae_size);
		formData.intubation_airway_other_rae_depth.setValue(viewData.intubation_airway_other_rae_depth);
		formData.intubation_airway_other_mlt.setValue(viewData.intubation_airway_other_mlt);
		formData.intubation_airway_other_mlt_size.setValue(viewData.intubation_airway_other_mlt_size);
		formData.intubation_airway_other_mlt_depth.setValue(viewData.intubation_airway_other_mlt_depth);
		formData.intubation_airway_other_reinforced.setValue(viewData.intubation_airway_other_reinforced);
		formData.intubation_airway_other_reinforced_size.setValue(viewData.intubation_airway_other_reinforced_size);
		formData.intubation_airway_other_reinforced_depth.setValue(viewData.intubation_airway_other_reinforced_depth);
		formData.intubation_airway_other_dtl.setValue(viewData.intubation_airway_other_dtl);
		formData.intubation_airway_other_dtl_right.setValue(viewData.intubation_airway_other_dtl_right);
		formData.intubation_airway_other_dtl_right_size.setValue(viewData.intubation_airway_other_dtl_right_size);
		formData.intubation_airway_other_dtl_right_depth.setValue(viewData.intubation_airway_other_dtl_right_depth);
		formData.intubation_airway_other_dtl_left.setValue(viewData.intubation_airway_other_dtl_left);
		formData.intubation_airway_other_dtl_left_size.setValue(viewData.intubation_airway_other_dtl_left_size);
		formData.intubation_airway_other_dtl_left_depth.setValue(viewData.intubation_airway_other_dtl_left_depth);
		formData.intubation_airway_monitoring_ecg.setValue(viewData.intubation_airway_monitoring_ecg);
		formData.intubation_airway_monitoring_nibp.setValue(viewData.intubation_airway_monitoring_nibp);
		formData.intubation_airway_monitoring_spo2.setValue(viewData.intubation_airway_monitoring_spo2);
		formData.intubation_airway_monitoring_etco2.setValue(viewData.intubation_airway_monitoring_etco2);
		formData.intubation_airway_monitoring_temp.setValue(viewData.intubation_airway_monitoring_temp);
		formData.intubation_airway_monitoring_precode_steth.setValue(viewData.intubation_airway_monitoring_precode_steth);
		formData.intubation_airway_monitoring_esop_steth.setValue(viewData.intubation_airway_monitoring_esop_steth);
		formData.intubation_airway_monitoring_urine.setValue(viewData.intubation_airway_monitoring_urine);
		formData.intubation_airway_monitoring_pip.setValue(viewData.intubation_airway_monitoring_pip);
		formData.intubation_airway_monitoring_ibp.setValue(viewData.intubation_airway_monitoring_ibp);
		formData.intubation_airway_monitoring_cvp.setValue(viewData.intubation_airway_monitoring_cvp);
		formData.intubation_airway_monitoring_pcwp.setValue(viewData.intubation_airway_monitoring_pcwp);
		formData.intubation_airway_monitoring_lap.setValue(viewData.intubation_airway_monitoring_lap);
		formData.intubation_airway_monitoring_pns.setValue(viewData.intubation_airway_monitoring_pns);
		formData.intubation_airway_monitoring_tee.setValue(viewData.intubation_airway_monitoring_tee);
		formData.intubation_airway_monitoring_ssep_mep.setValue(viewData.intubation_airway_monitoring_ssep_mep);
		formData.intubation_airway_monitoring_bis.setValue(viewData.intubation_airway_monitoring_bis);
		formData.intubation_airway_monitoring_fo.setValue(viewData.intubation_airway_monitoring_fo);
		formData.intubation_airway_monitoring_other.setValue(viewData.intubation_airway_monitoring_other);
		formData.intubation_airway_monitoring_other_description.setValue(
			viewData.intubation_airway_monitoring_other_description
		);
		formData.intubation_airway_breathing_system_circle.setValue(viewData.intubation_airway_breathing_system_circle);
		formData.intubation_airway_breathing_system_bain.setValue(viewData.intubation_airway_breathing_system_bain);
		formData.intubation_airway_breathing_system_jackson_rees.setValue(
			viewData.intubation_airway_breathing_system_jackson_rees
		);
		formData.intubation_airway_breathing_system_other.setValue(viewData.intubation_airway_breathing_system_other);
		formData.intubation_airway_breathing_system_other_description.setValue(
			viewData.intubation_airway_breathing_system_other_description
		);
		formData.intubation_airway_ventilation_spontanerous.setValue(viewData.intubation_airway_ventilation_spontanerous);
		formData.intubation_airway_ventilation_assisted.setValue(viewData.intubation_airway_ventilation_assisted);
		formData.intubation_airway_ventilation_controlled.setValue(viewData.intubation_airway_ventilation_controlled);
		formData.intubation_airway_ventilation_jet.setValue(viewData.intubation_airway_ventilation_jet);
		formData.event.setValue(viewData.event);
		formData.extubation_airway.setValue(viewData.extubation_airway);
		formData.extubation_airway_extubation.setValue(viewData.extubation_airway_extubation);
		formData.extubation_airway_extubation_retained_et_tube.setValue(
			viewData.extubation_airway_extubation_retained_et_tube
		);
		formData.extubation_airway_extubation_reintubation.setValue(viewData.extubation_airway_extubation_reintubation);
		formData.extubation_airway_transfer_to_pacu.setValue(viewData.extubation_airway_transfer_to_pacu);
		formData.extubation_airway_transfer_to_pacu_time.setValue(pacuTime);
		formData.extubation_airway_transfer_to_icu.setValue(viewData.extubation_airway_transfer_to_icu);
		formData.vital_sign.setValue(
			viewData.vital_sign
				? viewData.vital_sign.map((element: any) => {
						const newElement: Partial<IAnesthetistOperationVitalSignValue> = {
							vitalSignId: element.id,
							dateTime: element.date_time,
              time: element.vital_sign_time ? element.vital_sign_time?.slice(0, 5) : null,
							systolic: Number(element.bp),
							pulseRate: Number(element.pr),
							temperature: Number(element.temp),
							respiratoryRate: Number(element.rr),
							o2Sat: Number(element.o2_sat),
							spo2: Number(element.spo2),
							note: element.note,
							customFields: element.custom_fields
						};

						return newElement;
				  })
				: []
		);
		formData.intake_monitoring.setValue(convertJsonString(viewData.intake_monitoring));
		formData.output_monitoring.setValue(convertJsonString(viewData.output_monitoring));
		formData.anesthetist_intraop_complications.setValue(viewData.anesthetist_intraop_complications);
		formData.before_extubation_response_to_verbal_command.setValue(
			viewData.before_extubation_response_to_verbal_command
		);
		formData.before_extubation_adequate_spontaneous_ventilation.setValue(
			viewData.before_extubation_adequate_spontaneous_ventilation
		);
		formData.before_extubation_cough_on_suction.setValue(viewData.before_extubation_cough_on_suction);
		formData.before_extubation_swallowing_gag.setValue(viewData.before_extubation_swallowing_gag);
		formData.before_extubation_hand_grip_head_lift.setValue(viewData.before_extubation_hand_grip_head_lift);
		formData.after_extubation_dyspnea.setValue(viewData.after_extubation_dyspnea);
		formData.after_extubation_uao.setValue(viewData.after_extubation_uao);
		formData.after_extubation_wheezing.setValue(viewData.after_extubation_wheezing);
		formData.after_extubation_cyancosis.setValue(viewData.after_extubation_cyancosis);
		formData.after_extubation_other.setValue(viewData.after_extubation_other);

		return formData;
	}
}
