import { FormControl, Validators } from "@angular/forms";
import { IIpdAdmissionNoteInitialPatientAssessmentFormView } from "../view/ipd-admission-note-initial-patient-assessment-form.view";

export interface IIpdAdmissionNoteInitialPatientAssessmentForm {
	id: FormControl<number | null>;
	receiveTreatmentBy: FormControl<string | null>;
	receiveTreatmentByReferFromDescription: FormControl<string | null>;
	deliveredBy: FormControl<string | null>;
	deliveredByPersonWhoDeliversThePatientDescription: FormControl<string | null>;
	thePersonWhoProvidesInformation: FormControl<string | null>;
	thePersonWhoProvidesInformationSpecifyRelationshipDescription: FormControl<string | null>;
	thePersonWhoProvidesInformationSpecifyRelatedPersonDescription: FormControl<string | null>;
	primaryDiagnosisParent: FormControl<number | null>;
	primaryDiagnosisChild: FormControl<number[] | null>;
	chiefComplaint: FormControl<string | null>;
	presentIllness: FormControl<string | null>;
	obGynPatientLmp: FormControl<string | null>;
	obGynPatientG: FormControl<string | null>;
	obGynPatientP: FormControl<string | null>;
	obGynPatientMenopause: FormControl<string | null>;
	obGynPatientProblems: FormControl<string | null>;
	pastHistoryDisease: FormControl<string | null>;
	pastHistoryDiseaseUnderlyingDiseaseDescription: FormControl<string | null>;
	pastHistoryAdmission: FormControl<string | null>;
	pastHistoryAdmissionAmount: FormControl<number | null>;
	pastHistoryAdmissionDateOfLastAdmission: FormControl<string | null>;
	pastHistorySurgeryHistory: FormControl<string | null>;
	pastHistorySurgeryHistorySpecifyDescription: FormControl<string | null>;
	pastHistoryDrugAllergy: FormControl<string | null>;
	pastHistoryDrugAllergySpecifyDescription: FormControl<string | null>;
	pastHistoryDrugAllergySymptonDescription: FormControl<string | null>;
	pastHistoryFoodAllergy: FormControl<string | null>;
	pastHistoryFoodAllergySpecifyDescription: FormControl<string | null>;
	pastHistoryFoodAllergySymptonDescription: FormControl<string | null>;
	familyHistoryAndPersonalHabitFamilyType: FormControl<string | null>;
	familyHistoryAndPersonalHabitFamilyTypeNumberOfFamilyMembers: FormControl<number | null>;
	familyHistoryAndPersonalHabitExcercise: FormControl<string | null>;
	familyHistoryAndPersonalHabitExcerciseSpecifyHowOften: FormControl<string | null>;
	familyHistoryAndPersonalHabitDrinking: FormControl<string | null>;
	familyHistoryAndPersonalHabitDrinkingSpecifyHowOften: FormControl<string | null>;
	familyHistoryAndPersonalHabitDrinkingPresent: FormControl<string | null>;
	familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationMonth: FormControl<number | null>;
	familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationYear: FormControl<number | null>;
	familyHistoryAndPersonalHabitSmoking: FormControl<string | null>;
	familyHistoryAndPersonalHabitSmokingSmokeAmountPerDay: FormControl<string | null>;
	familyHistoryAndPersonalHabitSmokingPresent: FormControl<string | null>;
	familyHistoryAndPersonalHabitSmokingPresentSmokeDurationMonth: FormControl<number | null>;
	familyHistoryAndPersonalHabitSmokingPresentSmokeDurationYear: FormControl<number | null>;
	contactPersonName: FormControl<string | null>;
	contactPersonRelationshipToPatient: FormControl<string | null>;
	contactPersonTel: FormControl<string | null>;
	physicalExaminationTemp: FormControl<number | null>;
	physicalExaminationPr: FormControl<number | null>;
	physicalExaminationRr: FormControl<number | null>;
	physicalExaminationBpSystolic: FormControl<number | null>;
	physicalExaminationBpDiastolic: FormControl<number | null>;
	physicalExaminationFluidRespiration: FormControl<string | null>;
	physicalExaminationFluidHeartRate: FormControl<string | null>;
	physicalExaminationFluidHeartRateOtherDescription: FormControl<string | null>;
	physicalExaminationFluidUrine: FormControl<string | null>;
	physicalExaminationFluidUrineCharacteristic: FormControl<string | null>;
	physicalExaminationFluidUrineCharacteristicOtherDescription: FormControl<string | null>;
	physicalExaminationFluidSkinNormal: FormControl<boolean | null>;
	physicalExaminationFluidSkinDarkGreen: FormControl<boolean | null>;
	physicalExaminationFluidSkinPatechiae: FormControl<boolean | null>;
	physicalExaminationFluidSkinRash: FormControl<boolean | null>;
	physicalExaminationFluidSkinVesicle: FormControl<boolean | null>;
	physicalExaminationFluidSkinBlister: FormControl<boolean | null>;
	physicalExaminationFluidSkinWound: FormControl<boolean | null>;
	physicalExaminationFluidSkinWoundDescription: FormControl<string | null>;
	physicalExaminationFluidSkinSwollen: FormControl<boolean | null>;
	physicalExaminationFluidSkinSwollenDescription: FormControl<string | null>;
	physicalExaminationAecrotionBreathing: FormControl<string | null>;
	physicalExaminationAecrotionBreathingO2Description: FormControl<string | null>;
	physicalExaminationAecrotionTypeOfBreathingNormal: FormControl<boolean | null>;
	physicalExaminationAecrotionTypeOfBreathingAbnormal: FormControl<boolean | null>;
	physicalExaminationAecrotionTypeOfBreathingShallowBreathing: FormControl<boolean | null>;
	physicalExaminationAecrotionTypeOfBreathingRapidBreathing: FormControl<boolean | null>;
	physicalExaminationAecrotionTypeOfBreathingIntermittentApnea: FormControl<boolean | null>;
	physicalExaminationAecrotionTypeOfBreathingFlaringNostrils: FormControl<boolean | null>;
	physicalExaminationAecrotionTypeOfBreathingUsingAbdominalMuscelsToBreathe: FormControl<boolean | null>;
	physicalExaminationNutritionDigestionAndAbsorptionNormal: FormControl<boolean | null>;
	physicalExaminationNutritionDigestionAndAbsorptionVomiting: FormControl<boolean | null>;
	physicalExaminationNutritionDigestionAndAbsorptionAbdominalTightness: FormControl<boolean | null>;
	physicalExaminationNutritionDigestionAndAbsorptionAbdominalPain: FormControl<boolean | null>;
	physicalExaminationNutritionDigestionAndAbsorptionNormalEtTube: FormControl<boolean | null>;
	physicalExaminationNutritionDigestiveJuiceNormal: FormControl<boolean | null>;
	physicalExaminationNutritionDigestiveJuiceCoffeeGround: FormControl<boolean | null>;
	physicalExaminationNutritionDigestiveJuiceCoffeeGroundAmount: FormControl<number | null>;
	physicalExaminationNutritionDigestiveJuiceOther: FormControl<boolean | null>;
	physicalExaminationNutritionDigestiveJuiceOtherDescription: FormControl<string | null>;
	physicalExaminationNutritionBowelMovementNormal: FormControl<boolean | null>;
	physicalExaminationNutritionBowelMovementAbnormal: FormControl<boolean | null>;
	physicalExaminationNutritionBowelMovementConstipation: FormControl<boolean | null>;
	physicalExaminationNutritionBowelMovementConstipationDay: FormControl<number | null>;
	physicalExaminationNutritionBowelMovementDiarrhea: FormControl<boolean | null>;
	physicalExaminationNutritionBowelMovementDiarrheaTimes: FormControl<number | null>;
	physicalExaminationNutritionFoodAndDrinkByDoctor: FormControl<boolean | null>;
	physicalExaminationNutritionFoodAndDrinkSpecificByDisease: FormControl<boolean | null>;
	physicalExaminationCommunicativeAbilityVision: FormControl<string | null>;
	physicalExaminationCommunicativeAbilityVisionAbnormalLeft: FormControl<boolean | null>;
	physicalExaminationCommunicativeAbilityVisionAbnormalRight: FormControl<boolean | null>;
	physicalExaminationCommunicativeAbilityHearing: FormControl<string | null>;
	physicalExaminationCommunicativeAbilityHearingAbnormalLeft: FormControl<boolean | null>;
	physicalExaminationCommunicativeAbilityHearingAbnormalRight: FormControl<boolean | null>;
	physicalExaminationCommunicativeAbilitySpeaking: FormControl<string | null>;
	physicalExaminationCommunicativeAbilitySpeakingAbnormalDescription: FormControl<string | null>;
	physicalExaminationCommunicativeAbilityLanguage: FormControl<string | null>;
	physicalExaminationActivityAndPsychoMentalAndEmotionNormal: FormControl<boolean | null>;
	physicalExaminationActivityAndPsychoMentalAndEmotionDepress: FormControl<boolean | null>;
	physicalExaminationActivityAndPsychoMentalAndEmotionAnxiety: FormControl<boolean | null>;
	physicalExaminationActivityAndPsychoMentalAndEmotionHopeless: FormControl<boolean | null>;
	physicalExaminationActivityAndPsychoMentalAndEmotionAggressive: FormControl<boolean | null>;
	physicalExaminationActivityAndPsychoMentalAndEmotionAlone: FormControl<boolean | null>;
	physicalExaminationActivityAndPsychoMentalAndEmotionFear: FormControl<boolean | null>;
	physicalExaminationActivityAndPsychoMentalAndEmotionOther: FormControl<boolean | null>;
	physicalExaminationActivityAndPsychoMentalAndEmotionOtherDescription: FormControl<string | null>;
	physicalExaminationActivityAndPsychoExercise: FormControl<string | null>;
	physicalExaminationActivityAndPsychoExerciseSpecifyDescription: FormControl<string | null>;
	physicalExaminationActivityAndPsychoSleep: FormControl<boolean | null>;
	physicalExaminationActivityAndPsychoSleepHours: FormControl<number | null>;
	physicalExaminationActivityAndPsychoSleepEnough: FormControl<string | null>;
	physicalExaminationStimulationConsciousnessAlert: FormControl<boolean | null>;
	physicalExaminationStimulationConsciousnessConfuse: FormControl<boolean | null>;
	physicalExaminationStimulationConsciousnessDrowsiness: FormControl<boolean | null>;
	physicalExaminationStimulationConsciousnessUnconscious: FormControl<boolean | null>;
	physicalExaminationStimulationConsciousnessOther: FormControl<string | null>;
	physicalExaminationStimulationConsciousnessOtherDescription: FormControl<string | null>;
	physicalExaminationStimulationGlasgowComaScaleEyeOpen: FormControl<string | null>;
	physicalExaminationStimulationGlasgowComaScaleVerbalResponse: FormControl<string | null>;
	physicalExaminationStimulationGlasgowComaScaleMotorResponse: FormControl<string | null>;
	physicalExaminationStimulationMotorPowerArmAndLegNormal: FormControl<boolean | null>;
	physicalExaminationStimulationMotorPowerArmAndLegWeakness: FormControl<boolean | null>;
	physicalExaminationStimulationMotorPowerArmAndLegWeaknessSpecifyDescription: FormControl<string | null>;
	physicalExaminationStimulationMotorPowerArmAndLegBoneFracture: FormControl<boolean | null>;
	physicalExaminationStimulationMotorPowerArmAndLegBoneFractureSpecifyDescription: FormControl<string | null>;
	physicalExaminationStimulationMotorPowerArmAndLegAbnormalFlexion: FormControl<boolean | null>;
	physicalExaminationStimulationMotorPowerArmAndLegAbnormalFlexionSpecifyDescription: FormControl<string | null>;
	physicalExaminationStimulationMotorPowerArmAndLegAbnormalExtension: FormControl<boolean | null>;
	physicalExaminationStimulationMotorPowerArmAndLegAbnormalExtensionDescription: FormControl<string | null>;
	physicalExaminationEvaluationPainScoreOfPatient: FormControl<string | null>;
	recordBy: FormControl<string | null>;
	recordByName: FormControl<string | null>;
	recordDate: FormControl<string | null>;
}

export class IpdAdmissionNoteInitialPatientAssessmentForm implements IIpdAdmissionNoteInitialPatientAssessmentForm {
	id: FormControl<number | null> = new FormControl(null);
	receiveTreatmentBy: FormControl<string | null> = new FormControl();
	receiveTreatmentByReferFromDescription: FormControl<string | null> = new FormControl(null);
	deliveredBy: FormControl<string | null> = new FormControl(null);
	deliveredByPersonWhoDeliversThePatientDescription: FormControl<string | null> = new FormControl(null);
	thePersonWhoProvidesInformation: FormControl<string | null> = new FormControl(null);
	thePersonWhoProvidesInformationSpecifyRelationshipDescription: FormControl<string | null> = new FormControl(null);
	thePersonWhoProvidesInformationSpecifyRelatedPersonDescription: FormControl<string | null> = new FormControl(null);
	primaryDiagnosisParent: FormControl<number | null> = new FormControl(null);
	primaryDiagnosisChild: FormControl<number[] | null> = new FormControl([]);
	chiefComplaint: FormControl<string | null> = new FormControl(null);
	presentIllness: FormControl<string | null> = new FormControl(null);
	obGynPatientLmp: FormControl<string | null> = new FormControl(null);
	obGynPatientG: FormControl<string | null> = new FormControl(null);
	obGynPatientP: FormControl<string | null> = new FormControl(null);
	obGynPatientMenopause: FormControl<string | null> = new FormControl(null);
	obGynPatientProblems: FormControl<string | null> = new FormControl(null);
	pastHistoryDisease: FormControl<string | null> = new FormControl(null);
	pastHistoryDiseaseUnderlyingDiseaseDescription: FormControl<string | null> = new FormControl(null);
	pastHistoryAdmission: FormControl<string | null> = new FormControl(null);
	pastHistoryAdmissionAmount: FormControl<number | null> = new FormControl(null);
	pastHistoryAdmissionDateOfLastAdmission: FormControl<string | null> = new FormControl(null);
	pastHistorySurgeryHistory: FormControl<string | null> = new FormControl(null);
	pastHistorySurgeryHistorySpecifyDescription: FormControl<string | null> = new FormControl(null);
	pastHistoryDrugAllergy: FormControl<string | null> = new FormControl(null);
	pastHistoryDrugAllergySpecifyDescription: FormControl<string | null> = new FormControl(null);
	pastHistoryDrugAllergySymptonDescription: FormControl<string | null> = new FormControl(null);
	pastHistoryFoodAllergy: FormControl<string | null> = new FormControl(null);
	pastHistoryFoodAllergySpecifyDescription: FormControl<string | null> = new FormControl(null);
	pastHistoryFoodAllergySymptonDescription: FormControl<string | null> = new FormControl(null);
	familyHistoryAndPersonalHabitFamilyType: FormControl<string | null> = new FormControl(null);
	familyHistoryAndPersonalHabitFamilyTypeNumberOfFamilyMembers: FormControl<number | null> = new FormControl(null);
	familyHistoryAndPersonalHabitExcercise: FormControl<string | null> = new FormControl(null);
	familyHistoryAndPersonalHabitExcerciseSpecifyHowOften: FormControl<string | null> = new FormControl(null);
	familyHistoryAndPersonalHabitDrinking: FormControl<string | null> = new FormControl(null);
	familyHistoryAndPersonalHabitDrinkingSpecifyHowOften: FormControl<string | null> = new FormControl(null);
	familyHistoryAndPersonalHabitDrinkingPresent: FormControl<string | null> = new FormControl(null);
	familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationMonth: FormControl<number | null> = new FormControl(null);
	familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationYear: FormControl<number | null> = new FormControl(null);
	familyHistoryAndPersonalHabitSmoking: FormControl<string | null> = new FormControl(null);
	familyHistoryAndPersonalHabitSmokingSmokeAmountPerDay: FormControl<string | null> = new FormControl(null);
	familyHistoryAndPersonalHabitSmokingPresent: FormControl<string | null> = new FormControl(null);
	familyHistoryAndPersonalHabitSmokingPresentSmokeDurationMonth: FormControl<number | null> = new FormControl(null);
	familyHistoryAndPersonalHabitSmokingPresentSmokeDurationYear: FormControl<number | null> = new FormControl(null);
	contactPersonName: FormControl<string | null> = new FormControl(null);
	contactPersonRelationshipToPatient: FormControl<string | null> = new FormControl(null);
	contactPersonTel: FormControl<string | null> = new FormControl(null);
	physicalExaminationTemp: FormControl<number | null> = new FormControl(null, [Validators.required, Validators.min(35), Validators.max(40)]);
	physicalExaminationPr: FormControl<number | null> = new FormControl(null, [Validators.required, Validators.min(50), Validators.max(120)]);
	physicalExaminationRr: FormControl<number | null> = new FormControl(null, [Validators.required, Validators.min(8), Validators.max(30)]);
	physicalExaminationBpSystolic: FormControl<number | null> = new FormControl(null, [Validators.required, Validators.min(60), Validators.max(180)]);
	physicalExaminationBpDiastolic: FormControl<number | null> = new FormControl(null, [Validators.required, Validators.min(40), Validators.max(120)]);
	physicalExaminationFluidRespiration: FormControl<string | null> = new FormControl(null);
	physicalExaminationFluidHeartRate: FormControl<string | null> = new FormControl(null);
	physicalExaminationFluidHeartRateOtherDescription: FormControl<string | null> = new FormControl(null);
	physicalExaminationFluidUrine: FormControl<string | null> = new FormControl(null);
	physicalExaminationFluidUrineCharacteristic: FormControl<string | null> = new FormControl(null);
	physicalExaminationFluidUrineCharacteristicOtherDescription: FormControl<string | null> = new FormControl(null);
	physicalExaminationFluidSkinNormal: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationFluidSkinDarkGreen: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationFluidSkinPatechiae: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationFluidSkinRash: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationFluidSkinVesicle: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationFluidSkinBlister: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationFluidSkinWound: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationFluidSkinWoundDescription: FormControl<string | null> = new FormControl(null);
	physicalExaminationFluidSkinSwollen: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationFluidSkinSwollenDescription: FormControl<string | null> = new FormControl(null);
	physicalExaminationAecrotionBreathing: FormControl<string | null> = new FormControl(null);
	physicalExaminationAecrotionBreathingO2Description: FormControl<string | null> = new FormControl(null);
	physicalExaminationAecrotionTypeOfBreathingNormal: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationAecrotionTypeOfBreathingAbnormal: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationAecrotionTypeOfBreathingShallowBreathing: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationAecrotionTypeOfBreathingRapidBreathing: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationAecrotionTypeOfBreathingIntermittentApnea: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationAecrotionTypeOfBreathingFlaringNostrils: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationAecrotionTypeOfBreathingUsingAbdominalMuscelsToBreathe: FormControl<boolean | null> =
		new FormControl(null);
	physicalExaminationNutritionDigestionAndAbsorptionNormal: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationNutritionDigestionAndAbsorptionVomiting: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationNutritionDigestionAndAbsorptionAbdominalTightness: FormControl<boolean | null> = new FormControl(
		null
	);
	physicalExaminationNutritionDigestionAndAbsorptionAbdominalPain: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationNutritionDigestionAndAbsorptionNormalEtTube: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationNutritionDigestiveJuiceNormal: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationNutritionDigestiveJuiceCoffeeGround: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationNutritionDigestiveJuiceCoffeeGroundAmount: FormControl<number | null> = new FormControl(null);
	physicalExaminationNutritionDigestiveJuiceOther: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationNutritionDigestiveJuiceOtherDescription: FormControl<string | null> = new FormControl(null);
	physicalExaminationNutritionBowelMovementNormal: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationNutritionBowelMovementAbnormal: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationNutritionBowelMovementConstipation: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationNutritionBowelMovementConstipationDay: FormControl<number | null> = new FormControl(null);
	physicalExaminationNutritionBowelMovementDiarrhea: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationNutritionBowelMovementDiarrheaTimes: FormControl<number | null> = new FormControl(null);
	physicalExaminationNutritionFoodAndDrinkByDoctor: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationNutritionFoodAndDrinkSpecificByDisease: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationCommunicativeAbilityVision: FormControl<string | null> = new FormControl(null);
	physicalExaminationCommunicativeAbilityVisionAbnormalLeft: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationCommunicativeAbilityVisionAbnormalRight: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationCommunicativeAbilityHearing: FormControl<string | null> = new FormControl(null);
	physicalExaminationCommunicativeAbilityHearingAbnormalLeft: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationCommunicativeAbilityHearingAbnormalRight: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationCommunicativeAbilitySpeaking: FormControl<string | null> = new FormControl(null);
	physicalExaminationCommunicativeAbilitySpeakingAbnormalDescription: FormControl<string | null> = new FormControl(
		null
	);
	physicalExaminationCommunicativeAbilityLanguage: FormControl<string | null> = new FormControl(null);
	physicalExaminationActivityAndPsychoMentalAndEmotionNormal: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationActivityAndPsychoMentalAndEmotionDepress: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationActivityAndPsychoMentalAndEmotionAnxiety: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationActivityAndPsychoMentalAndEmotionHopeless: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationActivityAndPsychoMentalAndEmotionAggressive: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationActivityAndPsychoMentalAndEmotionAlone: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationActivityAndPsychoMentalAndEmotionFear: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationActivityAndPsychoMentalAndEmotionOther: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationActivityAndPsychoMentalAndEmotionOtherDescription: FormControl<string | null> = new FormControl(
		null
	);
	physicalExaminationActivityAndPsychoExercise: FormControl<string | null> = new FormControl(null);
	physicalExaminationActivityAndPsychoExerciseSpecifyDescription: FormControl<string | null> = new FormControl(null);
	physicalExaminationActivityAndPsychoSleep: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationActivityAndPsychoSleepHours: FormControl<number | null> = new FormControl(null);
	physicalExaminationActivityAndPsychoSleepEnough: FormControl<string | null> = new FormControl(null);
	physicalExaminationStimulationConsciousnessAlert: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationStimulationConsciousnessConfuse: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationStimulationConsciousnessDrowsiness: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationStimulationConsciousnessUnconscious: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationStimulationConsciousnessOther: FormControl<string | null> = new FormControl(null);
	physicalExaminationStimulationConsciousnessOtherDescription: FormControl<string | null> = new FormControl(null);
	physicalExaminationStimulationGlasgowComaScaleEyeOpen: FormControl<string | null> = new FormControl(null);
	physicalExaminationStimulationGlasgowComaScaleVerbalResponse: FormControl<string | null> = new FormControl(null);
	physicalExaminationStimulationGlasgowComaScaleMotorResponse: FormControl<string | null> = new FormControl(null);
	physicalExaminationStimulationMotorPowerArmAndLegNormal: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationStimulationMotorPowerArmAndLegWeakness: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationStimulationMotorPowerArmAndLegWeaknessSpecifyDescription: FormControl<string | null> =
		new FormControl(null);
	physicalExaminationStimulationMotorPowerArmAndLegBoneFracture: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationStimulationMotorPowerArmAndLegBoneFractureSpecifyDescription: FormControl<string | null> =
		new FormControl(null);
	physicalExaminationStimulationMotorPowerArmAndLegAbnormalFlexion: FormControl<boolean | null> = new FormControl(null);
	physicalExaminationStimulationMotorPowerArmAndLegAbnormalFlexionSpecifyDescription: FormControl<string | null> =
		new FormControl(null);
	physicalExaminationStimulationMotorPowerArmAndLegAbnormalExtension: FormControl<boolean | null> = new FormControl(
		null
	);
	physicalExaminationStimulationMotorPowerArmAndLegAbnormalExtensionDescription: FormControl<string | null> =
		new FormControl(null);
	physicalExaminationEvaluationPainScoreOfPatient: FormControl<string | null> = new FormControl(null);
	recordBy: FormControl<string | null> = new FormControl(null);
	recordByName: FormControl<string | null> = new FormControl(null);
	recordDate: FormControl<string | null> = new FormControl(null);

	static mapFromViewModel(viewData: IIpdAdmissionNoteInitialPatientAssessmentFormView) {
		const formData = new IpdAdmissionNoteInitialPatientAssessmentForm();

		formData.id.setValue(viewData.id);
		formData.receiveTreatmentBy.setValue(viewData.receiveTreatmentBy?.name ?? null);
		formData.receiveTreatmentByReferFromDescription.setValue(viewData.referFrom ?? null);
		formData.deliveredBy.setValue(viewData.deliveredBy?.name ?? null);
		formData.deliveredByPersonWhoDeliversThePatientDescription.setValue(viewData.personWhoDeliversThePatient ?? null);
		formData.thePersonWhoProvidesInformation.setValue(viewData.thePersonWhoProvidesInformation?.name ?? null);
		formData.thePersonWhoProvidesInformationSpecifyRelationshipDescription.setValue(
			viewData.specifyRelationship ?? null
		);
		formData.thePersonWhoProvidesInformationSpecifyRelatedPersonDescription.setValue(
			viewData.specifyRelatedPerson ?? null
		);
		formData.primaryDiagnosisParent.setValue(viewData.primaryDiagnosis?.masMedicalCodeParentId ?? null);
		formData.primaryDiagnosisChild.setValue(
			viewData.primaryDiagnosis?.masMedicalCodeChildId ? [viewData.primaryDiagnosis?.masMedicalCodeChildId] : []
		);
		formData.chiefComplaint.setValue(viewData.chiefComplaint ?? null);
		formData.presentIllness.setValue(viewData.presentIllness ?? null);
		formData.obGynPatientLmp.setValue(viewData.lastMenstrualPeriod ?? null);
		formData.obGynPatientG.setValue(viewData.gravida ?? null);
		formData.obGynPatientP.setValue(viewData.pulse ?? null);
		formData.obGynPatientMenopause.setValue(viewData.menopause ?? null);
		formData.obGynPatientProblems.setValue(viewData.problems ?? null);
		formData.pastHistoryDisease.setValue(viewData.disease?.name ?? null);
		formData.pastHistoryDiseaseUnderlyingDiseaseDescription.setValue(viewData.underlyingDisease ?? null);
		formData.pastHistoryAdmission.setValue(viewData.admission?.name ?? null);
		formData.pastHistoryAdmissionAmount.setValue(viewData.amount ?? null);
		formData.pastHistoryAdmissionDateOfLastAdmission.setValue(viewData.dateOfLastAdmission ?? null);
		formData.pastHistorySurgeryHistory.setValue(viewData.surgeryHistory?.name ?? null);
		formData.pastHistorySurgeryHistorySpecifyDescription.setValue(viewData.surgeryHistorySpecify ?? null);
		formData.pastHistoryDrugAllergy.setValue(viewData.drugAllergy?.name ?? null);
		formData.pastHistoryDrugAllergySpecifyDescription.setValue(viewData.drugAllergySpecify ?? null);
		formData.pastHistoryDrugAllergySymptonDescription.setValue(viewData.drugAllergySymptom ?? null);
		formData.pastHistoryFoodAllergy.setValue(viewData.foodAllergy?.name ?? null);
		formData.pastHistoryFoodAllergySpecifyDescription.setValue(viewData.foodAllergySpecify ?? null);
		formData.pastHistoryFoodAllergySymptonDescription.setValue(viewData.foodAllergySymptom ?? null);
		formData.familyHistoryAndPersonalHabitFamilyType.setValue(viewData.familyType?.name ?? null);
		formData.familyHistoryAndPersonalHabitFamilyTypeNumberOfFamilyMembers.setValue(
			viewData.numberOfFamilyMembers ?? null
		);
		formData.familyHistoryAndPersonalHabitExcercise.setValue(viewData.exercise?.name ?? null);
		formData.familyHistoryAndPersonalHabitExcerciseSpecifyHowOften.setValue(viewData.exerciseOften ?? null);
		formData.familyHistoryAndPersonalHabitDrinking.setValue(viewData.drinking?.name ?? null);
		formData.familyHistoryAndPersonalHabitDrinkingSpecifyHowOften.setValue(viewData.drinkingOften ?? null);
		formData.familyHistoryAndPersonalHabitDrinkingPresent.setValue(viewData.drinkingPresent?.name ?? null);
		formData.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationMonth.setValue(
			viewData.drinkingDurationM ?? null
		);
		formData.familyHistoryAndPersonalHabitDrinkingPresentDrinkDurationYear.setValue(viewData.drinkingDurationY ?? null);
		formData.familyHistoryAndPersonalHabitSmoking.setValue(viewData.smoking?.name ?? null);
		formData.familyHistoryAndPersonalHabitSmokingSmokeAmountPerDay.setValue(viewData.smokingOften ?? null);
		formData.familyHistoryAndPersonalHabitSmokingPresent.setValue(viewData.smokingPresent?.name ?? null);
		formData.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationMonth.setValue(viewData.smokingDurationM ?? null);
		formData.familyHistoryAndPersonalHabitSmokingPresentSmokeDurationYear.setValue(viewData.smokingDurationY ?? null);
		formData.contactPersonName.setValue(viewData.contactPersonName ?? null);
		formData.contactPersonRelationshipToPatient.setValue(viewData.contactPersonRelationship ?? null);
		formData.contactPersonTel.setValue(viewData.contactPersonTel ?? null);
		formData.physicalExaminationTemp.setValue(viewData.temp ?? null);
		formData.physicalExaminationPr.setValue(viewData.pulseRate ?? null);
		formData.physicalExaminationRr.setValue(viewData.respiratoryRate ?? null);
		formData.physicalExaminationBpSystolic.setValue(viewData.bloodPressureSystolic ?? null);
		formData.physicalExaminationBpDiastolic.setValue(viewData.bloodPressureDiastolic ?? null);
		formData.physicalExaminationFluidRespiration.setValue(viewData.respiration?.name ?? null);
		formData.physicalExaminationFluidHeartRate.setValue(viewData.heartRate?.name ?? null);
		formData.physicalExaminationFluidHeartRateOtherDescription.setValue(viewData.heartRateOther ?? null);
		formData.physicalExaminationFluidUrine.setValue(viewData.urine?.name ?? null);
		formData.physicalExaminationFluidUrineCharacteristic.setValue(viewData.urineCharacteristic?.name ?? null);
		formData.physicalExaminationFluidUrineCharacteristicOtherDescription.setValue(
			viewData.urineCharacteristicOther ?? null
		);
		formData.physicalExaminationFluidSkinNormal.setValue(viewData.skinNormal ?? null);
		formData.physicalExaminationFluidSkinDarkGreen.setValue(viewData.skinDarkGreen ?? null);
		formData.physicalExaminationFluidSkinPatechiae.setValue(viewData.skinPatechiae ?? null);
		formData.physicalExaminationFluidSkinRash.setValue(viewData.skinRash ?? null);
		formData.physicalExaminationFluidSkinVesicle.setValue(viewData.skinVesicle ?? null);
		formData.physicalExaminationFluidSkinBlister.setValue(viewData.skinBlister ?? null);
		formData.physicalExaminationFluidSkinWound.setValue(viewData.skinWound ?? null);
		formData.physicalExaminationFluidSkinWoundDescription.setValue(viewData.skinWoundSpecify ?? null);
		formData.physicalExaminationFluidSkinSwollen.setValue(viewData.skinSwollen ?? null);
		formData.physicalExaminationFluidSkinSwollenDescription.setValue(viewData.skinSwollenSpecify ?? null);
		formData.physicalExaminationAecrotionBreathing.setValue(viewData.breathing?.name ?? null);
		formData.physicalExaminationAecrotionBreathingO2Description.setValue(viewData.breathingO2Description ?? null);
		formData.physicalExaminationAecrotionTypeOfBreathingNormal.setValue(viewData.typeOfBreathingNormal ?? null);
		formData.physicalExaminationAecrotionTypeOfBreathingAbnormal.setValue(viewData.typeOfBreathingAbnormal ?? null);
		formData.physicalExaminationAecrotionTypeOfBreathingShallowBreathing.setValue(
			viewData.typeOfBreathingShallow ?? null
		);
		formData.physicalExaminationAecrotionTypeOfBreathingRapidBreathing.setValue(viewData.typeOfBreathingRapid ?? null);
		formData.physicalExaminationAecrotionTypeOfBreathingIntermittentApnea.setValue(
			viewData.typeOfBreathingIntermittent ?? null
		);
		formData.physicalExaminationAecrotionTypeOfBreathingFlaringNostrils.setValue(
			viewData.typeOfBreathingFlaring ?? null
		);
		formData.physicalExaminationAecrotionTypeOfBreathingUsingAbdominalMuscelsToBreathe.setValue(
			viewData.typeOfBreathingUsingAbdominal ?? null
		);
		formData.physicalExaminationNutritionDigestionAndAbsorptionNormal.setValue(
			viewData.digestionAndAbsorptionNormal ?? null
		);
		formData.physicalExaminationNutritionDigestionAndAbsorptionVomiting.setValue(
			viewData.digestionAndAbsorptionVomiting ?? null
		);
		formData.physicalExaminationNutritionDigestionAndAbsorptionAbdominalTightness.setValue(
			viewData.digestionAndAbsorptionAbdominalTightness ?? null
		);
		formData.physicalExaminationNutritionDigestionAndAbsorptionAbdominalPain.setValue(
			viewData.digestionAndAbsorptionAbdominalPain ?? null
		);
		formData.physicalExaminationNutritionDigestionAndAbsorptionNormalEtTube.setValue(
			viewData.digestionAndAbsorptionEtTube ?? null
		);
		formData.physicalExaminationNutritionDigestiveJuiceNormal.setValue(viewData.digestiveJuiceNormal ?? null);
		formData.physicalExaminationNutritionDigestiveJuiceCoffeeGround.setValue(
			viewData.digestiveJuiceCoffeeGround ?? null
		);
		formData.physicalExaminationNutritionDigestiveJuiceCoffeeGroundAmount.setValue(
			viewData.digestiveJuiceCoffeeGroundAmount ?? null
		);
		formData.physicalExaminationNutritionDigestiveJuiceOther.setValue(viewData.digestiveJuiceOther ?? null);
		formData.physicalExaminationNutritionDigestiveJuiceOtherDescription.setValue(
			viewData.digestiveJuiceOtherDescription ?? null
		);
		formData.physicalExaminationNutritionBowelMovementNormal.setValue(viewData.bowelMovementNormal ?? null);
		formData.physicalExaminationNutritionBowelMovementAbnormal.setValue(viewData.bowelMovementAbnormal ?? null);
		formData.physicalExaminationNutritionBowelMovementConstipation.setValue(viewData.bowelMovementConstipation ?? null);
		formData.physicalExaminationNutritionBowelMovementConstipationDay.setValue(
			viewData.bowelMovementConstipationDay ?? null
		);
		formData.physicalExaminationNutritionBowelMovementDiarrhea.setValue(viewData.bowelMovementDiarrhea ?? null);
		formData.physicalExaminationNutritionBowelMovementDiarrheaTimes.setValue(
			viewData.bowelMovementDiarrheaTimes ?? null
		);
		formData.physicalExaminationNutritionFoodAndDrinkByDoctor.setValue(viewData.foodAndDrinkByDoctor ?? null);
		formData.physicalExaminationNutritionFoodAndDrinkSpecificByDisease.setValue(viewData.foodAndDrinkByDisease ?? null);
		formData.physicalExaminationCommunicativeAbilityVision.setValue(viewData.vision?.name ?? null);
		formData.physicalExaminationCommunicativeAbilityVisionAbnormalLeft.setValue(viewData.visionLeft ?? null);
		formData.physicalExaminationCommunicativeAbilityVisionAbnormalRight.setValue(viewData.visionRight ?? null);
		formData.physicalExaminationCommunicativeAbilityHearing.setValue(viewData.hearing?.name ?? null);
		formData.physicalExaminationCommunicativeAbilityHearingAbnormalLeft.setValue(viewData.hearingLeft ?? null);
		formData.physicalExaminationCommunicativeAbilityHearingAbnormalRight.setValue(viewData.hearingRight ?? null);
		formData.physicalExaminationCommunicativeAbilitySpeaking.setValue(viewData.speaking?.name ?? null);
		formData.physicalExaminationCommunicativeAbilitySpeakingAbnormalDescription.setValue(
			viewData.speakingSpecify ?? null
		);
		formData.physicalExaminationCommunicativeAbilityLanguage.setValue(viewData.speakingLanguage ?? null);
		formData.physicalExaminationActivityAndPsychoMentalAndEmotionNormal.setValue(viewData.emotionNormal ?? null);
		formData.physicalExaminationActivityAndPsychoMentalAndEmotionDepress.setValue(viewData.emotionDepress ?? null);
		formData.physicalExaminationActivityAndPsychoMentalAndEmotionAnxiety.setValue(viewData.emotionAnxiety ?? null);
		formData.physicalExaminationActivityAndPsychoMentalAndEmotionHopeless.setValue(viewData.emotionHopeless ?? null);
		formData.physicalExaminationActivityAndPsychoMentalAndEmotionAggressive.setValue(
			viewData.emotionAggressive ?? null
		);
		formData.physicalExaminationActivityAndPsychoMentalAndEmotionAlone.setValue(viewData.emotionAlone ?? null);
		formData.physicalExaminationActivityAndPsychoMentalAndEmotionFear.setValue(viewData.emotionFear ?? null);
		formData.physicalExaminationActivityAndPsychoMentalAndEmotionOther.setValue(viewData.emotionOther ?? null);
		formData.physicalExaminationActivityAndPsychoMentalAndEmotionOtherDescription.setValue(
			viewData.emotionOtherDescription ?? null
		);
		formData.physicalExaminationActivityAndPsychoExercise.setValue(viewData.activityPsychoExercise?.name ?? null);
		formData.physicalExaminationActivityAndPsychoExerciseSpecifyDescription.setValue(
			viewData.activityPsychoExerciseSpecify ?? null
		);
		formData.physicalExaminationActivityAndPsychoSleep.setValue(viewData.sleep ?? null);
		formData.physicalExaminationActivityAndPsychoSleepHours.setValue(viewData.sleepHours ?? null);
		formData.physicalExaminationActivityAndPsychoSleepEnough.setValue(viewData.sleepEnough?.name ?? null);
		formData.physicalExaminationStimulationConsciousnessAlert.setValue(viewData.consciousnessAlert ?? null);
		formData.physicalExaminationStimulationConsciousnessConfuse.setValue(viewData.consciousnessConfuse ?? null);
		formData.physicalExaminationStimulationConsciousnessDrowsiness.setValue(viewData.consciousnessDrowsiness ?? null);
		formData.physicalExaminationStimulationConsciousnessUnconscious.setValue(
			viewData.consciousnessUnconsciousness ?? null
		);
		formData.physicalExaminationStimulationConsciousnessOther.setValue(viewData.consciousnessOther?.name ?? null);
		formData.physicalExaminationStimulationConsciousnessOtherDescription.setValue(
			viewData.consciousnessOtherDescription ?? null
		);
		formData.physicalExaminationStimulationGlasgowComaScaleEyeOpen.setValue(viewData.eyesOpen ?? null);
		formData.physicalExaminationStimulationGlasgowComaScaleVerbalResponse.setValue(viewData.verbalResponse ?? null);
		formData.physicalExaminationStimulationGlasgowComaScaleMotorResponse.setValue(viewData.motorResponse ?? null);
		formData.physicalExaminationStimulationMotorPowerArmAndLegNormal.setValue(viewData.motorPowerNormal ?? null);
		formData.physicalExaminationStimulationMotorPowerArmAndLegWeakness.setValue(viewData.motorPowerWeakness ?? null);
		formData.physicalExaminationStimulationMotorPowerArmAndLegWeaknessSpecifyDescription.setValue(
			viewData.motorPowerWeaknessDescription ?? null
		);
		formData.physicalExaminationStimulationMotorPowerArmAndLegBoneFracture.setValue(
			viewData.motorPowerBoneFracture ?? null
		);
		formData.physicalExaminationStimulationMotorPowerArmAndLegBoneFractureSpecifyDescription.setValue(
			viewData.motorPowerBoneFractureDescription ?? null
		);
		formData.physicalExaminationStimulationMotorPowerArmAndLegAbnormalFlexion.setValue(
			viewData.motorPowerAbnormalFlexion ?? null
		);
		formData.physicalExaminationStimulationMotorPowerArmAndLegAbnormalFlexionSpecifyDescription.setValue(
			viewData.motorPowerAbnormalFlexionDescription ?? null
		);
		formData.physicalExaminationStimulationMotorPowerArmAndLegAbnormalExtension.setValue(
			viewData.motorPowerAbnormalExtension ?? null
		);
		formData.physicalExaminationStimulationMotorPowerArmAndLegAbnormalExtensionDescription.setValue(
			viewData.motorPowerAbnormalExtensionDescription ?? null
		);
		formData.physicalExaminationEvaluationPainScoreOfPatient.setValue(viewData.score?.name ?? null);
		formData.recordBy.setValue(viewData.recordBy ?? null);
		// formData.recordByName.setValue(viewData.recordBy ?? null);
		formData.recordDate.setValue(viewData.recordDate ?? null);

		return formData;
	}
}
