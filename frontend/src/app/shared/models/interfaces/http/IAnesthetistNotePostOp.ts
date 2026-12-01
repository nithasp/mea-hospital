import { IAnesthetistVitalSign } from "./IAnesthetistVitalSign"

export interface IAnesthetistNotePostOpResponse {
  id: any
  or_request_id: any
  asa_physical_status: any
  breathing_status: any
  type_of_anesthesia: any
  ga_inhalation: any
  ga_inhalation_under_mask: any
  ga_inhalation_lma: any
  ga_inhalation_endotracheal: any
  ga_tiva: any
  ga_intramuscular: any
  ra_spinal_block: any
  ra_epidural_block: any
  ra_epidural_block_tthoracic: any
  ra_epidural_block_llumbar: any
  ra_epidural_block_ccervical: any
  ra_brachial_plexus_block: any
  ra_intravenouse_regional_block: any
  ra_approach: any
  ra_site: any
  ra_agent: any
  ra_needle_size: any
  ra_needle_bevel: any
  ra_needle_depth: any
  ra_catheter_size: any
  ra_catheter_type: any
  ra_catheter_depth: any
  ra_attempt: any
  ra_cfs: any
  ra_analgesic: any
  combined_ga_ra_planned: any
  combined_ga_ra_filled: any
  combined_ga_ra_inadequate_ra: any
  type_of_anesthesia_other_description: any
  anesthetist_agents: any
  fluid: any
  blood: any
  blood_loss: any
  drain: any
  urine: any
  remarks_adverse_events: any
  intake_monitoring: any
  output_monitoring: any
  nursing_care_observer_rrand_vs: any
  nursing_care_fall_prevention: any
  nursing_care_pain_assessment: any
  nursing_care_pespiratory_care: any
  nursing_care_keep_warm: any
  nursing_care_position_management: any
  nursing_care_others: any
  nursing_care_others_description: any
  monitors_nibp: any
  monitors_urine: any
  monitors_ecg: any
  monitors_spo2: any
  monitors_temp: any
  monitors_others: any
  monitors_others_description: any
  post_anesthetic_recovery_score_physical: string | null
  post_anesthetic_recovery_score_discharge: any
  problem_remarks: any
  post_anesthesia_visit_type: any
  post_anesthesia_visit_date: any
  post_anesthesia_visit_time: any
  post_anesthesia_visit_code: any
  created_at: any
  created_by: any
  updated_at: any
  updated_by: any
  deleted_at: any
  deleted_by: any
  vital_sign: IAnesthetistVitalSign[] | null;
  anesthetist_postop_complications: IAnesthetistPostOpComplication
  updated_by_name: any
}

interface IAnesthetistPostOpComplication {
  id: number
  medical_code_parent_id: number
  anesthetist_postop_id: number
}