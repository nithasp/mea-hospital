import { FormGroup } from "@angular/forms";
import { IIpdAdmissionNoteInitialPatientAssessmentForm } from "../forms/ipd-admission-note-initial-patient-assessment.form";
import { formatDate } from "@shared/functions";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";

interface Diagnosis {
	mas_medical_code_parent_id: number;
	mas_medical_code_child_id: number;
}

export class IpdAdmissionNoteInitialPatientAssessmentFormPayload {
	patient_admission: number | null | undefined;
	receive_treatment_by: string | null;
	refer_from: string | null;
	delivered_by: string | null;
	person_who_delivers_the_patient: string | null;
	the_person_who_provides_information: string | null;
	specify_relationship: string | null;
	specify_related_person: string | null;
	primary_diagnosis: any | Diagnosis | null;
	chief_complaint: string | null;
	present_illness: string | null;
	last_menstrual_period: string | null;
	gravida: string | null;
	pulse: string | null;
	menopause: string | null;
	problems: string | null;
	disease: string | null;
	underlying_disease: string | null;
	admission: string | null;
	amount: number | null;
	date_of_last_admission: string | null;
	surgery_history: string | null;
	surgery_history_specify: string | null;
	drug_allergy: string | null;
	drug_allergy_specify: string | null;
	drug_allergy_symptom: string | null;
	food_allergy: string | null;
	food_allergy_specify: string | null;
	food_allergy_symptom: string | null;
	family_type: string | null;
	number_of_family_members: number | null;
	exercise: string | null;
	exercise_often: string | null;
	drinking: string | null;
	drinking_often: string | null;
	drinking_present: string | null;
	drinking_duration_m: number | null;
	drinking_duration_y: number | null;
	smoking: string | null;
	smoking_often: string | null;
	smoking_present: string | null;
	smoking_duration_m: number | null;
	smoking_duration_y: number | null;
	contact_person_name: string | null;
	contact_person_relationship: string | null;
	contact_person_tel: string | null;
	temp: number | null;
	pulse_rate: number | null;
	respiratory_rate: number | null;
	blood_pressure_systolic: number | null;
	blood_pressure_diastolic: number | null;
	respiration: string | null;
	heart_rate: string | null;
	heart_rate_other: string | null;
	urine: string | null;
	urine_characteristic: string | null;
	urine_characteristic_other: string | null;
	skin_normal: boolean | null;
	skin_dark_green: boolean | null;
	skin_patechiae: boolean | null;
	skin_rash: boolean | null;
	skin_vesicle: boolean | null;
	skin_blister: boolean | null;
	skin_wound: boolean | null;
	skin_wound_specify: string | null;
	skin_swollen: boolean | null;
	skin_swollen_specify: string | null;
	breathing: string | null;
  breathing_o2_description: string | null;
	type_of_breathing_normal: boolean | null;
	type_of_breathing_abnormal: boolean | null;
	type_of_breathing_shallow: boolean | null;
	type_of_breathing_rapid: boolean | null;
	type_of_breathing_intermittent: boolean | null;
	type_of_breathing_flaring: boolean | null;
	type_of_breathing_using_abdominal: boolean | null;
	digestion_and_absorption_normal: boolean | null;
	digestion_and_absorption_vomiting: boolean | null;
	digestion_and_absorption_abdominal_tightness: boolean | null;
	digestion_and_absorption_abdominal_pain: boolean | null;
	digestion_and_absorption_et_tube: boolean | null;
	digestive_juice_normal: boolean | null;
	digestive_juice_coffee_ground: boolean | null;
	digestive_juice_coffee_ground_amount: number | null;
	digestive_juice_other: boolean | null;
	digestive_juice_other_description: string | null;
	bowel_movement_normal: boolean | null;
	bowel_movement_abnormal: boolean | null;
	bowel_movement_constipation: boolean | null;
	bowel_movement_constipation_day: number | null;
	bowel_movement_diarrhea: boolean | null;
	bowel_movement_diarrhea_times: number | null;
	food_and_drink_by_doctor: boolean | null;
	food_and_drink_by_disease: boolean | null;
	vision: string | null;
	vision_left: boolean | null;
	vision_right: boolean | null;
	hearing: string | null;
	hearing_left: boolean | null;
	hearing_right: boolean | null;
	speaking: string | null;
	speaking_specify: string | null;
	speaking_language: string | null;
	emotion_normal: boolean | null;
	emotion_depress: boolean | null;
	emotion_anxiety: boolean | null;
	emotion_hopeless: boolean | null;
	emotion_aggressive: boolean | null;
	emotion_alone: boolean | null;
	emotion_fear: boolean | null;
	emotion_other: boolean | null;
	emotion_other_description: string | null;
	activity_psycho_exercise: string | null;
	activity_psycho_exercise_specify: string | null;
	sleep: boolean | null;
	sleep_hours: number | null;
	sleep_enough: string | null;
	consciousness_alert: boolean | null;
	consciousness_confuse: boolean | null;
	consciousness_drowsiness: boolean | null;
	consciousness_unconsciousness: boolean | null;
	consciousness_other: string | null;
	consciousness_other_description: string | null;
	eyes_open: string | null;
	verbal_response: string | null;
	motor_response: string | null;
	motor_power_normal: boolean | null;
	motor_power_weakness: boolean | null;
	motor_power_weakness_description: string | null;
	motor_power_bone_fracture: boolean | null;
	motor_power_bone_fracture_description: string | null;
	motor_power_abnormal_flexion: boolean | null;
	motor_power_abnormal_flexion_description: string | null;
	motor_power_abnormal_extension: boolean | null;
	motor_power_abnormal_extension_description: string | null;
	score: string | null;
	record_by: string | null;
	record_by_name: string | null;
	record_date: string | null;

	static mapFromFormModel(
		formData: FormGroup<IIpdAdmissionNoteInitialPatientAssessmentForm>["value"],
		admissionId: number
	): IpdAdmissionNoteInitialPatientAssessmentFormPayload {
		const payload: IpdAdmissionNoteInitialPatientAssessmentFormPayload =
			new IpdAdmissionNoteInitialPatientAssessmentFormPayload();

		payload.patient_admission = formData.id ? undefined : admissionId;
		payload.receive_treatment_by = formData.receiveTreatmentBy ?? null;
		payload.refer_from = formData.receiveTreatmentByReferFromDescription ?? null;
		payload.delivered_by = formData.deliveredBy ?? null;
		payload.person_who_delivers_the_patient = formData.deliveredByPersonWhoDeliversThePatientDescription ?? null;
		payload.the_person_who_provides_information = formData.thePersonWhoProvidesInformation ?? null;
		payload.specify_relationship = formData.thePersonWhoProvidesInformationSpecifyRelationshipDescription ?? null;
		payload.specify_related_person = formData.thePersonWhoProvidesInformationSpecifyRelatedPersonDescription ?? null;
		payload.primary_diagnosis = formData.primaryDiagnosisParent
			? {
					mas_medical_code_parent_id: formData.primaryDiagnosisParent!,
					mas_medical_code_child_id: formData.primaryDiagnosisChild?.at(0)
			  }
			: null;
		payload.chief_complaint = formData.chiefComplaint ?? null;
		payload.present_illness = formData.presentIllness ?? null;
		payload.last_menstrual_period = formData.obGynPatientLmp ?? null;
		payload.gravida = formData.obGynPatientG ?? null;
		payload.pulse = formData.obGynPatientP ?? null;
		payload.menopause = formData.obGynPatientMenopause ?? null;
		payload.problems = formData.obGynPatientProblems ?? null;
		payload.disease = formData.pastHistoryDisease ?? null;
		payload.underlying_disease = formData.pastHistoryDiseaseUnderlyingDiseaseDescription ?? null;
		payload.admission = formData.pastHistoryAdmission ?? null;
		payload.amount = formData.pastHistoryAdmissionAmount ?? null;
		payload.date_of_last_admission = formData.pastHistoryAdmissionDateOfLastAdmission
			? formatDate(formData.pastHistoryAdmissionDateOfLastAdmission, DATE_PAYLOAD_FORMAT)
			: null;
		payload.surgery_history = formData.pastHistorySurgeryHistory ?? null;
		payload.surgery_history_specify = formData.pastHistorySurgeryHistorySpecifyDescription ?? null;
		payload.drug_allergy = formData.pastHistoryDrugAllergy ?? null;
		payload.drug_allergy_specify = formData.pastHistoryDrugAllergySpecifyDescription ?? null;
		payload.drug_allergy_symptom = formData.pastHistoryDrugAllergySymptonDescription ?? null;
		payload.food_allergy = formData.pastHistoryFoodAllergy ?? null;
		payload.food_allergy_specify = formData.pastHistoryFoodAllergySpecifyDescription ?? null;
		payload.food_allergy_symptom = formData.pastHistoryFoodAllergySymptonDescription ?? null;
		payload.family_type = formData.familyHistoryAndPersonalHabitFamilyType ?? null;
		payload.number_of_family_members =
			Number(formData.familyHistoryAndPersonalHabitFamilyTypeNumberOfFamilyMembers) ?? null;
		payload.exercise = formData.familyHistoryAndPersonalHabitExcercise ?? null;
		payload.exercise_often = formData.familyHistoryAndPersonalHabitExcerciseSpecifyHowOften ?? null;
		payload.drinking = formData.familyHistoryAndPersonalHabitDrinking ?? null;
		payload.drinking_often = formData.familyHistoryAndPersonalHabitDrinkingSpecifyHowOften ?? null;
		payload.drinking_present = formData.familyHistoryAndPersonalHabitDrinkingPresent ?? null;
		payload.drinking_duration_m = formData.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationMonth ?? null;
		payload.drinking_duration_y = formData.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationYear ?? null;
		payload.smoking = formData.familyHistoryAndPersonalHabitSmoking ?? null;
		payload.smoking_often = formData.familyHistoryAndPersonalHabitSmokingSmokeAmountPerDay ?? null;
		payload.smoking_present = formData.familyHistoryAndPersonalHabitSmokingPresent ?? null;
		payload.smoking_duration_m = formData.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationMonth ?? null;
		payload.smoking_duration_y = formData.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationYear ?? null;
		payload.contact_person_name = formData.contactPersonName ?? null;
		payload.contact_person_relationship = formData.contactPersonRelationshipToPatient ?? null;
		payload.contact_person_tel = formData.contactPersonTel ?? null;
		payload.temp = formData.physicalExaminationTemp ?? null;
		payload.pulse_rate = formData.physicalExaminationPr ?? null;
		payload.respiratory_rate = formData.physicalExaminationRr ?? null;
		payload.blood_pressure_systolic = formData.physicalExaminationBpSystolic ?? null;
		payload.blood_pressure_diastolic = formData.physicalExaminationBpDiastolic ?? null;
		payload.respiration = formData.physicalExaminationFluidRespiration ?? null;
		payload.heart_rate = formData.physicalExaminationFluidHeartRate ?? null;
		payload.heart_rate_other = formData.physicalExaminationFluidHeartRateOtherDescription ?? null;
		payload.urine = formData.physicalExaminationFluidUrine ?? null;
		payload.urine_characteristic = formData.physicalExaminationFluidUrineCharacteristic ?? null;
		payload.urine_characteristic_other = formData.physicalExaminationFluidUrineCharacteristicOtherDescription ?? null;
		payload.skin_normal = formData.physicalExaminationFluidSkinNormal ?? null;
		payload.skin_dark_green = formData.physicalExaminationFluidSkinDarkGreen ?? null;
		payload.skin_patechiae = formData.physicalExaminationFluidSkinPatechiae ?? null;
		payload.skin_rash = formData.physicalExaminationFluidSkinRash ?? null;
		payload.skin_vesicle = formData.physicalExaminationFluidSkinVesicle ?? null;
		payload.skin_blister = formData.physicalExaminationFluidSkinBlister ?? null;
		payload.skin_wound = formData.physicalExaminationFluidSkinWound ?? null;
		payload.skin_wound_specify = formData.physicalExaminationFluidSkinWoundDescription ?? null;
		payload.skin_swollen = formData.physicalExaminationFluidSkinSwollen ?? null;
		payload.skin_swollen_specify = formData.physicalExaminationFluidSkinSwollenDescription ?? null;
		payload.breathing = formData.physicalExaminationAecrotionBreathing ?? null;
    payload.breathing_o2_description = formData.physicalExaminationAecrotionBreathingO2Description ?? null;
		payload.type_of_breathing_normal = formData.physicalExaminationAecrotionTypeOfBreathingNormal ?? null;
		payload.type_of_breathing_abnormal = formData.physicalExaminationAecrotionTypeOfBreathingAbnormal ?? null;
		payload.type_of_breathing_shallow = formData.physicalExaminationAecrotionTypeOfBreathingShallowBreathing ?? null;
		payload.type_of_breathing_rapid = formData.physicalExaminationAecrotionTypeOfBreathingRapidBreathing ?? null;
		payload.type_of_breathing_intermittent =
			formData.physicalExaminationAecrotionTypeOfBreathingIntermittentApnea ?? null;
		payload.type_of_breathing_flaring = formData.physicalExaminationAecrotionTypeOfBreathingFlaringNostrils ?? null;
		payload.type_of_breathing_using_abdominal =
			formData.physicalExaminationAecrotionTypeOfBreathingUsingAbdominalMuscelsToBreathe ?? null;
		payload.digestion_and_absorption_normal = formData.physicalExaminationNutritionDigestionAndAbsorptionNormal ?? null;
		payload.digestion_and_absorption_vomiting =
			formData.physicalExaminationNutritionDigestionAndAbsorptionVomiting ?? null;
		payload.digestion_and_absorption_abdominal_tightness =
			formData.physicalExaminationNutritionDigestionAndAbsorptionAbdominalTightness ?? null;
		payload.digestion_and_absorption_abdominal_pain =
			formData.physicalExaminationNutritionDigestionAndAbsorptionAbdominalPain ?? null;
		payload.digestion_and_absorption_et_tube =
			formData.physicalExaminationNutritionDigestionAndAbsorptionNormalEtTube ?? null;
		payload.digestive_juice_normal = formData.physicalExaminationNutritionDigestiveJuiceNormal ?? null;
		payload.digestive_juice_coffee_ground = formData.physicalExaminationNutritionDigestiveJuiceCoffeeGround ?? null;
		payload.digestive_juice_coffee_ground_amount =
			Number(formData.physicalExaminationNutritionDigestiveJuiceCoffeeGroundAmount) ?? null;
		payload.digestive_juice_other = formData.physicalExaminationNutritionDigestiveJuiceOther ?? null;
		payload.digestive_juice_other_description =
			formData.physicalExaminationNutritionDigestiveJuiceOtherDescription ?? null;
		payload.bowel_movement_normal = formData.physicalExaminationNutritionBowelMovementNormal ?? null;
		payload.bowel_movement_abnormal = formData.physicalExaminationNutritionBowelMovementAbnormal ?? null;
		payload.bowel_movement_constipation = formData.physicalExaminationNutritionBowelMovementConstipation ?? null;
		payload.bowel_movement_constipation_day =
			Number(formData.physicalExaminationNutritionBowelMovementConstipationDay) ?? null;
		payload.bowel_movement_diarrhea = formData.physicalExaminationNutritionBowelMovementDiarrhea ?? null;
		payload.bowel_movement_diarrhea_times =
			Number(formData.physicalExaminationNutritionBowelMovementDiarrheaTimes) ?? null;
		payload.food_and_drink_by_doctor = formData.physicalExaminationNutritionFoodAndDrinkByDoctor ?? null;
		payload.food_and_drink_by_disease = formData.physicalExaminationNutritionFoodAndDrinkSpecificByDisease ?? null;
		payload.vision = formData.physicalExaminationCommunicativeAbilityVision ?? null;
		payload.vision_left = formData.physicalExaminationCommunicativeAbilityVisionAbnormalLeft ?? null;
		payload.vision_right = formData.physicalExaminationCommunicativeAbilityVisionAbnormalRight ?? null;
		payload.hearing = formData.physicalExaminationCommunicativeAbilityHearing ?? null;
		payload.hearing_left = formData.physicalExaminationCommunicativeAbilityHearingAbnormalLeft ?? null;
		payload.hearing_right = formData.physicalExaminationCommunicativeAbilityHearingAbnormalRight ?? null;
		payload.speaking = formData.physicalExaminationCommunicativeAbilitySpeaking ?? null;
		payload.speaking_specify = formData.physicalExaminationCommunicativeAbilitySpeakingAbnormalDescription ?? null;
		payload.speaking_language = formData.physicalExaminationCommunicativeAbilityLanguage ?? null;
		payload.emotion_normal = formData.physicalExaminationActivityAndPsychoMentalAndEmotionNormal ?? null;
		payload.emotion_depress = formData.physicalExaminationActivityAndPsychoMentalAndEmotionDepress ?? null;
		payload.emotion_anxiety = formData.physicalExaminationActivityAndPsychoMentalAndEmotionAnxiety ?? null;
		payload.emotion_hopeless = formData.physicalExaminationActivityAndPsychoMentalAndEmotionHopeless ?? null;
		payload.emotion_aggressive = formData.physicalExaminationActivityAndPsychoMentalAndEmotionAggressive ?? null;
		payload.emotion_alone = formData.physicalExaminationActivityAndPsychoMentalAndEmotionAlone ?? null;
		payload.emotion_fear = formData.physicalExaminationActivityAndPsychoMentalAndEmotionFear ?? null;
		payload.emotion_other = formData.physicalExaminationActivityAndPsychoMentalAndEmotionOther ?? null;
		payload.emotion_other_description =
			formData.physicalExaminationActivityAndPsychoMentalAndEmotionOtherDescription ?? null;
		payload.activity_psycho_exercise = formData.physicalExaminationActivityAndPsychoExercise ?? null;
		payload.activity_psycho_exercise_specify =
			formData.physicalExaminationActivityAndPsychoExerciseSpecifyDescription ?? null;
		payload.sleep = formData.physicalExaminationActivityAndPsychoSleep ?? null;
		payload.sleep_hours = Number(formData.physicalExaminationActivityAndPsychoSleepHours) ?? null;
		payload.sleep_enough = formData.physicalExaminationActivityAndPsychoSleepEnough ?? null;
		payload.consciousness_alert = formData.physicalExaminationStimulationConsciousnessAlert ?? null;
		payload.consciousness_confuse = formData.physicalExaminationStimulationConsciousnessConfuse ?? null;
		payload.consciousness_drowsiness = formData.physicalExaminationStimulationConsciousnessDrowsiness ?? null;
		payload.consciousness_unconsciousness = formData.physicalExaminationStimulationConsciousnessUnconscious ?? null;
		payload.consciousness_other = formData.physicalExaminationStimulationConsciousnessOther ?? null;
		payload.consciousness_other_description =
			formData.physicalExaminationStimulationConsciousnessOtherDescription ?? null;
		payload.eyes_open = formData.physicalExaminationStimulationGlasgowComaScaleEyeOpen ?? null;
		payload.verbal_response = formData.physicalExaminationStimulationGlasgowComaScaleVerbalResponse ?? null;
		payload.motor_response = formData.physicalExaminationStimulationGlasgowComaScaleMotorResponse ?? null;
		payload.motor_power_normal = formData.physicalExaminationStimulationMotorPowerArmAndLegNormal ?? null;
		payload.motor_power_weakness = formData.physicalExaminationStimulationMotorPowerArmAndLegWeakness ?? null;
		payload.motor_power_weakness_description =
			formData.physicalExaminationStimulationMotorPowerArmAndLegWeaknessSpecifyDescription ?? null;
		payload.motor_power_bone_fracture = formData.physicalExaminationStimulationMotorPowerArmAndLegBoneFracture ?? null;
		payload.motor_power_bone_fracture_description =
			formData.physicalExaminationStimulationMotorPowerArmAndLegBoneFractureSpecifyDescription ?? null;
		payload.motor_power_abnormal_flexion =
			formData.physicalExaminationStimulationMotorPowerArmAndLegAbnormalFlexion ?? null;
		payload.motor_power_abnormal_flexion_description =
			formData.physicalExaminationStimulationMotorPowerArmAndLegAbnormalFlexionSpecifyDescription ?? null;
		payload.motor_power_abnormal_extension =
			formData.physicalExaminationStimulationMotorPowerArmAndLegAbnormalExtension ?? null;
		payload.motor_power_abnormal_extension_description =
			formData.physicalExaminationStimulationMotorPowerArmAndLegAbnormalExtensionDescription ?? null;
		payload.score = formData.physicalExaminationEvaluationPainScoreOfPatient ?? null;
		payload.record_by = formData.recordBy ?? null;
		payload.record_by_name = formData.recordBy ? (formData.recordByName ?? null) : null;
		payload.record_date = formData.recordDate ? formatDate(formData.recordDate, DATE_PAYLOAD_FORMAT) : null;

		return payload;
	}
}
