import { FormGroup } from "@angular/forms";
import { IAnesthetistNotePreOperationForm } from "../forms/anesthetist-note-pre-operation.form";
import { AllFamilyHistory } from "../interfaces/http/IAnesthetistNotePreOp";
import { formatLocalDateTime } from "@shared/functions";
import { IAnesthetistVitalSign } from "../interfaces/http/IAnesthetistVitalSign";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export interface IAnesthetistNotePreOperationPayload {
	or_request_id: number | null | undefined | undefined;
	oxygen: string | null | undefined;
	oxygen_description: string | null | undefined;
	preanesthetic_assessment: string | null | undefined;
	ward_description: string | null | undefined;
	or_description: string | null | undefined;
	opd_description: string | null | undefined;
	rpx_description: string | null | undefined;
	preanesthetic_assessment_other_description: string | null | undefined;
	psychological_status: string | null | undefined;
	psychological_status_other_description: string | null | undefined;
	preoperatives_diagnosis: string | null | undefined;
	proposed_operation: string | null | undefined;
	previous_anesthesia: boolean | null | undefined;
	previous_anesthesia_description: string | null | undefined;
	complication: boolean | null | undefined;
	complication_description: string | null | undefined;
	disease: boolean | null | undefined;
	disease_dm: boolean | null | undefined;
	disease_ht: boolean | null | undefined;
	disease_ihd: boolean | null | undefined;
	disease_copd: boolean | null | undefined;
	disease_other: boolean | null | undefined;
	disease_other_description: string | null | undefined;
	family_history: boolean | null | undefined;
	current_medications: boolean | null | undefined;
	current_medications_description: string | null | undefined;
	allergy: boolean | null | undefined;
	allergy_description: string | null | undefined;
	habit: boolean | null | undefined;
	habit_alcohol: boolean | null | undefined;
	habit_smoking: boolean | null | undefined;
	habit_drugs_abuse: boolean | null | undefined;
	habit_herd: boolean | null | undefined;
	habit_herd_description: string | null | undefined;
	functional_class: string | null | undefined;
	lmp: string | null | undefined;
	contacts_len: boolean | null | undefined;
	mallampati_grade: string | null | undefined;
	thyromental_distance: boolean | null | undefined;
	mouth_opening: boolean | null | undefined;
	patency_of_near: boolean | null | undefined;
	prominent_incisor: boolean | null | undefined;
	limitation_of_head_neck: boolean | null | undefined;
	artificial_airway: string | null | undefined;
	artificial_airway_other_description: string | null | undefined;
	difficult_intubation_expected: boolean | null | undefined;
	dental: string | null | undefined;
	normal_respiratory: boolean | null | undefined;
	abnormal_respiratory_description: string | null | undefined;
	normal_cardiovascular: boolean | null | undefined;
	abnormal_cardiovascular_description: string | null | undefined;
	normal_neurologic: boolean | null | undefined;
	abnormal_neurologic_description: string | null | undefined;
	normal_eye_ent: boolean | null | undefined;
	abnormal_eye_ent_description: string | null | undefined;
	normal_gi: boolean | null | undefined;
	abnormal_gi_description: string | null | undefined;
	normal_genitourinary: boolean | null | undefined;
	abnormal_genitourinary_description: string | null | undefined;
	normal_endocrine_and_medtabolic: boolean | null | undefined;
	abnormal_endocrine_and_medtabolic_description: string | null | undefined;
	normal_skin_breast: boolean | null | undefined;
	abnormal_skin_breast_description: string | null | undefined;
	normal_immunology_and_hematology: boolean | null | undefined;
	abnormal_immunology_and_hematology_description: string | null | undefined;
	informed_consent: string | null | undefined;
	informed_consent_description: string | null | undefined;
	npo_date: string | null | undefined;
	npo_time: string | null | undefined;
	asa_physical_status: string | null | undefined;
	anesthesia_plan: string | null | undefined;
	alternative_anesthesia_discussed: string | null | undefined;
	pre_medication: string | null | undefined;
	blood_prepared: boolean | null | undefined;
	blood_prepared_value: string | null | undefined;
	blood_transfusion_accepted: boolean | null | undefined;
	plan_of_postoperative_care: string | null | undefined;
	plan_of_postoperative_care_other_description: string | null | undefined;
	plan_of_postoperative_pain_management_pca: boolean | null | undefined;
	plan_of_postoperative_pain_management_iv_analgesia: boolean | null | undefined;
	plan_of_postoperative_pain_management_oral_analgesia: boolean | null | undefined;
	plan_of_postoperative_pain_management_neuraxial_opioids: boolean | null | undefined;
	plan_of_postoperative_pain_management_other: boolean | null | undefined;
	plan_of_postoperative_pain_management_other_description: string | null | undefined;
	risk_of_anesthesia_sore_throat: boolean | null | undefined;
	risk_of_anesthesia_pruritus: boolean | null | undefined;
	risk_of_anesthesia_other: boolean | null | undefined;
	risk_of_anesthesia_other_description: string | null | undefined;
	ambulatory: string | null | undefined;
	comments: string | null | undefined;
	attending_staff: string | null | undefined;
	assessor: string | null | undefined;
	vital_sign: Array<IAnesthetistVitalSign> | null | undefined;
	all_family_history: AllFamilyHistory[] | null | undefined;
}

export class AnesthetistNotePreOperationPayload {
	static mapFromFormModel(
		orRequestId: number,
		formData: Readonly<FormGroup<IAnesthetistNotePreOperationForm>["value"]>
	) {
		const payload: IAnesthetistNotePreOperationPayload = {
			or_request_id: orRequestId,
			oxygen: formData.oxygen,
			oxygen_description: formData.oxygenDescription,
			preanesthetic_assessment: formData.preanestheticAssessment,
			ward_description: formData.preanestheticAssessmentWardDescription,
			or_description: formData.preanestheticAssessmentOrDescription,
			opd_description: formData.preanestheticAssessmentOpdDescription,
			rpx_description: formData.preanestheticAssessmentRpxDescription,
			preanesthetic_assessment_other_description: formData.preanestheticAssessmentOtherDescription,
			psychological_status: formData.psychologicalStatus,
			psychological_status_other_description: formData.psychologicalStatusOtherDescription,
			preoperatives_diagnosis: formData.preOperativesDiagnosisParent
				? JSON.stringify({
						parentId: formData.preOperativesDiagnosisParent,
						childIds: formData.preOperativesDiagnosisChild ?? []
				  })
				: null,
			proposed_operation: formData.proposedOperation,
			previous_anesthesia: formData.previousAnesthesia,
			previous_anesthesia_description: formData.previousAnesthesiaDescription,
			complication: formData.complication,
			complication_description: formData.complicationDescriptionParent
				? JSON.stringify({
						parentId: formData.complicationDescriptionParent,
						childIds: formData.complicationDescriptionChild ?? []
				  })
				: null,
			disease: formData.disease,
			disease_dm: formData.diseaseDm,
			disease_ht: formData.diseaseHt,
			disease_ihd: formData.diseaseIhd,
			disease_copd: formData.diseaseCopd,
			disease_other: formData.diseaseOther,
			disease_other_description: formData.diseaseOtherDescription,
			family_history: formData.familyHistory,
			current_medications: formData.currentMedications,
			current_medications_description: formData.currentMedicationsDescription,
			allergy: formData.allergy,
			allergy_description: formData.allergyDescription,
			habit: formData.habit,
			habit_alcohol: formData.habitAlcohol,
			habit_smoking: formData.habitSmoking,
			habit_drugs_abuse: formData.habitDrugsAbuse,
			habit_herd: formData.habitHerbSupplement,
			habit_herd_description: formData.habitHerbSupplementDescription,
			functional_class: formData.functionalClass,
			lmp: formData.lmp ? formatLocalDateTime(formData.lmp, DATE_PAYLOAD_FORMAT) : null,
			contacts_len: formData.contactLens,
			mallampati_grade: formData.mallampatiGrade,
			thyromental_distance: formData.thyromentalDistance,
			mouth_opening: formData.mouthOpening,
			patency_of_near: formData.patencyOfNears,
			prominent_incisor: formData.prominentIncisior,
			limitation_of_head_neck: formData.limitationOfHeadAndNeckMotility,
			artificial_airway: formData.artificialAirway,
			artificial_airway_other_description: formData.artificialAirwayOtherDescription,
			difficult_intubation_expected: formData.difficultIntubationExpected,
			dental: formData.dental,
			normal_respiratory: formData.systemicEvaluation?.respiratory,
			abnormal_respiratory_description: formData.systemicEvaluation?.respiratoryDescription,
			normal_cardiovascular: formData.systemicEvaluation?.cardiovascular,
			abnormal_cardiovascular_description: formData.systemicEvaluation?.cardiovascularDescription,
			normal_neurologic: formData.systemicEvaluation?.neurologic,
			abnormal_neurologic_description: formData.systemicEvaluation?.neurologicDescription,
			normal_eye_ent: formData.systemicEvaluation?.eyeEnt,
			abnormal_eye_ent_description: formData.systemicEvaluation?.eyeEntDescription,
			normal_gi: formData.systemicEvaluation?.gi,
			abnormal_gi_description: formData.systemicEvaluation?.giDescription,
			normal_genitourinary: formData.systemicEvaluation?.genitourinary,
			abnormal_genitourinary_description: formData.systemicEvaluation?.genitourinaryDescription,
			normal_endocrine_and_medtabolic: formData.systemicEvaluation?.endocrineAndMedtabolic,
			abnormal_endocrine_and_medtabolic_description: formData.systemicEvaluation?.endocrineAndMedtabolicDescription,
			normal_skin_breast: formData.systemicEvaluation?.skinAndBreast,
			abnormal_skin_breast_description: formData.systemicEvaluation?.skinAndBreastDescription,
			normal_immunology_and_hematology: formData.systemicEvaluation?.immunologyAndHematology,
			abnormal_immunology_and_hematology_description: formData.systemicEvaluation?.immunologyAndHematologyDescription,
			informed_consent: formData.informedConsent,
			informed_consent_description: formData.informedConsentDescription,
			npo_date: formData.npoDate ? formatLocalDateTime(formData.npoDate, DATE_PAYLOAD_FORMAT) : null,
			npo_time: formData.npoTime,
			asa_physical_status: formData.asaPhysicalStatus,
			anesthesia_plan: formData.anesthesiaPlan,
			alternative_anesthesia_discussed: formData.alternativeOfAnesthesiaDiscussed,
			pre_medication: formData.preMedication,
			blood_prepared: formData.bloodPrepared,
			blood_prepared_value: formData.bloodPreparedAmount,
			blood_transfusion_accepted: formData.bloodTransfusionAccepted,
			plan_of_postoperative_care: formData.planOfPostoperativeCare,
			plan_of_postoperative_care_other_description: formData.planOfPostoperativeCareOtherDescription,
			plan_of_postoperative_pain_management_pca: formData.planOfPostoperativePainManagementPca,
			plan_of_postoperative_pain_management_iv_analgesia: formData.planOfPostoperativePainManagementIvAnalgesia,
			plan_of_postoperative_pain_management_oral_analgesia: formData.planOfPostoperativePainManagementOralAnalgesia,
			plan_of_postoperative_pain_management_neuraxial_opioids:
				formData.planOfPostoperativePainManagementNeuraxialOpioids,
			plan_of_postoperative_pain_management_other: formData.planOfPostoperativePainManagementOther,
			plan_of_postoperative_pain_management_other_description:
				formData.planOfPostoperativePainManagementOtherDescription,
			risk_of_anesthesia_sore_throat: formData.riskOfAnesthesiaSoreThroat,
			risk_of_anesthesia_pruritus: formData.riskOfAnesthesiaPruritus,
			risk_of_anesthesia_other: formData.riskOfAnesthesiaOther,
			risk_of_anesthesia_other_description: formData.riskOfAnesthesiaOtherDescription,
			ambulatory: formData.ambulatory,
			comments: formData.comments,
			attending_staff: formData.attendingStaff,
			assessor: formData.assessor,
			vital_sign: formData.vitalSignData?.map(element => {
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
			}),
			all_family_history: formData.familyHistoryPastDiseases?.map((element, index) => {
				const familyHistory: AllFamilyHistory = {
					past_disease: element,
					seq: index.toString()
				};

				return familyHistory;
			})
		};

		return payload;
	}
}
