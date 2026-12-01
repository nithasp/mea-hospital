import { FormControl, FormGroup } from "@angular/forms";
import { AnesthetistNotePreOpView } from "../view/anesthetist-note-pre-operation.view";
import {
	IAnesthetistOperationVitalSignValue,
	ISystemicEvaluationInputTableForm
} from "src/app/features/restricted-features/operation/patient-list/patient-list-requests/patient-view/anesthetist-operation/shared/ui/models/forms";
import { convertJsonString } from "@shared/functions";

export interface IAnesthetistNotePreOperationForm {
	id: FormControl<number | null>;
	oxygen: FormControl<string | null>;
	oxygenDescription: FormControl<string | null>;
	preanestheticAssessment: FormControl<string | null>;
	preanestheticAssessmentWardDescription: FormControl<string | null>;
	preanestheticAssessmentOrDescription: FormControl<string | null>;
	preanestheticAssessmentOpdDescription: FormControl<string | null>;
	preanestheticAssessmentRpxDescription: FormControl<string | null>;
	preanestheticAssessmentOtherDescription: FormControl<string | null>;
	vitalSignData: FormControl<Partial<IAnesthetistOperationVitalSignValue>[] | null>;
	psychologicalStatus: FormControl<string | null>;
	psychologicalStatusOtherDescription: FormControl<string | null>;
	preOperativesDiagnosisParent: FormControl<number | null>;
	preOperativesDiagnosisChild: FormControl<number[] | null>;
	proposedOperation: FormControl<string | null>;
	previousAnesthesia: FormControl<boolean | null>;
	previousAnesthesiaDescription: FormControl<string | null>;
	complication: FormControl<boolean | null>;
	complicationDescriptionParent: FormControl<number | null>;
	complicationDescriptionChild: FormControl<number[] | null>;
	disease: FormControl<boolean | null>;
	diseaseDm: FormControl<boolean | null>;
	diseaseHt: FormControl<boolean | null>;
	diseaseIhd: FormControl<boolean | null>;
	diseaseCopd: FormControl<boolean | null>;
	diseaseOther: FormControl<boolean | null>;
	diseaseOtherDescription: FormControl<string | null>;
	familyHistory: FormControl<boolean | null>;
	familyHistoryPastDiseases: FormControl<string[] | null>;
	currentMedications: FormControl<boolean | null>;
	currentMedicationsDescription: FormControl<string | null>;
	allergy: FormControl<boolean | null>;
	allergyDescription: FormControl<string | null>;
	habit: FormControl<boolean | null>;
	habitAlcohol: FormControl<boolean | null>;
	habitSmoking: FormControl<boolean | null>;
	habitDrugsAbuse: FormControl<boolean | null>;
	habitHerbSupplement: FormControl<boolean | null>;
	habitHerbSupplementDescription: FormControl<string | null>;
	functionalClass: FormControl<string | null>;
	lmp: FormControl<string | null>;
	contactLens: FormControl<boolean | null>;
	mallampatiGrade: FormControl<string | null>;
	thyromentalDistance: FormControl<boolean | null>;
	mouthOpening: FormControl<boolean | null>;
	patencyOfNears: FormControl<boolean | null>;
	prominentIncisior: FormControl<boolean | null>;
	limitationOfHeadAndNeckMotility: FormControl<boolean | null>;
	artificialAirway: FormControl<string | null>;
	artificialAirwayOtherDescription: FormControl<string | null>;
	difficultIntubationExpected: FormControl<boolean | null>;
	dental: FormControl<string | null>;
	systemicEvaluation: FormGroup<IAnesthetistNotePreOperationSystemicEvaluationForm>;
	informedConsent: FormControl<string | null>;
	informedConsentDescription: FormControl<string | null>;
	npoDate: FormControl<string | null>;
	npoTime: FormControl<string | null>;
	asaPhysicalStatus: FormControl<string | null>;
	anesthesiaPlan: FormControl<string | null>;
	alternativeOfAnesthesiaDiscussed: FormControl<string | null>;
	preMedication: FormControl<string | null>;
	bloodPrepared: FormControl<boolean | null>;
	bloodPreparedAmount: FormControl<string | null>;
	bloodTransfusionAccepted: FormControl<boolean | null>;
	planOfPostoperativeCare: FormControl<string | null>;
	planOfPostoperativeCareOtherDescription: FormControl<string | null>;
	planOfPostoperativePainManagementPca: FormControl<boolean | null>;
	planOfPostoperativePainManagementIvAnalgesia: FormControl<boolean | null>;
	planOfPostoperativePainManagementOralAnalgesia: FormControl<boolean | null>;
	planOfPostoperativePainManagementNeuraxialOpioids: FormControl<boolean | null>;
	planOfPostoperativePainManagementOther: FormControl<boolean | null>;
	planOfPostoperativePainManagementOtherDescription: FormControl<string | null>;
	riskOfAnesthesiaSoreThroat: FormControl<boolean | null>;
	riskOfAnesthesiaPruritus: FormControl<boolean | null>;
	riskOfAnesthesiaOther: FormControl<boolean | null>;
	riskOfAnesthesiaOtherDescription: FormControl<string | null>;
	ambulatory: FormControl<string | null>;
	comments: FormControl<string | null>;
	attendingStaff: FormControl<string | null>;
	assessor: FormControl<string | null>;
}

export interface IAnesthetistNotePreOperationSystemicEvaluationForm {
	respiratory: FormControl<boolean | null>;
	respiratoryDescription: FormControl<string | null>;
	cardiovascular: FormControl<boolean | null>;
	cardiovascularDescription: FormControl<string | null>;
	neurologic: FormControl<boolean | null>;
	neurologicDescription: FormControl<string | null>;
	eyeEnt: FormControl<boolean | null>;
	eyeEntDescription: FormControl<string | null>;
	gi: FormControl<boolean | null>;
	giDescription: FormControl<string | null>;
	genitourinary: FormControl<boolean | null>;
	genitourinaryDescription: FormControl<string | null>;
	endocrineAndMedtabolic: FormControl<boolean | null>;
	endocrineAndMedtabolicDescription: FormControl<string | null>;
	skinAndBreast: FormControl<boolean | null>;
	skinAndBreastDescription: FormControl<string | null>;
	immunologyAndHematology: FormControl<boolean | null>;
	immunologyAndHematologyDescription: FormControl<string | null>;
}

export class AnesthetistNotePreOperationForm implements IAnesthetistNotePreOperationForm {
	id = new FormControl(null);
	oxygen = new FormControl(null);
	oxygenDescription = new FormControl(null);
	preanestheticAssessment = new FormControl(null);
	preanestheticAssessmentWardDescription = new FormControl(null);
	preanestheticAssessmentOrDescription = new FormControl(null);
	preanestheticAssessmentOpdDescription = new FormControl(null);
	preanestheticAssessmentRpxDescription = new FormControl(null);
	preanestheticAssessmentOtherDescription = new FormControl(null);
	vitalSignData: FormControl<Partial<IAnesthetistOperationVitalSignValue>[] | null> = new FormControl([]);
	psychologicalStatus = new FormControl(null);
	psychologicalStatusOtherDescription = new FormControl(null);
	preOperativesDiagnosisParent: FormControl<number | null> = new FormControl(null);
	preOperativesDiagnosisChild: FormControl<number[] | null> = new FormControl(null);
	proposedOperation = new FormControl(null);
	previousAnesthesia = new FormControl(null);
	previousAnesthesiaDescription = new FormControl(null);
	complication = new FormControl(null);
	complicationDescriptionParent: FormControl<number | null> = new FormControl(null);
	complicationDescriptionChild: FormControl<number[] | null> = new FormControl(null);
	disease = new FormControl(null);
	diseaseDm = new FormControl(null);
	diseaseHt = new FormControl(null);
	diseaseIhd = new FormControl(null);
	diseaseCopd = new FormControl(null);
	diseaseOther = new FormControl(null);
	diseaseOtherDescription = new FormControl(null);
	familyHistory = new FormControl(null);
	familyHistoryPastDiseases = new FormControl<string[]>([]);
	currentMedications = new FormControl(null);
	currentMedicationsDescription = new FormControl(null);
	allergy = new FormControl(null);
	allergyDescription = new FormControl(null);
	habit = new FormControl(null);
	habitAlcohol = new FormControl(null);
	habitSmoking = new FormControl(null);
	habitDrugsAbuse = new FormControl(null);
	habitHerbSupplement = new FormControl(null);
	habitHerbSupplementDescription = new FormControl(null);
	functionalClass = new FormControl(null);
	lmp: FormControl<string | null> = new FormControl(null);
	contactLens = new FormControl(null);
	mallampatiGrade = new FormControl(null);
	thyromentalDistance = new FormControl(null);
	mouthOpening = new FormControl(null);
	patencyOfNears = new FormControl(null);
	prominentIncisior = new FormControl(null);
	limitationOfHeadAndNeckMotility = new FormControl(null);
	artificialAirway = new FormControl(null);
	artificialAirwayOtherDescription = new FormControl(null);
	difficultIntubationExpected = new FormControl(null);
	dental = new FormControl(null);
	systemicEvaluation = new FormGroup<IAnesthetistNotePreOperationSystemicEvaluationForm>({
		respiratory: new FormControl(null),
		respiratoryDescription: new FormControl(null),
		cardiovascular: new FormControl(null),
		cardiovascularDescription: new FormControl(null),
		neurologic: new FormControl(null),
		neurologicDescription: new FormControl(null),
		eyeEnt: new FormControl(null),
		eyeEntDescription: new FormControl(null),
		gi: new FormControl(null),
		giDescription: new FormControl(null),
		genitourinary: new FormControl(null),
		genitourinaryDescription: new FormControl(null),
		endocrineAndMedtabolic: new FormControl(null),
		endocrineAndMedtabolicDescription: new FormControl(null),
		skinAndBreast: new FormControl(null),
		skinAndBreastDescription: new FormControl(null),
		immunologyAndHematology: new FormControl(null),
		immunologyAndHematologyDescription: new FormControl(null)
	});
	informedConsent = new FormControl(null);
	informedConsentDescription = new FormControl(null);
	npoDate = new FormControl(null);
	npoTime: FormControl<string | null> = new FormControl(null);
	asaPhysicalStatus = new FormControl(null);
	anesthesiaPlan = new FormControl(null);
	alternativeOfAnesthesiaDiscussed = new FormControl(null);
	preMedication = new FormControl(null);
	bloodPrepared = new FormControl(null);
	bloodPreparedAmount = new FormControl(null);
	bloodTransfusionAccepted = new FormControl(null);
	planOfPostoperativeCare = new FormControl(null);
	planOfPostoperativeCareOtherDescription = new FormControl(null);
	planOfPostoperativePainManagementPca: FormControl<boolean | null> = new FormControl(null);
	planOfPostoperativePainManagementIvAnalgesia: FormControl<boolean | null> = new FormControl(null);
	planOfPostoperativePainManagementOralAnalgesia: FormControl<boolean | null> = new FormControl(null);
	planOfPostoperativePainManagementNeuraxialOpioids: FormControl<boolean | null> = new FormControl(null);
	planOfPostoperativePainManagementOther: FormControl<boolean | null> = new FormControl(null);
	planOfPostoperativePainManagementOtherDescription: FormControl<string | null> = new FormControl(null);
	riskOfAnesthesiaSoreThroat: FormControl<boolean | null> = new FormControl(null);
	riskOfAnesthesiaPruritus: FormControl<boolean | null> = new FormControl(null);
	riskOfAnesthesiaOther: FormControl<boolean | null> = new FormControl(null);
	riskOfAnesthesiaOtherDescription = new FormControl(null);
	ambulatory = new FormControl(null);
	comments = new FormControl(null);
	attendingStaff = new FormControl(null);
	assessor = new FormControl(null);

	static mapFromViewModel(viewData: AnesthetistNotePreOpView): AnesthetistNotePreOperationForm {
		const formData = new AnesthetistNotePreOperationForm();

		const preOperativesDiagnosis = convertJsonString(viewData.preoperativesDiagnosis);
		const complicationDescription = convertJsonString(viewData.complicationDescription);

		formData.id = new FormControl(viewData.id);
		formData.oxygen = new FormControl(viewData.oxygen);
		formData.oxygenDescription = new FormControl(viewData.oxygenDescription);
		formData.preanestheticAssessment = new FormControl(viewData.preanestheticAssessment);
		formData.preanestheticAssessmentWardDescription = new FormControl(viewData.wardDescription);
		formData.preanestheticAssessmentOrDescription = new FormControl(viewData.orDescription);
		formData.preanestheticAssessmentOpdDescription = new FormControl(viewData.opdDescription);
		formData.preanestheticAssessmentRpxDescription = new FormControl(viewData.rpxDescription);
		formData.preanestheticAssessmentOtherDescription = new FormControl(
			viewData.preanestheticAssessmentOtherDescription
		);
		formData.psychologicalStatus = new FormControl(viewData.psychologicalStatus);
		formData.psychologicalStatusOtherDescription = new FormControl(viewData.psychologicalStatusOtherDescription);
		formData.preOperativesDiagnosisParent.setValue(preOperativesDiagnosis?.parentId);
		formData.preOperativesDiagnosisChild.setValue(preOperativesDiagnosis?.childIds ?? []);
		formData.proposedOperation = new FormControl(viewData.proposedOperation);
		formData.previousAnesthesia = new FormControl(viewData.previousAnesthesia);
		formData.previousAnesthesiaDescription = new FormControl(viewData.previousAnesthesiaDescription);
		formData.complication = new FormControl(viewData.complication);
		formData.complicationDescriptionParent.setValue(complicationDescription?.parentId);
		formData.complicationDescriptionChild.setValue(complicationDescription?.childIds ?? []);
		formData.disease = new FormControl(viewData.disease);
		formData.diseaseDm = new FormControl(viewData.diseaseDm);
		formData.diseaseHt = new FormControl(viewData.diseaseHt);
		formData.diseaseIhd = new FormControl(viewData.diseaseIhd);
		formData.diseaseCopd = new FormControl(viewData.diseaseCopd);
		formData.diseaseOther = new FormControl(viewData.diseaseOther);
		formData.diseaseOtherDescription = new FormControl(viewData.diseaseOtherDescription);
		formData.familyHistory = new FormControl(viewData.familyHistory);
		formData.familyHistoryPastDiseases = new FormControl(
			viewData.anesthetistFamilyHistories.map(element => element.pastDisease)
		);
		formData.currentMedications = new FormControl(viewData.currentMedications);
		formData.currentMedicationsDescription = new FormControl(viewData.currentMedicationsDescription);
		formData.allergy = new FormControl(viewData.allergy);
		formData.allergyDescription = new FormControl(viewData.allergyDescription);
		formData.habit = new FormControl(viewData.habit);
		formData.habitAlcohol = new FormControl(viewData.habitAlcohol);
		formData.habitSmoking = new FormControl(viewData.habitSmoking);
		formData.habitDrugsAbuse = new FormControl(viewData.habitDrugsAbuse);
		formData.habitHerbSupplement = new FormControl(viewData.habitHerd);
		formData.habitHerbSupplementDescription = new FormControl(viewData.habitHerdDescription);
		formData.functionalClass = new FormControl(viewData.functionalClass);
		formData.lmp = new FormControl(viewData.lmp);
		formData.contactLens = new FormControl(viewData.contactsLen);
		formData.mallampatiGrade = new FormControl(viewData.mallampatiGrade);
		formData.thyromentalDistance = new FormControl(viewData.thyromentalDistance);
		formData.mouthOpening = new FormControl(viewData.mouthOpening);
		formData.patencyOfNears = new FormControl(viewData.patencyOfNear);
		formData.prominentIncisior = new FormControl(viewData.prominentIncisor);
		formData.limitationOfHeadAndNeckMotility = new FormControl(viewData.limitationOfHeadNeck);
		formData.artificialAirway = new FormControl(viewData.artificialAirway);
		formData.artificialAirwayOtherDescription = new FormControl(viewData.artificialAirwayOtherDescription);
		formData.difficultIntubationExpected = new FormControl(viewData.difficultIntubationExpected);
		formData.dental = new FormControl(viewData.dental);
		formData.systemicEvaluation.controls.respiratory = new FormControl(viewData.normalRespiratory);
		formData.systemicEvaluation.controls.respiratoryDescription = new FormControl(
			viewData.abnormalRespiratoryDescription
		);
		formData.systemicEvaluation.controls.cardiovascular = new FormControl(viewData.normalCardiovascular);
		formData.systemicEvaluation.controls.cardiovascularDescription = new FormControl(
			viewData.abnormalCardiovascularDescription
		);
		formData.systemicEvaluation.controls.neurologic = new FormControl(viewData.normalNeurologic);
		formData.systemicEvaluation.controls.neurologicDescription = new FormControl(
			viewData.abnormalNeurologicDescription
		);
		formData.systemicEvaluation.controls.eyeEnt = new FormControl(viewData.normalEyeEnt);
		formData.systemicEvaluation.controls.eyeEntDescription = new FormControl(viewData.abnormalEyeEntDescription);
		formData.systemicEvaluation.controls.gi = new FormControl(viewData.normalGi);
		formData.systemicEvaluation.controls.giDescription = new FormControl(viewData.abnormalGiDescription);
		formData.systemicEvaluation.controls.genitourinary = new FormControl(viewData.normalGenitourinary);
		formData.systemicEvaluation.controls.genitourinaryDescription = new FormControl(
			viewData.abnormalGenitourinaryDescription
		);
		formData.systemicEvaluation.controls.endocrineAndMedtabolic = new FormControl(
			viewData.normalEndocrineAndMedtabolic
		);
		formData.systemicEvaluation.controls.endocrineAndMedtabolicDescription = new FormControl(
			viewData.abnormalEndocrineAndMedtabolicDescription
		);
		formData.systemicEvaluation.controls.skinAndBreast = new FormControl(viewData.normalSkinBreast);
		formData.systemicEvaluation.controls.skinAndBreastDescription = new FormControl(
			viewData.abnormalSkinBreastDescription
		);
		formData.systemicEvaluation.controls.immunologyAndHematology = new FormControl(
			viewData.normalImmunologyAndHematology
		);
		formData.systemicEvaluation.controls.immunologyAndHematologyDescription = new FormControl(
			viewData.abnormalImmunologyAndHematologyDescription
		);
		formData.informedConsent = new FormControl(viewData.informedConsent);
		formData.informedConsentDescription = new FormControl(viewData.informedConsentDescription);
		formData.npoDate = new FormControl(viewData.npoDate);
		formData.npoTime = new FormControl(viewData.npoTime ? viewData.npoTime.slice(0, 5) : null);
		formData.asaPhysicalStatus = new FormControl(viewData.asaPhysicalStatus);
		formData.anesthesiaPlan = new FormControl(viewData.anesthesiaPlan);
		formData.alternativeOfAnesthesiaDiscussed = new FormControl(viewData.alternativeAnesthesiaDiscussed);
		formData.preMedication = new FormControl(viewData.preMedication);
		formData.bloodPrepared = new FormControl(viewData.bloodPrepared);
		formData.bloodPreparedAmount = new FormControl(viewData.bloodPreparedValue);
		formData.bloodTransfusionAccepted = new FormControl(viewData.bloodTransfusionAccepted);
		formData.planOfPostoperativeCare = new FormControl(viewData.planOfPostoperativeCare);
		formData.planOfPostoperativeCareOtherDescription = new FormControl(
			viewData.planOfPostoperativeCareOtherDescription
		);
		formData.planOfPostoperativePainManagementPca = new FormControl(viewData.planOfPostoperativePainManagementPca);
		formData.planOfPostoperativePainManagementIvAnalgesia = new FormControl(
			viewData.planOfPostoperativePainManagementIvAnalgesia
		);
		formData.planOfPostoperativePainManagementOralAnalgesia = new FormControl(
			viewData.planOfPostoperativePainManagementOralAnalgesia
		);
		formData.planOfPostoperativePainManagementNeuraxialOpioids = new FormControl(
			viewData.planOfPostoperativePainManagementNeuraxialOpioids
		);
		formData.planOfPostoperativePainManagementOther = new FormControl(viewData.planOfPostoperativePainManagementOther);
		formData.planOfPostoperativePainManagementOtherDescription = new FormControl(
			viewData.planOfPostoperativePainManagementOtherDescription
		);
		formData.riskOfAnesthesiaSoreThroat = new FormControl(viewData.riskOfAnesthesiaSoreThroat);
		formData.riskOfAnesthesiaPruritus = new FormControl(viewData.riskOfAnesthesiaPruritus);
		formData.riskOfAnesthesiaOther = new FormControl(viewData.riskOfAnesthesiaOther);
		formData.riskOfAnesthesiaOtherDescription = new FormControl(viewData.riskOfAnesthesiaOtherDescription);
		formData.ambulatory = new FormControl(viewData.ambulatory);
		formData.comments = new FormControl(viewData.comments);
		formData.attendingStaff = new FormControl(viewData.attendingStaff);
		formData.assessor = new FormControl(viewData.assessor);
		// formData.orRequestId = new FormControl(viewData.orRequestId);
		// formData.createdAt = new FormControl(viewData.createdAt);
		// formData.createdBy = new FormControl(viewData.createdBy);
		// formData.updatedAt = new FormControl(viewData.updatedAt);
		// formData.updatedBy = new FormControl(viewData.updatedBy);
		// formData.deletedAt = new FormControl(viewData.deletedAt);
		// formData.deletedBy = new FormControl(viewData.deletedBy);
		formData.vitalSignData = new FormControl(
			viewData.vitalSign.map(element => {
				const newElement: Partial<IAnesthetistOperationVitalSignValue> = {
					vitalSignId: element.id,
					dateTime: element.dateTime,
					time: element.vitalSignTime ? element.vitalSignTime?.slice(0, 5) : null,
					systolic: Number(element.bp),
					pulseRate: Number(element.pr),
					temperature: Number(element.temp),
					respiratoryRate: Number(element.rr),
					o2Sat: Number(element.o2Sat),
					spo2: Number(element.spo2),
					note: element.note,
					customFields: element.customFields
				};

				return newElement;
			})
		);

		return formData;
	}

	static mapFromSystemicInputTable(value: FormGroup<ISystemicEvaluationInputTableForm>["value"]) {
		const systemicEvaluationValue: FormGroup<IAnesthetistNotePreOperationSystemicEvaluationForm>["value"] = {
			respiratory: value.respiratoryStatus,
			respiratoryDescription: value.respiratoryAbnormalDescription,
			cardiovascular: value.cardiovascularStatus,
			cardiovascularDescription: value.cardiovascularDescriptionAbnormalDescription,
			neurologic: value.neurologicStatus,
			neurologicDescription: value.neurologicAbnormalDescription,
			eyeEnt: value.eyeEntStatus,
			eyeEntDescription: value.eyeEntAbnormalDescription,
			gi: value.giStatus,
			giDescription: value.giAbnormalDescription,
			genitourinary: value.genitourinaryStatus,
			genitourinaryDescription: value.genitourinaryAbnormalDescription,
			endocrineAndMedtabolic: value.endocrineAndMedtabolicStatus,
			endocrineAndMedtabolicDescription: value.endocrineAndMedtabolicAbnormalDescription,
			skinAndBreast: value.skinAndBreastStatus,
			skinAndBreastDescription: value.skinAndBreastAbnormalDescription,
			immunologyAndHematology: value.immunologyAndHematologyStatus,
			immunologyAndHematologyDescription: value.immunologyAndHematologyAbnormalDescription
		};

		return systemicEvaluationValue;
	}
}
