import { FormControl } from "@angular/forms";

interface IOperationItemNurseNoteForm {}

export class OperationItemNurseNoteForm implements IOperationItemNurseNoteForm {
	pre_files = new FormControl<any>([]);
	intra_files = new FormControl<any>([]);
}
export class OperationDetailNurseNotePreForm implements IOperationItemNurseNoteForm {
	or_request_id = new FormControl<number>(0);
	patient_uuid = new FormControl<string>("");
	visit_uuid = new FormControl<string>("");
	consent_signed = new FormControl<boolean>(false);
	npo = new FormControl<boolean>(false);
	npo_date = new FormControl<string>("");
	npo_time = new FormControl<string>("");
	pre_medication = new FormControl<boolean>(false);
	allergy = new FormControl<boolean>(false);
	allergy_description = new FormControl<string>("");
	consciousness = new FormControl<string>("");
	respiratory_status = new FormControl<string>("");
	oxygen = new FormControl<string>("");
	oxygen_via = new FormControl<string>("");
	other_status_description = new FormControl<string>("");
	limitation = new FormControl<string>("");
	visual_description = new FormControl<string>("");
	auditory_description = new FormControl<string>("");
	mobility_description = new FormControl<string>("");
	loss_of_limbs_description = new FormControl<string>("");
	prosthesis_description = new FormControl<string>("");
	speech_description = new FormControl<string>("");
	other_description = new FormControl<string>("");
	on_arrival_to_or = new FormControl<string>("");
	ng_tube_description = new FormControl<string>("");
	foleys_catheter_urine_volume = new FormControl<string>("");
	foleys_catheter_urine_color = new FormControl<string>("");
	chest_tube_volume = new FormControl<string>("");
	chest_tube_color = new FormControl<string>("");
	drain_volume = new FormControl<string>("");
	drain_color = new FormControl<string>("");
	iv_infusion_type1 = new FormControl<string>("");
	iv_infusion_rate1 = new FormControl<string>("");
	iv_infusion_type2 = new FormControl<string>("");
	iv_infusion_rate2 = new FormControl<string>("");
	iv_infusion_type3 = new FormControl<string>("");
	iv_infusion_rate3 = new FormControl<string>("");
	done_by = new FormControl<string>("");
	done_time = new FormControl<string>("");
	note = new FormControl<string>("");
	vital_sign = new FormControl<any>([]);
	vital_bp = new FormControl<string>("");
	vital_temp = new FormControl<string>("");
	vital_pr = new FormControl<string>("");
	vital_rr = new FormControl<string>("");
	vital_o2_sat = new FormControl<string>("");
	vital_height = new FormControl<string>("");
	vital_spo2 = new FormControl<string>("");
	vital_note = new FormControl<string>("");
	vital_date_time = new FormControl<string>("");
	vital_custom_fields = new FormControl<string>("");
  
  limitation_visual = new FormControl<boolean>(false);
  limitation_auditory = new FormControl<boolean>(false);
  limitation_mobility = new FormControl<boolean>(false);
  limitation_loss_of_limb = new FormControl<boolean>(false);
  limitation_prosthesis = new FormControl<boolean>(false);
  limitation_speech = new FormControl<boolean>(false);
  limitation_other = new FormControl<boolean>(false);
  on_arrival_to_or_ng_tube = new FormControl<boolean>(false);
  on_arrival_to_or_foleys_catheter = new FormControl<boolean>(false);
  on_arrival_to_or_chest_tube = new FormControl<boolean>(false);
  on_arrival_to_or_drain = new FormControl<boolean>(false);
  on_arrival_to_or_other = new FormControl<boolean>(false);
  on_arrival_to_or_cvp_line = new FormControl<boolean>(false);
  on_arrival_to_or_art_line = new FormControl<boolean>(false);
  on_arrival_to_or_iv_infusion = new FormControl<boolean>(false);
  on_arrival_to_or_other_description = new FormControl<string>("");

}

export class OperationNurseIntraopForm implements IOperationItemNurseNoteForm {
  or_request_id = new FormControl<number>(0);
  patient_received_from = new FormControl<string>("");
  patient_received_from_other_description = new FormControl<string>("");
  pre_operative_diagnosis = new FormControl<string>("");
  post_diagnosis = new FormControl<string>("");
  operation_name = new FormControl<string>("");
  anesthetic_technique_ga_et = new FormControl<boolean>(false);
  anesthetic_technique_ga_mask = new FormControl<boolean>(false);
  anesthetic_technique_caudal_block = new FormControl<boolean>(false);
  anesthetic_technique_epidural = new FormControl<boolean>(false);
  anesthetic_technique_spinal = new FormControl<boolean>(false);
  anesthetic_technique_brachial_block = new FormControl<boolean>(false);
  anesthetic_technique_retrobulbar_block = new FormControl<boolean>(false);
  anesthetic_technique_topical = new FormControl<boolean>(false);
  anesthetic_technique_local = new FormControl<boolean>(false);
  anesthetic_technique_other = new FormControl<boolean>(false);
  anesthetic_technique_other_description = new FormControl<string>("");
  shave_in_or = new FormControl<boolean>(false);
  pre_site_skin_condition = new FormControl<string>("");
  pre_site_skin_condition_other_description = new FormControl<string>("");
  pre_solution_scrub = new FormControl<string>("");
  pre_solution_scrub_other_description = new FormControl<string>("");
  pre_solution_paint = new FormControl<string>("");
  pre_solution_paint_other_description = new FormControl<string>("");
  urinary_catheter = new FormControl<boolean>(false);
  ng_tube = new FormControl<boolean>(false);
  surgical_position_supine = new FormControl<boolean>(false);
  surgical_position_prone = new FormControl<boolean>(false);
  surgical_position_jackknife = new FormControl<boolean>(false);
  surgical_position_semi_fowlers = new FormControl<boolean>(false);
  surgical_position_lithotomy = new FormControl<boolean>(false);
  surgical_position_kidney = new FormControl<boolean>(false);
  surgical_position_lateral = new FormControl<boolean>(false);
  surgical_position_lateral_r = new FormControl<boolean>(false);
  surgical_position_lateral_l = new FormControl<boolean>(false);
  surgical_position_sitting = new FormControl<boolean>(false);
  surgical_position_other = new FormControl<boolean>(false);
  surgical_position_other_description = new FormControl<string>("");
  or_table = new FormControl<string>("");
  or_table_other_description = new FormControl<string>("");
  head_supports_pillows = new FormControl<boolean>(false);
  head_supports_dougnut = new FormControl<boolean>(false);
  head_supports_mayfield = new FormControl<boolean>(false);
  head_supports_head_rest = new FormControl<boolean>(false);
  head_supports_other = new FormControl<boolean>(false);
  head_supports_other_description = new FormControl<string>("");
  body_supports_vac_pak = new FormControl<boolean>(false);
  body_supports_pillows = new FormControl<boolean>(false);
  body_supports_kidney_rests = new FormControl<boolean>(false);
  body_supports_adhesive_strap = new FormControl<boolean>(false);
  body_supports_auxillary_roll = new FormControl<boolean>(false);
  body_supports_shoulder_roll = new FormControl<boolean>(false);
  body_supports_chest_roll = new FormControl<boolean>(false);
  body_supports_other = new FormControl<boolean>(false);
  body_supports_other_description = new FormControl<string>("");
  equipment_monopolar = new FormControl<boolean>(false);
  equipment_bipolar = new FormControl<boolean>(false);
  equipment_laser = new FormControl<boolean>(false);
  equipment_argon = new FormControl<boolean>(false);
  equipment_thermal_unit = new FormControl<boolean>(false);
  equipment_other = new FormControl<boolean>(false);
  equipment_other_description = new FormControl<string>("");
  leg_foot_support_legholders = new FormControl<boolean>(false);
  leg_foot_support_restrain_strap = new FormControl<boolean>(false);
  leg_foot_support_thigh_padded = new FormControl<boolean>(false);
  leg_foot_support_knee_padded = new FormControl<boolean>(false);
  leg_foot_support_heel_padded = new FormControl<boolean>(false);
  leg_foot_support_foot_extension = new FormControl<boolean>(false);
  leg_foot_support_other = new FormControl<boolean>(false);
  leg_foot_support_other_description = new FormControl<string>("");
  arm_support_armboard = new FormControl<boolean>(false);
  arm_support_armboard_r = new FormControl<boolean>(false);
  arm_support_armboard_l = new FormControl<boolean>(false);
  arm_support_hand_table = new FormControl<boolean>(false);
  arm_support_hand_table_r = new FormControl<boolean>(false);
  arm_support_hand_table_l = new FormControl<boolean>(false);
  arm_support_kraus_armrest = new FormControl<boolean>(false);
  arm_support_kraus_armrest_r = new FormControl<boolean>(false);
  arm_support_kraus_armrest_l = new FormControl<boolean>(false);
  arm_support_tucked_at_side = new FormControl<boolean>(false);
  arm_support_tucked_at_side_r = new FormControl<boolean>(false);
  arm_support_tucked_at_side_l = new FormControl<boolean>(false);
  arm_support_other = new FormControl<boolean>(false);
  arm_support_other_description = new FormControl<string>("");
  ground_pad_site_calf = new FormControl<boolean>(false);
  ground_pad_site_calf_r = new FormControl<boolean>(false);
  ground_pad_site_calf_l = new FormControl<boolean>(false);
  ground_pad_site_thigh = new FormControl<boolean>(false);
  ground_pad_site_thigh_r = new FormControl<boolean>(false);
  ground_pad_site_thigh_l = new FormControl<boolean>(false);
  ground_pad_site_buttock = new FormControl<boolean>(false);
  ground_pad_site_buttock_r = new FormControl<boolean>(false);
  ground_pad_site_bottuck_l = new FormControl<boolean>(false);
  ground_pad_site_arm = new FormControl<boolean>(false);
  ground_pad_site_arm_r = new FormControl<boolean>(false);
  ground_pad_site_arm_l = new FormControl<boolean>(false);
  ground_pad_site_other = new FormControl<boolean>(false);
  ground_pad_site_other_description = new FormControl<string>("");
  tourniquet = new FormControl<boolean>(false);
  site_arm = new FormControl<boolean>(false);
  site_arm_r = new FormControl<boolean>(false);
  site_arm_l = new FormControl<boolean>(false);
  site_arm_pressure = new FormControl<string>("");
  site_leg = new FormControl<boolean>(false);
  site_leg_r = new FormControl<boolean>(false);
  site_leg_l = new FormControl<boolean>(false);
  site_leg_pressure = new FormControl<string>("");
  first_perform_time_on = new FormControl<string>("00:00");
  first_perform_time_off = new FormControl<string>("00:00");
  second_perform_time_on = new FormControl<string>("00:00");
  second_perform_time_off = new FormControl<string>("00:00");
  third_perform_time_on = new FormControl<string>("00:00");
  third_perform_time_off = new FormControl<string>("00:00");
  fourth_perform_time_on = new FormControl<string>("00:00");
  fourth_perform_time_off = new FormControl<string>("00:00");
  irrigation = new FormControl<boolean>(false);
  irrigation_nss = new FormControl<boolean>(false);
  irrigation_nss_value = new FormControl<string>("");
  irrigation_ringer = new FormControl<boolean>(false);
  irrigation_ringer_value = new FormControl<string>("");
  irrigation_water = new FormControl<boolean>(false);
  irrigation_water_value = new FormControl<string>("");
  irrigation_glycine = new FormControl<boolean>(false);
  irrigation_glycine_value = new FormControl<string>("");
  irrigation_other = new FormControl<boolean>(false);
  irrigation_other_type = new FormControl<string>("");
  irrigation_other_value = new FormControl<string>("");
  medication_added = new FormControl<boolean>(false);
  medication_added_description = new FormControl<string>("");
  intra_operative_xray = new FormControl<boolean>(false);
  intra_operative_xray_with_film = new FormControl<boolean | null>(null);
  general_radiography = new FormControl<boolean>(false);
  general_radiography_film1 = new FormControl<string>("");
  general_radiography_film2 = new FormControl<string>("");
  image_intensifier_fluoroscopy = new FormControl<boolean>(false);
  image_intensifier_fluoroscopy_film1 = new FormControl<string>("");
  image_intensifier_fluoroscopy_film2 = new FormControl<string>("");
  packing = new FormControl<boolean>(false);
  packing_description = new FormControl<string>("");
  specimens = new FormControl<string>("");
  specimens_routine = new FormControl<boolean>(false);
  specimens_fs = new FormControl<boolean>(false);
  specimens_fresh = new FormControl<boolean>(false);
  specimens_sent_with_surgeon = new FormControl<boolean>(false);
  specimens_sent_with_patient = new FormControl<boolean>(false);
  histology_input1 = new FormControl<string>("");
  histology_input2 = new FormControl<string>("");
  histology_input3 = new FormControl<string>("");
  histology_input4 = new FormControl<string>("");
  cultures_input1 = new FormControl<string>("");
  cultures_input2 = new FormControl<string>("");
  cultures_input3 = new FormControl<string>("");
  cultures_input4 = new FormControl<string>("");
  other_input1 = new FormControl<string>("");
  other_input2 = new FormControl<string>("");
  other_input3 = new FormControl<string>("");
  other_input4 = new FormControl<string>("");
  sponges_sharp_small_items_count = new FormControl<boolean>(false);
  swabs_count = new FormControl<boolean>(false);
  instruments_count = new FormControl<boolean>(false);
  blood_transfusion = new FormControl<boolean>(false);
  whole_blood = new FormControl<boolean>(false);
  whole_blood_gr = new FormControl<string>("");
  whole_blood_volume = new FormControl<string>("");
  packed_red_cell = new FormControl<boolean>(false);
  packed_red_cell_gr = new FormControl<string>("");
  packed_red_cell_volume = new FormControl<string>("");
  ffp = new FormControl<boolean>(false);
  ffp_gr = new FormControl<string>("");
  ffp_volume = new FormControl<string>("");
  platelet = new FormControl<boolean>(false);
  platelet_gr = new FormControl<string>("");
  platelet_volume = new FormControl<string>("");
  other_blood = new FormControl<boolean>(false);
  other_blood_gr = new FormControl<string>("");
  other_blood_volume = new FormControl<string>("");
  total_iv_fluid = new FormControl<string>("");
  drains = new FormControl<boolean>(false);
  drains_sump = new FormControl<boolean>(false);
  drains_penrose = new FormControl<boolean>(false);
  drains_tube = new FormControl<boolean>(false);
  drains_hemovac = new FormControl<boolean>(false);
  drains_ttube = new FormControl<boolean>(false);
  drains_jackson_pratt = new FormControl<boolean>(false);
  drains_chest_tube = new FormControl<boolean>(false);
  drains_other = new FormControl<boolean>(false);
  drains_other_description = new FormControl<string>("");
  drains_note = new FormControl<string>("");
  esu_pad_site_skin_burn = new FormControl<boolean>(false);
  total_intake_in_or = new FormControl<boolean>(false);
  total_intake_in_or_description = new FormControl<string>("");
  total_urine_output_in_or = new FormControl<boolean>(false);
  total_urine_output_in_or_description = new FormControl<string>("");
  total_blood_loss = new FormControl<boolean>(false);
  total_blood_loss_description = new FormControl<string>("");
  respiratory_status = new FormControl<string>("");
  ambu_bag_used_o2 = new FormControl<boolean>(false);
  ambu_bag_used_o2_value = new FormControl<string>("");
  airway = new FormControl<boolean>(false);
  airway_o2_cannular = new FormControl<boolean>(false);
  airway_o2_cannular_value = new FormControl<string>("");
  airway_o2_mask = new FormControl<boolean>(false);
  airway_o2_mask_value = new FormControl<string>("");
  patient_transfer_to = new FormControl<string>("");
  patient_transfer_to_description = new FormControl<string>("");
}

export function getDefaultOperationNurseIntraopForm(requestId: number): OperationNurseIntraopForm {
  return {
    or_request_id: new FormControl<number>(requestId),
    patient_received_from: new FormControl<string>(""),
    patient_received_from_other_description: new FormControl<string>(""),
    pre_operative_diagnosis: new FormControl<string>(""),
    post_diagnosis: new FormControl<string>(""),
    operation_name: new FormControl<string>(""),
    anesthetic_technique_ga_et: new FormControl<boolean>(false),
    anesthetic_technique_ga_mask: new FormControl<boolean>(false),
    anesthetic_technique_caudal_block: new FormControl<boolean>(false),
    anesthetic_technique_epidural: new FormControl<boolean>(false),
    anesthetic_technique_spinal: new FormControl<boolean>(false),
    anesthetic_technique_brachial_block: new FormControl<boolean>(false),
    anesthetic_technique_retrobulbar_block: new FormControl<boolean>(false),
    anesthetic_technique_topical: new FormControl<boolean>(false),
    anesthetic_technique_local: new FormControl<boolean>(false),
    anesthetic_technique_other: new FormControl<boolean>(false),
    anesthetic_technique_other_description: new FormControl<string>(""),
    shave_in_or: new FormControl<boolean>(false),
    pre_site_skin_condition: new FormControl<string>(""),
    pre_site_skin_condition_other_description: new FormControl<string>(""),
    pre_solution_scrub: new FormControl<string>(""),
    pre_solution_scrub_other_description: new FormControl<string>(""),
    pre_solution_paint: new FormControl<string>(""),
    pre_solution_paint_other_description: new FormControl<string>(""),
    urinary_catheter: new FormControl<boolean>(false),
    ng_tube: new FormControl<boolean>(false),
    surgical_position_supine: new FormControl<boolean>(false),
    surgical_position_prone: new FormControl<boolean>(false),
    surgical_position_jackknife: new FormControl<boolean>(false),
    surgical_position_semi_fowlers: new FormControl<boolean>(false),
    surgical_position_lithotomy: new FormControl<boolean>(false),
    surgical_position_kidney: new FormControl<boolean>(false),
    surgical_position_lateral: new FormControl<boolean>(false),
    surgical_position_lateral_r: new FormControl<boolean>(false),
    surgical_position_lateral_l: new FormControl<boolean>(false),
    surgical_position_sitting: new FormControl<boolean>(false),
    surgical_position_other: new FormControl<boolean>(false),
    surgical_position_other_description: new FormControl<string>(""),
    or_table: new FormControl<string>(""),
    or_table_other_description: new FormControl<string>(""),
    head_supports_pillows: new FormControl<boolean>(false),
    head_supports_dougnut: new FormControl<boolean>(false),
    head_supports_mayfield: new FormControl<boolean>(false),
    head_supports_head_rest: new FormControl<boolean>(false),
    head_supports_other: new FormControl<boolean>(false),
    head_supports_other_description: new FormControl<string>(""),
    body_supports_vac_pak: new FormControl<boolean>(false),
    body_supports_pillows: new FormControl<boolean>(false),
    body_supports_kidney_rests: new FormControl<boolean>(false),
    body_supports_adhesive_strap: new FormControl<boolean>(false),
    body_supports_auxillary_roll: new FormControl<boolean>(false),
    body_supports_shoulder_roll: new FormControl<boolean>(false),
    body_supports_chest_roll: new FormControl<boolean>(false),
    body_supports_other: new FormControl<boolean>(false),
    body_supports_other_description: new FormControl<string>(""),
    equipment_monopolar: new FormControl<boolean>(false),
    equipment_bipolar: new FormControl<boolean>(false),
    equipment_laser: new FormControl<boolean>(false),
    equipment_argon: new FormControl<boolean>(false),
    equipment_thermal_unit: new FormControl<boolean>(false),
    equipment_other: new FormControl<boolean>(false),
    equipment_other_description: new FormControl<string>(""),
    leg_foot_support_legholders: new FormControl<boolean>(false),
    leg_foot_support_restrain_strap: new FormControl<boolean>(false),
    leg_foot_support_thigh_padded: new FormControl<boolean>(false),
    leg_foot_support_knee_padded: new FormControl<boolean>(false),
    leg_foot_support_heel_padded: new FormControl<boolean>(false),
    leg_foot_support_foot_extension: new FormControl<boolean>(false),
    leg_foot_support_other: new FormControl<boolean>(false),
    leg_foot_support_other_description: new FormControl<string>(""),
    arm_support_armboard: new FormControl<boolean>(false),
    arm_support_armboard_r: new FormControl<boolean>(false),
    arm_support_armboard_l: new FormControl<boolean>(false),
    arm_support_hand_table: new FormControl<boolean>(false),
    arm_support_hand_table_r: new FormControl<boolean>(false),
    arm_support_hand_table_l: new FormControl<boolean>(false),
    arm_support_kraus_armrest: new FormControl<boolean>(false),
    arm_support_kraus_armrest_r: new FormControl<boolean>(false),
    arm_support_kraus_armrest_l: new FormControl<boolean>(false),
    arm_support_tucked_at_side: new FormControl<boolean>(false),
    arm_support_tucked_at_side_r: new FormControl<boolean>(false),
    arm_support_tucked_at_side_l: new FormControl<boolean>(false),
    arm_support_other: new FormControl<boolean>(false),
    arm_support_other_description: new FormControl<string>(""),
    ground_pad_site_calf: new FormControl<boolean>(false),
    ground_pad_site_calf_r: new FormControl<boolean>(false),
    ground_pad_site_calf_l: new FormControl<boolean>(false),
    ground_pad_site_thigh: new FormControl<boolean>(false),
    ground_pad_site_thigh_r: new FormControl<boolean>(false),
    ground_pad_site_thigh_l: new FormControl<boolean>(false),
    ground_pad_site_buttock: new FormControl<boolean>(false),
    ground_pad_site_buttock_r: new FormControl<boolean>(false),
    ground_pad_site_bottuck_l: new FormControl<boolean>(false),
    ground_pad_site_arm: new FormControl<boolean>(false),
    ground_pad_site_arm_r: new FormControl<boolean>(false),
    ground_pad_site_arm_l: new FormControl<boolean>(false),
    ground_pad_site_other: new FormControl<boolean>(false),
    ground_pad_site_other_description: new FormControl<string>(""),
    tourniquet: new FormControl<boolean>(false),
    site_arm: new FormControl<boolean>(false),
    site_arm_r: new FormControl<boolean>(false),
    site_arm_l: new FormControl<boolean>(false),
    site_arm_pressure: new FormControl<string>(""),
    site_leg: new FormControl<boolean>(false),
    site_leg_r: new FormControl<boolean>(false),
    site_leg_l: new FormControl<boolean>(false),
    site_leg_pressure: new FormControl<string>(""),
    first_perform_time_on: new FormControl<string>("00:00"),
    first_perform_time_off: new FormControl<string>("00:00"),
    second_perform_time_on: new FormControl<string>("00:00"),
    second_perform_time_off: new FormControl<string>("00:00"),
    third_perform_time_on: new FormControl<string>("00:00"),
    third_perform_time_off: new FormControl<string>("00:00"),
    fourth_perform_time_on: new FormControl<string>("00:00"),
    fourth_perform_time_off: new FormControl<string>("00:00"),
    irrigation: new FormControl<boolean>(false),
    irrigation_nss: new FormControl<boolean>(false),
    irrigation_nss_value: new FormControl<string>(""),
    irrigation_ringer: new FormControl<boolean>(false),
    irrigation_ringer_value: new FormControl<string>(""),
    irrigation_water: new FormControl<boolean>(false),
    irrigation_water_value: new FormControl<string>(""),
    irrigation_glycine: new FormControl<boolean>(false),
    irrigation_glycine_value: new FormControl<string>(""),
    irrigation_other: new FormControl<boolean>(false),
    irrigation_other_type: new FormControl<string>(""),
    irrigation_other_value: new FormControl<string>(""),
    medication_added: new FormControl<boolean>(false),
    medication_added_description: new FormControl<string>(""),
    intra_operative_xray: new FormControl<boolean>(false),
    intra_operative_xray_with_film: new FormControl<boolean | null>(null),
    general_radiography: new FormControl<boolean>(false),
    general_radiography_film1: new FormControl<string>(""),
    general_radiography_film2: new FormControl<string>(""),
    image_intensifier_fluoroscopy: new FormControl<boolean>(false),
    image_intensifier_fluoroscopy_film1: new FormControl<string>(""),
    image_intensifier_fluoroscopy_film2: new FormControl<string>(""),
    packing: new FormControl<boolean>(false),
    packing_description: new FormControl<string>(""),
    specimens: new FormControl<string>(""),
    specimens_routine: new FormControl<boolean>(false),
    specimens_fs: new FormControl<boolean>(false),
    specimens_fresh: new FormControl<boolean>(false),
    specimens_sent_with_surgeon: new FormControl<boolean>(false),
    specimens_sent_with_patient: new FormControl<boolean>(false),
    histology_input1: new FormControl<string>(""),
    histology_input2: new FormControl<string>(""),
    histology_input3: new FormControl<string>(""),
    histology_input4: new FormControl<string>(""),
    cultures_input1: new FormControl<string>(""),
    cultures_input2: new FormControl<string>(""),
    cultures_input3: new FormControl<string>(""),
    cultures_input4: new FormControl<string>(""),
    other_input1: new FormControl<string>(""),
    other_input2: new FormControl<string>(""),
    other_input3: new FormControl<string>(""),
    other_input4: new FormControl<string>(""),
    sponges_sharp_small_items_count: new FormControl<boolean>(false),
    swabs_count: new FormControl<boolean>(false),
    instruments_count: new FormControl<boolean>(false),
    blood_transfusion: new FormControl<boolean>(false),
    whole_blood: new FormControl<boolean>(false),
    whole_blood_gr: new FormControl<string>(""),
    whole_blood_volume: new FormControl<string>(""),
    packed_red_cell: new FormControl<boolean>(false),
    packed_red_cell_gr: new FormControl<string>(""),
    packed_red_cell_volume: new FormControl<string>(""),
    ffp: new FormControl<boolean>(false),
    ffp_gr: new FormControl<string>(""),
    ffp_volume: new FormControl<string>(""),
    platelet: new FormControl<boolean>(false),
    platelet_gr: new FormControl<string>(""),
    platelet_volume: new FormControl<string>(""),
    other_blood: new FormControl<boolean>(false),
    other_blood_gr: new FormControl<string>(""),
    other_blood_volume: new FormControl<string>(""),
    total_iv_fluid: new FormControl<string>(""),
    drains: new FormControl<boolean>(false),
    drains_sump: new FormControl<boolean>(false),
    drains_penrose: new FormControl<boolean>(false),
    drains_tube: new FormControl<boolean>(false),
    drains_hemovac: new FormControl<boolean>(false),
    drains_ttube: new FormControl<boolean>(false),
    drains_jackson_pratt: new FormControl<boolean>(false),
    drains_chest_tube: new FormControl<boolean>(false),
    drains_other: new FormControl<boolean>(false),
    drains_other_description: new FormControl<string>(""),
    drains_note: new FormControl<string>(""),
    esu_pad_site_skin_burn: new FormControl<boolean>(false),
    total_intake_in_or: new FormControl<boolean>(false),
    total_intake_in_or_description: new FormControl<string>(""),
    total_urine_output_in_or: new FormControl<boolean>(false),
    total_urine_output_in_or_description: new FormControl<string>(""),
    total_blood_loss: new FormControl<boolean>(false),
    total_blood_loss_description: new FormControl<string>(""),
    respiratory_status: new FormControl<string>(""),
    ambu_bag_used_o2: new FormControl<boolean>(false),
    ambu_bag_used_o2_value: new FormControl<string>(""),
    airway: new FormControl<boolean>(false),
    airway_o2_cannular: new FormControl<boolean>(false),
    airway_o2_cannular_value: new FormControl<string>(""),
    airway_o2_mask: new FormControl<boolean>(false),
    airway_o2_mask_value: new FormControl<string>(""),
    patient_transfer_to: new FormControl<string>(""),
    patient_transfer_to_description: new FormControl<string>("")
  }
}

export function setOperationNurseIntraopForm(response: any, requestId: number): OperationNurseIntraopForm {
  return {
    or_request_id: new FormControl<number>(requestId),
    patient_received_from: new FormControl<string>(response.patient_received_from),
    patient_received_from_other_description: new FormControl<string>(response.patient_received_from_other_description),
    pre_operative_diagnosis: new FormControl<string>(response.pre_operative_diagnosis),
    post_diagnosis: new FormControl<string>(response.post_diagnosis),
    operation_name: new FormControl<string>(response.operation_name),
    anesthetic_technique_ga_et: new FormControl<boolean>(response.anesthetic_technique_ga_et),
    anesthetic_technique_ga_mask: new FormControl<boolean>(response.anesthetic_technique_ga_mask),
    anesthetic_technique_caudal_block: new FormControl<boolean>(response.anesthetic_technique_caudal_block),
    anesthetic_technique_epidural: new FormControl<boolean>(response.anesthetic_technique_epidural),
    anesthetic_technique_spinal: new FormControl<boolean>(response.anesthetic_technique_spinal),
    anesthetic_technique_brachial_block: new FormControl<boolean>(response.anesthetic_technique_brachial_block),
    anesthetic_technique_retrobulbar_block: new FormControl<boolean>(response.anesthetic_technique_retrobulbar_block),
    anesthetic_technique_topical: new FormControl<boolean>(response.anesthetic_technique_topical),
    anesthetic_technique_local: new FormControl<boolean>(response.anesthetic_technique_local),
    anesthetic_technique_other: new FormControl<boolean>(response.anesthetic_technique_other),
    anesthetic_technique_other_description: new FormControl<string>(response.anesthetic_technique_other_description),
    shave_in_or: new FormControl<boolean>(response.shave_in_or),
    pre_site_skin_condition: new FormControl<string>(response.pre_site_skin_condition),
    pre_site_skin_condition_other_description: new FormControl<string>(response.pre_site_skin_condition_other_description),
    pre_solution_scrub: new FormControl<string>(response.pre_solution_scrub),
    pre_solution_scrub_other_description: new FormControl<string>(response.pre_solution_scrub_other_description),
    pre_solution_paint: new FormControl<string>(response.pre_solution_paint),
    pre_solution_paint_other_description: new FormControl<string>(response.pre_solution_paint_other_description),
    urinary_catheter: new FormControl<boolean>(response.urinary_catheter),
    ng_tube: new FormControl<boolean>(response.ng_tube),
    surgical_position_supine: new FormControl<boolean>(response.surgical_position_supine),
    surgical_position_prone: new FormControl<boolean>(response.surgical_position_prone),
    surgical_position_jackknife: new FormControl<boolean>(response.surgical_position_jackknife),
    surgical_position_semi_fowlers: new FormControl<boolean>(response.surgical_position_semi_fowlers),
    surgical_position_lithotomy: new FormControl<boolean>(response.surgical_position_lithotomy),
    surgical_position_kidney: new FormControl<boolean>(response.surgical_position_kidney),
    surgical_position_lateral: new FormControl<boolean>(response.surgical_position_lateral),
    surgical_position_lateral_r: new FormControl<boolean>(response.surgical_position_lateral_r),
    surgical_position_lateral_l: new FormControl<boolean>(response.surgical_position_lateral_l),
    surgical_position_sitting: new FormControl<boolean>(response.surgical_position_sitting),
    surgical_position_other: new FormControl<boolean>(response.surgical_position_other),
    surgical_position_other_description: new FormControl<string>(response.surgical_position_other_description),
    or_table: new FormControl<string>(response.or_table),
    or_table_other_description: new FormControl<string>(response.or_table_other_description),
    head_supports_pillows: new FormControl<boolean>(response.head_supports_pillows),
    head_supports_dougnut: new FormControl<boolean>(response.head_supports_dougnut),
    head_supports_mayfield: new FormControl<boolean>(response.head_supports_mayfield),
    head_supports_head_rest: new FormControl<boolean>(response.head_supports_head_rest),
    head_supports_other: new FormControl<boolean>(response.head_supports_other),
    head_supports_other_description: new FormControl<string>(response.head_supports_other_description),
    body_supports_vac_pak: new FormControl<boolean>(response.body_supports_vac_pak),
    body_supports_pillows: new FormControl<boolean>(response.body_supports_pillows),
    body_supports_kidney_rests: new FormControl<boolean>(response.body_supports_kidney_rests),
    body_supports_adhesive_strap: new FormControl<boolean>(response.body_supports_adhesive_strap),
    body_supports_auxillary_roll: new FormControl<boolean>(response.body_supports_auxillary_roll),
    body_supports_shoulder_roll: new FormControl<boolean>(response.body_supports_shoulder_roll),
    body_supports_chest_roll: new FormControl<boolean>(response.body_supports_chest_roll),
    body_supports_other: new FormControl<boolean>(response.body_supports_other),
    body_supports_other_description: new FormControl<string>(response.body_supports_other_description),
    equipment_monopolar: new FormControl<boolean>(response.equipment_monopolar),
    equipment_bipolar: new FormControl<boolean>(response.equipment_bipolar),
    equipment_laser: new FormControl<boolean>(response.equipment_laser),
    equipment_argon: new FormControl<boolean>(response.equipment_argon),
    equipment_thermal_unit: new FormControl<boolean>(response.equipment_thermal_unit),
    equipment_other: new FormControl<boolean>(response.equipment_other),
    equipment_other_description: new FormControl<string>(response.equipment_other_description),
    leg_foot_support_legholders: new FormControl<boolean>(response.leg_foot_support_legholders),
    leg_foot_support_restrain_strap: new FormControl<boolean>(response.leg_foot_support_restrain_strap),
    leg_foot_support_thigh_padded: new FormControl<boolean>(response.leg_foot_support_thigh_padded),
    leg_foot_support_knee_padded: new FormControl<boolean>(response.leg_foot_support_knee_padded),
    leg_foot_support_heel_padded: new FormControl<boolean>(response.leg_foot_support_heel_padded),
    leg_foot_support_foot_extension: new FormControl<boolean>(response.leg_foot_support_foot_extension),
    leg_foot_support_other: new FormControl<boolean>(response.leg_foot_support_other),
    leg_foot_support_other_description: new FormControl<string>(response.leg_foot_support_other_description),
    arm_support_armboard: new FormControl<boolean>(response.arm_support_armboard),
    arm_support_armboard_r: new FormControl<boolean>(response.arm_support_armboard_r),
    arm_support_armboard_l: new FormControl<boolean>(response.arm_support_armboard_l),
    arm_support_hand_table: new FormControl<boolean>(response.arm_support_hand_table),
    arm_support_hand_table_r: new FormControl<boolean>(response.arm_support_hand_table_r),
    arm_support_hand_table_l: new FormControl<boolean>(response.arm_support_hand_table_l),
    arm_support_kraus_armrest: new FormControl<boolean>(response.arm_support_kraus_armrest),
    arm_support_kraus_armrest_r: new FormControl<boolean>(response.arm_support_kraus_armrest_r),
    arm_support_kraus_armrest_l: new FormControl<boolean>(response.arm_support_kraus_armrest_l),
    arm_support_tucked_at_side: new FormControl<boolean>(response.arm_support_tucked_at_side),
    arm_support_tucked_at_side_r: new FormControl<boolean>(response.arm_support_tucked_at_side_r),
    arm_support_tucked_at_side_l: new FormControl<boolean>(response.arm_support_tucked_at_side_l),
    arm_support_other: new FormControl<boolean>(response.arm_support_other),
    arm_support_other_description: new FormControl<string>(response.arm_support_other_description),
    ground_pad_site_calf: new FormControl<boolean>(response.ground_pad_site_calf),
    ground_pad_site_calf_r: new FormControl<boolean>(response.ground_pad_site_calf_r),
    ground_pad_site_calf_l: new FormControl<boolean>(response.ground_pad_site_calf_l),
    ground_pad_site_thigh: new FormControl<boolean>(response.ground_pad_site_thigh),
    ground_pad_site_thigh_r: new FormControl<boolean>(response.ground_pad_site_thigh_r),
    ground_pad_site_thigh_l: new FormControl<boolean>(response.ground_pad_site_thigh_l),
    ground_pad_site_buttock: new FormControl<boolean>(response.ground_pad_site_buttock),
    ground_pad_site_buttock_r: new FormControl<boolean>(response.ground_pad_site_buttock_r),
    ground_pad_site_bottuck_l: new FormControl<boolean>(response.ground_pad_site_bottuck_l),
    ground_pad_site_arm: new FormControl<boolean>(response.ground_pad_site_arm),
    ground_pad_site_arm_r: new FormControl<boolean>(response.ground_pad_site_arm_r),
    ground_pad_site_arm_l: new FormControl<boolean>(response.ground_pad_site_arm_l),
    ground_pad_site_other: new FormControl<boolean>(response.ground_pad_site_other),
    ground_pad_site_other_description: new FormControl<string>(response.ground_pad_site_other_description),
    tourniquet: new FormControl<boolean>(response.tourniquet),
    site_arm: new FormControl<boolean>(response.site_arm),
    site_arm_r: new FormControl<boolean>(response.site_arm_r),
    site_arm_l: new FormControl<boolean>(response.site_arm_l),
    site_arm_pressure: new FormControl<string>(response.site_arm_pressure),
    site_leg: new FormControl<boolean>(response.site_leg),
    site_leg_r: new FormControl<boolean>(response.site_leg_r),
    site_leg_l: new FormControl<boolean>(response.site_leg_l),
    site_leg_pressure: new FormControl<string>(response.site_leg_pressure),
    first_perform_time_on: new FormControl<string>(response.first_perform_time_on),
    first_perform_time_off: new FormControl<string>(response.first_perform_time_off),
    second_perform_time_on: new FormControl<string>(response.second_perform_time_on),
    second_perform_time_off: new FormControl<string>(response.second_perform_time_off),
    third_perform_time_on: new FormControl<string>(response.third_perform_time_on),
    third_perform_time_off: new FormControl<string>(response.third_perform_time_off),
    fourth_perform_time_on: new FormControl<string>(response.fourth_perform_time_on),
    fourth_perform_time_off: new FormControl<string>(response.fourth_perform_time_off),
    irrigation: new FormControl<boolean>(response.irrigation),
    irrigation_nss: new FormControl<boolean>(response.irrigation_nss),
    irrigation_nss_value: new FormControl<string>(response.irrigation_nss_value),
    irrigation_ringer: new FormControl<boolean>(response.irrigation_ringer),
    irrigation_ringer_value: new FormControl<string>(response.irrigation_ringer_value),
    irrigation_water: new FormControl<boolean>(response.irrigation_water),
    irrigation_water_value: new FormControl<string>(response.irrigation_water_value),
    irrigation_glycine: new FormControl<boolean>(response.irrigation_glycine),
    irrigation_glycine_value: new FormControl<string>(response.irrigation_glycine_value),
    irrigation_other: new FormControl<boolean>(response.irrigation_other),
    irrigation_other_type: new FormControl<string>(response.irrigation_other_type),
    irrigation_other_value: new FormControl<string>(response.irrigation_other_value),
    medication_added: new FormControl<boolean>(response.medication_added),
    medication_added_description: new FormControl<string>(response.medication_added_description),
    intra_operative_xray: new FormControl<boolean>(response.intra_operative_xray),
    intra_operative_xray_with_film: new FormControl<boolean>(response.intra_operative_xray_with_film),
    general_radiography: new FormControl<boolean>(response.general_radiography),
    general_radiography_film1: new FormControl<string>(response.general_radiography_film1),
    general_radiography_film2: new FormControl<string>(response.general_radiography_film2),
    image_intensifier_fluoroscopy: new FormControl<boolean>(response.image_intensifier_fluoroscopy),
    image_intensifier_fluoroscopy_film1: new FormControl<string>(response.image_intensifier_fluoroscopy_film1),
    image_intensifier_fluoroscopy_film2: new FormControl<string>(response.image_intensifier_fluoroscopy_film2),
    packing: new FormControl<boolean>(response.packing),
    packing_description: new FormControl<string>(response.packing_description),
    specimens: new FormControl<string>(response.specimens),
    specimens_routine: new FormControl<boolean>(response.specimens_routine),
    specimens_fs: new FormControl<boolean>(response.specimens_fs),
    specimens_fresh: new FormControl<boolean>(response.specimens_fresh),
    specimens_sent_with_surgeon: new FormControl<boolean>(response.specimens_sent_with_surgeon),
    specimens_sent_with_patient: new FormControl<boolean>(response.specimens_sent_with_patient),
    histology_input1: new FormControl<string>(response.histology_input1),
    histology_input2: new FormControl<string>(response.histology_input2),
    histology_input3: new FormControl<string>(response.histology_input3),
    histology_input4: new FormControl<string>(response.histology_input4),
    cultures_input1: new FormControl<string>(response.cultures_input1),
    cultures_input2: new FormControl<string>(response.cultures_input2),
    cultures_input3: new FormControl<string>(response.cultures_input3),
    cultures_input4: new FormControl<string>(response.cultures_input4),
    other_input1: new FormControl<string>(response.other_input1),
    other_input2: new FormControl<string>(response.other_input2),
    other_input3: new FormControl<string>(response.other_input3),
    other_input4: new FormControl<string>(response.other_input4),
    sponges_sharp_small_items_count: new FormControl<boolean>(response.sponges_sharp_small_items_count),
    swabs_count: new FormControl<boolean>(response.swabs_count),
    instruments_count: new FormControl<boolean>(response.instruments_count),
    blood_transfusion: new FormControl<boolean>(response.blood_transfusion),
    whole_blood: new FormControl<boolean>(response.whole_blood),
    whole_blood_gr: new FormControl<string>(response.whole_blood_gr),
    whole_blood_volume: new FormControl<string>(response.whole_blood_volume),
    packed_red_cell: new FormControl<boolean>(response.packed_red_cell),
    packed_red_cell_gr: new FormControl<string>(response.packed_red_cell_gr),
    packed_red_cell_volume: new FormControl<string>(response.packed_red_cell_volume),
    ffp: new FormControl<boolean>(response.ffp),
    ffp_gr: new FormControl<string>(response.ffp_gr),
    ffp_volume: new FormControl<string>(response.ffp_volume),
    platelet: new FormControl<boolean>(response.platelet),
    platelet_gr: new FormControl<string>(response.platelet_gr),
    platelet_volume: new FormControl<string>(response.platelet_volume),
    other_blood: new FormControl<boolean>(response.other_blood),
    other_blood_gr: new FormControl<string>(response.other_blood_gr),
    other_blood_volume: new FormControl<string>(response.other_blood_volume),
    total_iv_fluid: new FormControl<string>(response.total_iv_fluid),
    drains: new FormControl<boolean>(response.drains),
    drains_sump: new FormControl<boolean>(response.drains_sump),
    drains_penrose: new FormControl<boolean>(response.drains_penrose),
    drains_tube: new FormControl<boolean>(response.drains_tube),
    drains_hemovac: new FormControl<boolean>(response.drains_hemovac),
    drains_ttube: new FormControl<boolean>(response.drains_ttube),
    drains_jackson_pratt: new FormControl<boolean>(response.drains_jackson_pratt),
    drains_chest_tube: new FormControl<boolean>(response.drains_chest_tube),
    drains_other: new FormControl<boolean>(response.drains_other),
    drains_other_description: new FormControl<string>(response.drains_other_description),
    drains_note: new FormControl<string>(response.drains_note),
    esu_pad_site_skin_burn: new FormControl<boolean>(response.esu_pad_site_skin_burn),
    total_intake_in_or: new FormControl<boolean>(response.total_intake_in_or),
    total_intake_in_or_description: new FormControl<string>(response.total_intake_in_or_description),
    total_urine_output_in_or: new FormControl<boolean>(response.total_urine_output_in_or),
    total_urine_output_in_or_description: new FormControl<string>(response.total_urine_output_in_or_description),
    total_blood_loss: new FormControl<boolean>(response.total_blood_loss),
    total_blood_loss_description: new FormControl<string>(response.total_blood_loss_description),
    respiratory_status: new FormControl<string>(response.respiratory_status),
    ambu_bag_used_o2: new FormControl<boolean>(response.ambu_bag_used_o2),
    ambu_bag_used_o2_value: new FormControl<string>(response.ambu_bag_used_o2_value),
    airway: new FormControl<boolean>(response.airway),
    airway_o2_cannular: new FormControl<boolean>(response.airway_o2_cannular),
    airway_o2_cannular_value: new FormControl<string>(response.airway_o2_cannular_value),
    airway_o2_mask: new FormControl<boolean>(response.airway_o2_mask),
    airway_o2_mask_value: new FormControl<string>(response.airway_o2_mask_value),
    patient_transfer_to: new FormControl<string>(response.patient_transfer_to),
    patient_transfer_to_description: new FormControl<string>(response.patient_transfer_to_description)
  };
}


// TODO fetch it from /enums later
export const patientReceivedFrom = [
  {
    value: "1",
    label: "OPD",
    checked: false
  },
  {
    value: "2",
    label: "WR",
    checked: false
  },
  {
    value: "3",
    label: "Ward",
    checked: false
  },
  {
    value: "4",
    label: "ICU",
    checked: false
  },
  {
    value: "5",
    label: "Other",
    checked: false
  }
];

export const patientTransferredTo = [
  {
    value: "1",
    label: "RR",
    checked: false
  },
  {
    value: "2",
    label: "ICU",
    checked: false
  },
  {
    value: "3",
    label: "Ward",
    checked: false
  },
  {
    value: "4",
    label: "Other",
    checked: false
  }
]

export const anestheticTechnique = [
  {
    value: "1",
    label: "GA / ET",
    checked: false
  },
  {
    value: "2",
    label: "GA / Mask",
    checked: false
  },
  {
    value: "3",
    label: "Caudal Block",
    checked: false
  },
  {
    value: "4",
    label: "Epidural",
    checked: false
  },
  {
    value: "5",
    label: "Spinal",
    checked: false
  },
  {
    value: "6",
    label: "Brachial Block",
    checked: false
  },
  {
    value: "7",
    label: "Retrobulbar Block",
    checked: false
  },
  {
    value: "8",
    label: "Topical",
    checked: false
  },
  {
    value: "9",
    label: "Local",
    checked: false
  },
  {
    value: "10",
    label: "Other",
    checked: false
  }
];

export const shaveInOr = [
  {
    value: false,
    label: "No",
    checked: false
  },
  {
    value: true,
    label: "Yes",
    checked: false
  }
];

export const esuSkinBurn = [
  {
    value: false,
    label: "No",
    checked: false
  },
  {
    value: true,
    label: "Yes",
    checked: false
  }
];

export const tourniquet = [
  {
    value: false,
    label: "No",
    checked: false
  },
  {
    value: true,
    label: "Yes",
    checked: false
  }
];

export const irrigation = [
  {
    value: false,
    label: "No",
    checked: false
  },
  {
    value: true,
    label: "Yes",
    checked: false
  }
];

export const medicationAdded = [
  {
    value: false,
    label: "No",
    checked: false
  },
  {
    value: true,
    label: "Yes",
    checked: false
  }
];

export const site = [
  {
    value: "1",
    label: "Arm",
    checked: false,
    children: [
      {
        value: "1",
        label: "Rt.",
        checked: false,
        type: "checkbox"
      },
      {
        value: "2",
        label: "Lt.",
        checked: false,
        type: "checkbox"
      },
      {
        value: "",
        label: "Pressure",
        alias: "Pressure Arm",
        type: "text",
        unitTemplate: "mm.Hg"
      }
    ]
  },
  {
    value: "2",
    label: "Leg",
    checked: false,
    children: [
      {
        value: "1",
        label: "Rt.",
        checked: false,
        type: "checkbox"
      },
      {
        value: "2",
        label: "Lt.",
        checked: false,
        type: "checkbox"
      },
      {
        value: "",
        label: "Pressure",
        alias: "Pressure Leg",
        type: "text",
        unitTemplate: "mm.Hg"
      }
    ]
  }
];

export const performTime = [
  {
    id: "1",
    valueTimeOn: "",
    labelTimeOn: "Time on",
    valueTimeOff: "",
    labelTimeOff: "Time off",
  },
  {
    id: "2",
    valueTimeOn: "",
    labelTimeOn: "Time on",
    valueTimeOff: "",
    labelTimeOff: "Time off",
  },
  {
    id: "3",
    valueTimeOn: "",
    labelTimeOn: "Time on",
    valueTimeOff: "",
    labelTimeOff: "Time off",
  },
  {
    id: "4",
    valueTimeOn: "",
    labelTimeOn: "Time on",
    valueTimeOff: "",
    labelTimeOff: "Time off",
  },
]

export const irrigationType = [
  {
    value: "NSS",
    label: "NSS",
    checked: false,
    unitTemplate: "ml",
    children: [
      {
        type: 'text',
        value: "",
        unitTemplate: "ml"
      }
    ]
  },
  {
    value: "Ringer",
    label: "Ringer",
    checked: false,
    unitTemplate: "ml",
    children: [
      {
        type: 'text',
        value: "",
        unitTemplate: "ml"
      }
    ]
  },
  {
    value: "Water",
    label: "Water",
    unitTemplate: "ml",
    checked: false,
    children: [
      {
        type: 'text',
        value: "",
        unitTemplate: "ml"
      }
    ]
  },
  {
    value: "Glycine",
    label: "Glycine",
    unitTemplate: "ml",
    checked: false,
    children: [
      {
        type: 'text',
        value: "",
        unitTemplate: "ml"
      }
    ]
  },
  {
    value: "Other #1",
    label: "Other #1",
    id: "5",
    checked: false
  },
]

export const urinaryCatheterRadio = [
  {
    value: true,
    label: "Yes",
    checked: false
  },
  {
    value: false,
    label: "No",
    checked: false
  }
];

export const ngTubeRadio = [
  {
    value: true,
    label: "Yes",
    checked: false
  },
  {
    value: false,
    label: "No",
    checked: false
  }
];

export const packing = [
  {
    value: true,
    label: "Yes",
    checked: false
  },
  {
    value: false,
    label: "No",
    checked: false
  }
];

export const histology = [
  {
    id: "1",
    value: "",
    label: "1#",
    placeholder: "Input Histology 1#"
  },
  {
    id: "2",
    value: "",
    label: "2#",
    placeholder: "Input Histology 2#"
  },
  {
    id: "3",
    value: "",
    label: "3#",
    placeholder: "Input Histology 3#"
  },
  {
    id: "4",
    value: "",
    label: "4#",
    placeholder: "Input Histology 4#"
  }
];

export const cultures = [
  {
    id: "1",
    value: "",
    label: "1#",
    placeholder: "Input Cultures 1#"
  },
  {
    id: "2",
    value: "",
    label: "2#",
    placeholder: "Input Cultures 2#"
  },
  {
    id: "3",
    value: "",
    label: "3#",
    placeholder: "Input Cultures 3#"
  },
  {
    id: "4",
    value: "",
    label: "4#",
    placeholder: "Input Cultures 4#"
  }
];

export const otherIntraOperativeXray = [
  {
    id: "1",
    value: "",
    label: "1#",
    placeholder: "Input Other 1#"
  },
  {
    id: "2",
    value: "",
    label: "2#",
    placeholder: "Input Other 2#"
  },
  {
    id: "3",
    value: "",
    label: "3#",
    placeholder: "Input Other 3#"
  },
  {
    id: "4",
    value: "",
    label: "4#",
    placeholder: "Input Other 4#"
  }
];

export const intraOperativeXrayRadio = [
  {
    value: true,
    label: "Yes",
    checked: false
  },
  {
    value: false,
    label: "No",
    checked: false
  }
];

export const bloodTransfusionRadio = [
  {
    value: true,
    label: "Yes",
    checked: false
  },
  {
    value: false,
    label: "No",
    checked: false
  }
];

export const drainsRadio = [
  {
    value: true,
    label: "Yes",
    checked: false
  },
  {
    value: false,
    label: "No",
    checked: false
  }
];

export const drains = [
  {
    value: "1",
    label: "Sump",
    checked: false
  },
  {
    value: "2",
    label: "Penrose",
    checked: false
  },
  {
    value: "3",
    label: "Tube",
    checked: false
  },
  {
    value: "4",
    label: "Hemovac",
    checked: false
  },
  {
    value: "5",
    label: "T-Tube",
    checked: false
  },
  {
    value: "6",
    label: "Jackson Pratt",
    checked: false
  },
  {
    value: "7",
    label: "Chest Tube(s)",
    checked: false
  },
  {
    value: "8",
    label: "Other",
    checked: false
  }
];

export const bloodTransfusion = [
  {
    value: "1",
    checked: false,
    label: "Whole Blood",
    children: [
      {
        value: "",
        placeholder: "Add Blood Gr.",
        label: "Blood Gr. (ABO/Rh)"
      },
      {
        value: "0",
        placeholder: "0",
        label: "Volume",
        unitTemplate: "mL"
      }
    ]
  },
  {
    value: "2",
    checked: false,
    label: "Packed Red Cell",
    children: [
      {
        value: "",
        placeholder: "Add Blood Gr.",
        label: "Blood Gr. (ABO/Rh)"
      },
      {
        value: "0",
        placeholder: "0",
        label: "Volume",
        unitTemplate: "mL"
      }
    ]
  },
  {
    value: "3",
    checked: false,
    label: "FFP",
    children: [
      {
        value: "",
        placeholder: "Add Blood Gr.",
        label: "Blood Gr. (ABO/Rh)"
      },
      {
        value: "0",
        placeholder: "0",
        label: "Volume",
        unitTemplate: "mL"
      }
    ]
  },
  {
    value: "4",
    checked: false,
    label: "Platelet",
    children: [
      {
        value: "",
        placeholder: "Add Blood Gr.",
        label: "Blood Gr. (ABO/Rh)"
      },
      {
        value: "0",
        placeholder: "0",
        label: "Volume",
        unitTemplate: "mL"
      }
    ]
  },
  {
    value: "5",
    checked: false,
    label: "Other",
    children: [
      {
        value: "",
        placeholder: "Add Other",
        label: "Other"
      },
      {
        value: "0",
        placeholder: "0",
        label: "Volume",
        unitTemplate: "mL"
      }
    ]
  }
]

export const correctRadio = [
  {
    value: true,
    label: "Correct",
    checked: false
  },
  {
    value: false,
    label: "Incorrect",
    checked: false
  }
]

export const specimentsDetail = [
  {
    value: "1",
    label: "Routine"
  },
  {
    value: "2",
    label: "FS"
  },
  {
    value: "3",
    label: "Fresh"
  }
];

export const intraOperativeXray = [
  {
    value: "1",
    label: "General Radiography",
    checked: false,
    children: [
      {
        label: "General radiography",
        id: "1"
      },
      {
        label: "General radiography",
        id: "2"
      }
    ]
  },
  {
    value: "2",
    label: "Image intensifier Fluoroscopy",
    checked: false,
    sibling: [
      {
        label: "Without film",
        value: false,
        checked: false,
      },
      {
        label: "With film",
        value: true,
        checked: false,
      }
    ],
    children: [
      {
        label: "Film",
        value: "",
        id: "1"
      },
      {
        label: "Film",
        value: "",
        id: "2"
      }
    ]
  }
];

export const prepSiteSkinCondition = [
  {
    value: "1",
    label: "Normal",
    checked: false
  },
  {
    value: "2",
    label: "Reddened",
    checked: false
  },
  {
    value: "3",
    label: "Other",
    checked: false
  }
  
]

export const prepSolutionScrub = [
  {
    value: "1",
    label: "None",
    checked: false
  },
  {
    value: "2",
    label: "Betadine Scrub",
    checked: false
  },
  {
    value: "3",
    label: "Hibi Scrub",
    checked: false
  },
  {
    value: "4",
    label: "Other",
    checked: false
  }
];

export const prepSolutionPaint = [
  {
    value: "1",
    label: "Betadine Solution",
    checked: false
  },
  {
    value: "2",
    label: "Hibitane in Alc",
    checked: false
  },
  {
    value: "3",
    label: "Hibitane in Water",
    checked: false
  },
  {
    value: "4",
    label: "Alcohol 70%",
    checked: false
  },
  {
    value: "5",
    label: "Other",
    checked: false
  },
];

export const surgicalPosition = [
  {
    value: "1",
    label: "Supine",
    checked: false
  },
  {
    value: "2",
    label: "Prone",
    checked: false
  },
  {
    value: "3",
    label: "Jackknife",
    checked: false
  },
  {
    value: "4",
    label: "Semi Fowlers",
    checked: false
  },
  {
    value: "5",
    label: "Lithotomy",
    checked: false
  },
  {
    value: "6",
    label: "Kidney",
    checked: false
  },
  {
    value: "7",
    label: "Lateral",
    checked: false,
    children: [
      {
        value: "1",
        label: "Rt.",
        checked: false,
        type: "checkbox"
      },
      {
        value: "2",
        label: "Lt.",
        checked: false,
        type: "checkbox"
      }
    ]
  },
  {
    value: "8",
    label: "Sitting",
    checked: false
  },
  {
    value: "9",
    label: "Other",
    checked: false,
    children: [
      {
        label: "Other",
        checked: false,
        type: "text"
      }
    ]
  }
];

export const orTable = [
  {
    value: "1",
    label: "Standard"
  },
  {
    value: "2",
    label: "Crsto"
  },
  {
    value: "3",
    label: "Fracture table"
  },
  {
    value: "4",
    label: "Stryker Frame"
  },
  {
    value: "5",
    label: "Other",
    children: [
      {
        label: "Other",
        checked: false,
        type: "text"
      }
    ]
  }
];

export const headSupports = [
  {
    value: "1",
    label: "Pillows",
    checked: false
  },
  {
    value: "2",
    label: "Dougnut",
    checked: false
  },
  {
    value: "3",
    label: "Mayfield",
    checked: false
  },
  {
    value: "4",
    label: "Headrest",
    checked: false
  },
  {
    value: "5",
    label: "Other",
    checked: false,
    children: [
      {
        label: "Other",
        checked: false,
        type: "text"
      }
    ]
  }
];

export const armSupports = [
  {
    value: "1",
    label: "Armboard(s)",
    checked: false,
    children: [
      {
        value: "1",
        label: "Rt.",
        checked: false,
        type: "checkbox"
      },
      {
        value: "2",
        label: "Lt.",
        checked: false,
        type: "checkbox"
      }
    ]
  },
  {
    value: "2",
    label: "Handle Table",
    checked: false,
    children: [
      {
        value: "1",
        label: "Rt.",
        checked: false,
        type: "checkbox"
      },
      {
        value: "2",
        label: "Lt.",
        checked: false,
        type: "checkbox"
      }
    ]
  },
  {
    value: "3",
    label: "Kraus armrest",
    checked: false,
    children: [
      {
        value: "1",
        label: "Rt.",
        checked: false,
        type: "checkbox"
      },
      {
        value: "2",
        label: "Lt.",
        checked: false,
        type: "checkbox"
      }
    ]
  },
  {
    value: "4",
    label: "Tucked at side",
    checked: false,
    children: [
      {
        value: "1",
        label: "Rt.",
        checked: false,
        type: "checkbox"
      },
      {
        value: "2",
        label: "Lt.",
        checked: false,
        type: "checkbox"
      }
    ]
  },
  {
    value: "5",
    label: "Other",
    checked: false,
    children: [
      {
        label: "Other",
        checked: false,
        type: "text"
      }
    ]
  }
];

export const bodySupports = [
  {
    value: "1",
    label: "Vac Pak",
    checked: false
  },
  {
    value: "2",
    label: "Pillows",
    checked: false
  },
  {
    value: "3",
    label: "Kidney Rests",
    checked: false
  },
  {
    value: "4",
    label: "Adhesive strap",
    checked: false
  },
  {
    value: "5",
    label: "Auxillary Roll(s)",
    checked: false
  },
  {
    value: "6",
    label: "Shoulder Roll(s)",
    checked: false
  },
  {
    value: "7",
    label: "Chest Roll(s)",
    checked: false
  },
  {
    value: "8",
    label: "Other",
    checked: false,
    children: [
      {
        label: "Other",
        checked: false,
        type: "text"
      }
    ]
  }
];

export const legSupports = [
  {
    value: "1",
    label: "Legholders",
    checked: false
  },
  {
    value: "2",
    label: "Thigh Padded",
    checked: false
  },
  {
    value: "3",
    label: "Knee Padded",
    checked: false
  },
  {
    value: "4",
    label: "Heel Padded",
    checked: false
  },
  {
    value: "5",
    label: "Restraint Strap",
    checked: false
  },
  {
    value: "6",
    label: "Foot Extension",
    checked: false
  },
  {
    value: "7",
    label: "Other",
    checked: false,
    children: [
      {
        label: "Other",
        checked: false,
        type: "text"
      }
    ]
  }
];

export const equipment = [
  {
    value: "1",
    label: "Monopolar",
    checked: false
  },
  {
    value: "2",
    label: "Bipolar",
    checked: false
  },
  {
    value: "3",
    label: "Laser",
    checked: false
  },
  {
    value: "4",
    label: "Thermal unit",
    checked: false
  },
  {
    value: "5",
    label: "Argon",
    checked: false
  },
  {
    value: "6",
    label: "Other",
    checked: false,
    children: [
      {
        label: "Other",
        checked: false,
        type: "text"
      }
    ]
  }
];

export const groundPadSite = [
  {
    value: "1",
    label: "Calf",
    checked: false,
    children: [
      {
        value: "1",
        label: "Rt.",
        checked: false,
        type: "checkbox"
      },
      {
        value: "2",
        label: "Lt.",
        checked: false,
        type: "checkbox"
      }
    ]
  },
  {
    value: "2",
    label: "Thigh",
    checked: false,
    children: [
      {
        value: "1",
        label: "Rt.",
        checked: false,
        type: "checkbox"
      },
      {
        value: "2",
        label: "Lt.",
        checked: false,
        type: "checkbox"
      }
    ]
  },
  {
    value: "3",
    label: "Buttock",
    checked: false,
    children: [
      {
        value: "1",
        label: "Rt.",
        checked: false,
        type: "checkbox"
      },
      {
        value: "2",
        label: "Lt.",
        checked: false,
        type: "checkbox"
      }
    ]
  },
  {
    value: "4",
    label: "Arm",
    checked: false,
    children: [
      {
        value: "1",
        label: "Rt.",
        checked: false,
        type: "checkbox"
      },
      {
        value: "2",
        label: "Lt.",
        checked: false,
        type: "checkbox"
      }
    ]
  },
  {
    value: "5",
    label: "Other",
    checked: false,
    children: [
      {
        label: "Other",
        checked: false,
        type: "text"
      }
    ]
  }
];

export const totalFluid = [
  {
    value: "1",
    label: "Total Intake in OR",
    checked: false,
    children: [
      {
        label: "0",
        checked: false,
        type: "text",
        suffixUnit: "mL"
      }
    ]
  },
  {
    value: "2",
    label: "Total Urine Output in OR",
    checked: false,
    children: [
      {
        label: "0",
        checked: false,
        type: "text",
        suffixUnit: "mL"
      }
    ]
  },
  {
    value: "3",
    label: "Total Bloody",
    checked: false,
    children: [
      {
        label: "0",
        checked: false,
        type: "text",
        suffixUnit: "mL"
      }
    ]
  },
];

export const respiratoryStatus = [
  {
    value: '1',
    label: 'Normal',
    checked: false
  },
  {
    value: '2',
    label: 'Remain in Intubation',
    children: [{
      value: '1',
      label: 'Ambu bag used O2',
      type: 'checkboxWithInputNumber'
    }],
    checked: false
  },
  {
    value: '3',
    label: 'Extubation',
    children: [
      {
        value: '1',
        label: 'Airway',
        type: 'checkbox'
      },
      {
        value: '2',
        label: 'O2 cannular',
        type: 'checkboxWithInputNumber'
      },
      {
        value: '3',
        label: 'O2 mask',
        type: 'checkboxWithInputNumber'
      }
    ],
    checked: false
  }
];

export class CascadeSelectedValue {
  parent: number | null;
  child: number[];
}