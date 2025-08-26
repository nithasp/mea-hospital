import { FormGroup } from "@angular/forms";
import { IAnesthetistVitalSign } from "../interfaces/http/IAnesthetistVitalSign";
import { IAnesthetistNotePostOperationForm } from "../forms/anesthetist-note-post-operation.form";
import { formatLocalDateTime } from "@shared/functions";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class AnesthetistNotePostOperationPayload {
	or_request_id: number | null | undefined;
	postop_diagnosis: string | null | undefined;
	perform_operation: string | null | undefined;
	asa_physical_status: string | null | undefined;
	breathing_status: string | null | undefined;
	airway_none: boolean | null | undefined;
	airway_oral_airway: boolean | null | undefined;
	airway_nasal_airway: boolean | null | undefined;
	airway_trach_tube: boolean | null | undefined;
	airway_endotracheal_tube: boolean | null | undefined;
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
	anesthetist_agents: string | null | undefined;
	fluid: number | null | undefined;
	blood: number | null | undefined;
	blood_loss: number | null | undefined;
	drain: number | null | undefined;
	urine: number | null | undefined;
	remarks_adverse_events: string | null | undefined;
	intake_monitoring: string | null | undefined;
	output_monitoring: string | null | undefined;
	nursing_care_observer_rrand_vs: boolean | null | undefined;
	nursing_care_fall_prevention: boolean | null | undefined;
	nursing_care_pain_assessment: boolean | null | undefined;
	nursing_care_pespiratory_care: boolean | null | undefined;
	nursing_care_keep_warm: boolean | null | undefined;
	nursing_care_position_management: boolean | null | undefined;
	nursing_care_others: boolean | null | undefined;
	nursing_care_others_description: string | null | undefined;
	monitors_nibp: boolean | null | undefined;
	monitors_urine: boolean | null | undefined;
	monitors_ecg: boolean | null | undefined;
	monitors_spo2: boolean | null | undefined;
	monitors_temp: boolean | null | undefined;
	monitors_others: boolean | null | undefined;
	monitors_others_description: string | null | undefined;
	post_anesthetic_recovery_score_physical: string | null | undefined;
	post_anesthetic_recovery_score_discharge: string | null | undefined;
	problem_remarks: string | null | undefined;
	post_anesthesia_visit_type: string | null | undefined;
	post_anesthesia_visit_date: string | null | undefined;
	post_anesthesia_visit_time: string | null | undefined;
	post_anesthesia_visit_code: string | null | undefined;
	created_at: any;
	created_by: any;
	updated_at: any;
	updated_by: any;
	deleted_at: any;
	deleted_by: any;
	vital_sign: IAnesthetistVitalSign[] | null | undefined;
	anesthetist_postop_complications: { medical_code_parent_id: number }[] | null | undefined;
	medications: string | null | undefined;
	complications: string | null | undefined;

	static mapFromFormModel(
		orRequestId: number,
		formData: Readonly<FormGroup<IAnesthetistNotePostOperationForm>["value"]>
	) {
		const payload: AnesthetistNotePostOperationPayload = new AnesthetistNotePostOperationPayload();

		payload.or_request_id = orRequestId;
		payload.postop_diagnosis = formData.postOperativesDiagnosisParent
			? JSON.stringify({
					parentId: formData.postOperativesDiagnosisParent,
					childIds: formData.postOperativesDiagnosisChild ?? []
			  })
			: null;
		payload.perform_operation = formData.performOperation;
		payload.asa_physical_status = formData.asaPhysicalStatus;
		payload.breathing_status = formData.breathingStatus;
		payload.airway_none = formData.noneAirway;
		payload.airway_oral_airway = formData.oralAirway;
		payload.airway_nasal_airway = formData.nasalAirway;
		payload.airway_trach_tube = formData.trachTubeAirway;
		payload.airway_endotracheal_tube = formData.endotrachealTubeAirway;
		payload.type_of_anesthesia = formData.typeOfAnesthesia;
		payload.ga_inhalation = formData.gaInhalation;
		payload.ga_inhalation_under_mask = formData.gaInhalationUnderMask;
		payload.ga_inhalation_lma = formData.gaInhalationLma;
		payload.ga_inhalation_endotracheal = formData.gaInhalationEndotracheal;
		payload.ga_tiva = formData.gaTiva;
		payload.ga_intramuscular = formData.gaIntramuscular;
		payload.ra_spinal_block = formData.raSpinalBlock;
		payload.ra_epidural_block = formData.raEpiduralBlock;
		payload.ra_epidural_block_tthoracic = formData.raEpiduralBlockThoracic;
		payload.ra_epidural_block_llumbar = formData.raEpiduralBlockLumbar;
		payload.ra_epidural_block_ccervical = formData.raEpiduralBlockCervical;
		payload.ra_brachial_plexus_block = formData.raBrachialPlexusBlock;
		payload.ra_intravenouse_regional_block = formData.raIntravenousRegionalBlock;
		payload.ra_approach = formData.raApproach;
		payload.ra_site = formData.raSite;
		payload.ra_agent = formData.raAgent;
		payload.ra_needle_size = formData.raNeedleSize ? `${formData.raNeedleSize}G` : null;
		payload.ra_needle_bevel = formData.raNeedleBevel;
		payload.ra_needle_depth = formData.raNeedleDepth ? `${formData.raNeedleDepth}CM` : null;
		payload.ra_catheter_size = formData.raCatheterSize ? `${formData.raCatheterSize}G` : null;
		payload.ra_catheter_type = formData.raCatheterType;
		payload.ra_catheter_depth = formData.raCatheterDepth ? `${formData.raCatheterDepth}CM` : null;
		payload.ra_attempt = formData.raAttempt;
		payload.ra_cfs = formData.raClearity;
		payload.ra_analgesic = formData.raAnalgesicLevel;
		payload.combined_ga_ra_planned = formData.combinedGaRaPlanned;
		payload.combined_ga_ra_filled = formData.combinedGaRaFailled;
		payload.combined_ga_ra_inadequate_ra = formData.combinedGaRaInadequateRa;
		payload.type_of_anesthesia_other_description = formData.raTypeOfAnesthesiaOtherDescription;
		payload.anesthetist_agents = formData.anesthetistAgents;
		payload.fluid = formData.intraOperativeIntakeAndOutputFluid;
		payload.blood = formData.intraOperativeIntakeAndOutputBlood;
		payload.blood_loss = formData.intraOperativeIntakeAndOutputBloodLoss;
		payload.drain = formData.intraOperativeIntakeAndOutputDrain;
		payload.urine = formData.intraOperativeIntakeAndOutputUrine;
		payload.remarks_adverse_events = formData.remarksAdverseEvents;
		payload.nursing_care_observer_rrand_vs = formData.nursingCareObserverRrAndVs;
		payload.nursing_care_fall_prevention = formData.nursingCareFallPrevention;
		payload.nursing_care_pain_assessment = formData.nursingCarePainAssessment;
		payload.nursing_care_pespiratory_care = formData.nursingCarePespiratoryCare;
		payload.nursing_care_keep_warm = formData.nursingCareKeepWarm;
		payload.nursing_care_position_management = formData.nursingCarePositionManagement;
		payload.nursing_care_others = formData.nursingCareOthers;
		payload.nursing_care_others_description = formData.nursingCareOthersDescription;
		payload.monitors_nibp = formData.monitorsNibp;
		payload.monitors_urine = formData.monitorsUrine;
		payload.monitors_ecg = formData.monitorsEcg;
		payload.monitors_spo2 = formData.monitorsSpo2;
		payload.monitors_temp = formData.monitorsTemp;
		payload.monitors_others = formData.monitorsOthers;
		payload.monitors_others_description = formData.monitorsOthersDescription;
		payload.medications = formData.medication;
		payload.complications = formData.postOperativesDiagnosisParent
			? JSON.stringify({
					parentId: formData.postOperativesDiagnosisParent,
					childIds: formData.postOperativesDiagnosisChild ?? []
			  })
			: null;
		payload.post_anesthesia_visit_type = formData.postAnesthesiaVisitType;
		payload.complications = formData.postAnesthesiaVisitComplicationsParent
			? JSON.stringify({
					parentId: formData.postAnesthesiaVisitComplicationsParent,
					childIds: formData.postAnesthesiaVisitComplicationsChild ?? []
			  })
			: null;
		payload.post_anesthesia_visit_date = formData.postAnesthesiaVisitDate
			? formatLocalDateTime(formData.postAnesthesiaVisitDate, DATE_PAYLOAD_FORMAT)
			: null;
		payload.post_anesthesia_visit_time = formData.postAnesthesiaVisitTime;
		payload.post_anesthesia_visit_code = formData.postAnesthesiaVisitCode;
		payload.vital_sign = formData.vitalSignData?.map(element => {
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
		payload.intake_monitoring = formData.intakeMonitoringData ? JSON.stringify(formData.intakeMonitoringData) : null;
		payload.output_monitoring = formData.outputMonitoringData ? JSON.stringify(formData.outputMonitoringData) : null;
		payload.post_anesthetic_recovery_score_physical = formData.postAnestheticRecoveryScorePhysical
			? JSON.stringify(formData.postAnestheticRecoveryScorePhysical)
			: null;
		payload.post_anesthetic_recovery_score_discharge = formData.postAnestheticRecoveryScoreDischarge
			? JSON.stringify(formData.postAnestheticRecoveryScoreDischarge)
			: null;
		payload.problem_remarks = formData.problemRemarks ? JSON.stringify(formData.problemRemarks) : null;
		payload.anesthetist_postop_complications = [];

		return payload;
	}
}
