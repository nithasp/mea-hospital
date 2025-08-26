import { FormArray, FormControl, FormGroup } from "@angular/forms";
import {
	IAnesthetistOperationVitalSignValue,
	IMonitoringInputTableForm
} from "src/app/features/restricted-features/operation/patient-list/patient-list-requests/patient-view/anesthetist-operation/shared/ui/models/forms";
import { AnesthetistNotePostOpView } from "../view/anesthetist-note-post-operation.view";
import { convertJsonString } from "@shared/functions";
import { AnesthetistRecoveryScoreFirstBasicFormModel } from "./anesthetist-recovery-score-first.form";
import { AnesthetistRecoveryScoreSecondBasicFormModel } from "./anesthetist-recovery-score-second.form";
import { AnesthetistRecoveryRemarkBasicFormModel } from "./anesthetist-recovery-remark.form";

export interface IAnesthetistNotePostOperationForm {
	id: FormControl<number | null>;
	postOperativesDiagnosisParent: FormControl<number | null>;
	postOperativesDiagnosisChild: FormControl<number[] | null>;
	performOperation: FormControl<string | null>;
	asaPhysicalStatus: FormControl<string | null>;
	breathingStatus: FormControl<string | null>;
	noneAirway: FormControl<boolean | null>;
	oralAirway: FormControl<boolean | null>;
	nasalAirway: FormControl<boolean | null>;
	trachTubeAirway: FormControl<boolean | null>;
	endotrachealTubeAirway: FormControl<boolean | null>;
	typeOfAnesthesia: FormControl<string | null>;
	gaInhalation: FormControl<boolean | null>;
	gaInhalationUnderMask: FormControl<boolean | null>;
	gaInhalationLma: FormControl<boolean | null>;
	gaInhalationEndotracheal: FormControl<boolean | null>;
	gaTiva: FormControl<boolean | null>;
	gaIntramuscular: FormControl<boolean | null>;
	raSpinalBlock: FormControl<boolean | null>;
	raEpiduralBlock: FormControl<boolean | null>;
	raEpiduralBlockThoracic: FormControl<boolean | null>;
	raEpiduralBlockLumbar: FormControl<boolean | null>;
	raEpiduralBlockCervical: FormControl<boolean | null>;
	raBrachialPlexusBlock: FormControl<boolean | null>;
	raIntravenousRegionalBlock: FormControl<boolean | null>;
	raApproach: FormControl<string | null>;
	raSite: FormControl<string | null>;
	raAgent: FormControl<string | null>;
	raNeedleSize: FormControl<number | null>;
	raNeedleBevel: FormControl<string | null>;
	raNeedleDepth: FormControl<number | null>;
	raCatheterSize: FormControl<number | null>;
	raCatheterType: FormControl<string | null>;
	raCatheterDepth: FormControl<number | null>;
	raAttempt: FormControl<string | null>;
	raClearity: FormControl<string | null>;
	raAnalgesicLevel: FormControl<string | null>;
	combinedGaRaPlanned: FormControl<boolean | null>;
	combinedGaRaFailled: FormControl<boolean | null>;
	combinedGaRaInadequateRa: FormControl<boolean | null>;
	raTypeOfAnesthesiaOtherDescription: FormControl<string | null>;
	anesthetistAgents: FormControl<string | null>;
	intraOperativeIntakeAndOutputFluid: FormControl<number | null>;
	intraOperativeIntakeAndOutputBlood: FormControl<number | null>;
	intraOperativeIntakeAndOutputBloodLoss: FormControl<number | null>;
	intraOperativeIntakeAndOutputDrain: FormControl<number | null>;
	intraOperativeIntakeAndOutputUrine: FormControl<number | null>;
	remarksAdverseEvents: FormControl<string | null>;
	nursingCareObserverRrAndVs: FormControl<boolean | null>;
	nursingCareFallPrevention: FormControl<boolean | null>;
	nursingCarePainAssessment: FormControl<boolean | null>;
	nursingCarePespiratoryCare: FormControl<boolean | null>;
	nursingCareKeepWarm: FormControl<boolean | null>;
	nursingCarePositionManagement: FormControl<boolean | null>;
	nursingCareOthers: FormControl<boolean | null>;
	nursingCareOthersDescription: FormControl<string | null>;
	monitorsNibp: FormControl<boolean | null>;
	monitorsUrine: FormControl<boolean | null>;
	monitorsEcg: FormControl<boolean | null>;
	monitorsSpo2: FormControl<boolean | null>;
	monitorsTemp: FormControl<boolean | null>;
	monitorsOthers: FormControl<boolean | null>;
	monitorsOthersDescription: FormControl<string | null>;
	medication: FormControl<string | null>;
	postAnesthesiaVisitType: FormControl<string | null>;
	postAnesthesiaVisitComplicationsParent: FormControl<number | null>;
	postAnesthesiaVisitComplicationsChild: FormControl<number[] | null>;
	postAnesthesiaVisitDate: FormControl<string | null>;
	postAnesthesiaVisitTime: FormControl<string | null>;
	postAnesthesiaVisitCode: FormControl<string | null>;
	vitalSignData: FormControl<Partial<IAnesthetistOperationVitalSignValue>[] | null>;
	intakeMonitoringData: FormControl<FormGroup<IMonitoringInputTableForm>["value"] | null>;
	outputMonitoringData: FormControl<FormGroup<IMonitoringInputTableForm>["value"] | null>;
	postAnestheticRecoveryScorePhysical: FormControl<
		FormArray<FormGroup<AnesthetistRecoveryScoreFirstBasicFormModel>>["value"]
	>;
	postAnestheticRecoveryScoreDischarge: FormControl<
		FormArray<FormGroup<AnesthetistRecoveryScoreSecondBasicFormModel>>["value"]
	>;
	problemRemarks: FormControl<FormArray<FormGroup<AnesthetistRecoveryRemarkBasicFormModel>>["value"]>;
}

export class AnesthetistNotePostOperationForm implements IAnesthetistNotePostOperationForm {
	id: FormControl<number | null> = new FormControl(null);
	postOperativesDiagnosisParent: FormControl<number | null> = new FormControl(null);
	postOperativesDiagnosisChild: FormControl<number[] | null> = new FormControl(null);
	performOperation: FormControl<string | null> = new FormControl(null);
	asaPhysicalStatus: FormControl<string | null> = new FormControl(null);
	breathingStatus: FormControl<string | null> = new FormControl(null);
	noneAirway: FormControl<boolean | null> = new FormControl(null);
	oralAirway: FormControl<boolean | null> = new FormControl(null);
	nasalAirway: FormControl<boolean | null> = new FormControl(null);
	trachTubeAirway: FormControl<boolean | null> = new FormControl(null);
	endotrachealTubeAirway: FormControl<boolean | null> = new FormControl(null);
	typeOfAnesthesia: FormControl<string | null> = new FormControl(null);
	gaInhalation: FormControl<boolean | null> = new FormControl(null);
	gaInhalationUnderMask: FormControl<boolean | null> = new FormControl(null);
	gaInhalationLma: FormControl<boolean | null> = new FormControl(null);
	gaInhalationEndotracheal: FormControl<boolean | null> = new FormControl(null);
	gaTiva: FormControl<boolean | null> = new FormControl(null);
	gaIntramuscular: FormControl<boolean | null> = new FormControl(null);
	raSpinalBlock: FormControl<boolean | null> = new FormControl(null);
	raEpiduralBlock: FormControl<boolean | null> = new FormControl(null);
	raEpiduralBlockThoracic: FormControl<boolean | null> = new FormControl(null);
	raEpiduralBlockLumbar: FormControl<boolean | null> = new FormControl(null);
	raEpiduralBlockCervical: FormControl<boolean | null> = new FormControl(null);
	raBrachialPlexusBlock: FormControl<boolean | null> = new FormControl(null);
	raIntravenousRegionalBlock: FormControl<boolean | null> = new FormControl(null);
	raApproach: FormControl<string | null> = new FormControl(null);
	raSite: FormControl<string | null> = new FormControl(null);
	raAgent: FormControl<string | null> = new FormControl(null);
	raNeedleSize: FormControl<number | null> = new FormControl(null);
	raNeedleBevel: FormControl<string | null> = new FormControl(null);
	raNeedleDepth: FormControl<number | null> = new FormControl(null);
	raCatheterSize: FormControl<number | null> = new FormControl(null);
	raCatheterType: FormControl<string | null> = new FormControl(null);
	raCatheterDepth: FormControl<number | null> = new FormControl(null);
	raAttempt: FormControl<string | null> = new FormControl(null);
	raClearity: FormControl<string | null> = new FormControl(null);
	raAnalgesicLevel: FormControl<string | null> = new FormControl(null);
	combinedGaRaPlanned: FormControl<boolean | null> = new FormControl(null);
	combinedGaRaFailled: FormControl<boolean | null> = new FormControl(null);
	combinedGaRaInadequateRa: FormControl<boolean | null> = new FormControl(null);
	raTypeOfAnesthesiaOtherDescription: FormControl<string | null> = new FormControl(null);
	anesthetistAgents: FormControl<string | null> = new FormControl(null);
	intraOperativeIntakeAndOutputFluid: FormControl<number | null> = new FormControl(null);
	intraOperativeIntakeAndOutputBlood: FormControl<number | null> = new FormControl(null);
	intraOperativeIntakeAndOutputBloodLoss: FormControl<number | null> = new FormControl(null);
	intraOperativeIntakeAndOutputDrain: FormControl<number | null> = new FormControl(null);
	intraOperativeIntakeAndOutputUrine: FormControl<number | null> = new FormControl(null);
	remarksAdverseEvents: FormControl<string | null> = new FormControl(null);
	nursingCareObserverRrAndVs: FormControl<boolean | null> = new FormControl(null);
	nursingCareFallPrevention: FormControl<boolean | null> = new FormControl(null);
	nursingCarePainAssessment: FormControl<boolean | null> = new FormControl(null);
	nursingCarePespiratoryCare: FormControl<boolean | null> = new FormControl(null);
	nursingCareKeepWarm: FormControl<boolean | null> = new FormControl(null);
	nursingCarePositionManagement: FormControl<boolean | null> = new FormControl(null);
	nursingCareOthers: FormControl<boolean | null> = new FormControl(null);
	nursingCareOthersDescription: FormControl<string | null> = new FormControl(null);
	monitorsNibp: FormControl<boolean | null> = new FormControl(null);
	monitorsUrine: FormControl<boolean | null> = new FormControl(null);
	monitorsEcg: FormControl<boolean | null> = new FormControl(null);
	monitorsSpo2: FormControl<boolean | null> = new FormControl(null);
	monitorsTemp: FormControl<boolean | null> = new FormControl(null);
	monitorsOthers: FormControl<boolean | null> = new FormControl(null);
	monitorsOthersDescription: FormControl<string | null> = new FormControl(null);
	medication: FormControl<string | null> = new FormControl(null);
	postAnesthesiaVisitType: FormControl<string | null> = new FormControl(null);
	postAnesthesiaVisitComplicationsParent: FormControl<number | null> = new FormControl(null);
	postAnesthesiaVisitComplicationsChild: FormControl<number[] | null> = new FormControl(null);
	postAnesthesiaVisitDate: FormControl<string | null> = new FormControl(null);
	postAnesthesiaVisitTime: FormControl<string | null> = new FormControl(null);
	postAnesthesiaVisitCode: FormControl<string | null> = new FormControl(null);
	vitalSignData: FormControl<Partial<IAnesthetistOperationVitalSignValue>[] | null> = new FormControl([]);
	intakeMonitoringData: FormControl<FormGroup<IMonitoringInputTableForm>["value"] | null> = new FormControl(null);
	outputMonitoringData: FormControl<FormGroup<IMonitoringInputTableForm>["value"] | null> = new FormControl(null);
	postAnestheticRecoveryScorePhysical: FormControl<any> = new FormControl(null);
	postAnestheticRecoveryScoreDischarge: FormControl<any> = new FormControl(null);
	problemRemarks: FormControl<any> = new FormControl(null);

	static mapFromViewModel(viewData: AnesthetistNotePostOpView): AnesthetistNotePostOperationForm {
		const formData = new AnesthetistNotePostOperationForm();

		const postOperativesDiagnosis = convertJsonString(viewData.postopDiagnosis);
		const postAnesthesiaVisitComplications = convertJsonString(viewData.complications);

		formData.id.setValue(viewData.id);
		formData.postOperativesDiagnosisParent.setValue(postOperativesDiagnosis?.parentId);
		formData.postOperativesDiagnosisChild.setValue(postOperativesDiagnosis?.childIds ?? []);
		formData.performOperation.setValue(viewData.performOperation);
		formData.asaPhysicalStatus.setValue(viewData.asaPhysicalStatus);
		formData.breathingStatus.setValue(viewData.breathingStatus);
		formData.noneAirway.setValue(viewData.airwayNone);
		formData.oralAirway.setValue(viewData.airwayOralAirway);
		formData.nasalAirway.setValue(viewData.airwayNasalAirway);
		formData.trachTubeAirway.setValue(viewData.airwayTrachTube);
		formData.endotrachealTubeAirway.setValue(viewData.airwayEndotrachealTube);
		formData.typeOfAnesthesia.setValue(viewData.typeOfAnesthesia);
		formData.gaInhalation.setValue(viewData.gaInhalation);
		formData.gaInhalationUnderMask.setValue(viewData.gaInhalationUnderMask);
		formData.gaInhalationLma.setValue(viewData.gaInhalationLma);
		formData.gaInhalationEndotracheal.setValue(viewData.gaInhalationEndotracheal);
		formData.gaTiva.setValue(viewData.gaTiva);
		formData.gaIntramuscular.setValue(viewData.gaIntramuscular);
		formData.raSpinalBlock.setValue(viewData.raSpinalBlock);
		formData.raEpiduralBlock.setValue(viewData.raEpiduralBlock);
		formData.raEpiduralBlockThoracic.setValue(viewData.raEpiduralBlockTthoracic);
		formData.raEpiduralBlockLumbar.setValue(viewData.raEpiduralBlockLlumbar);
		formData.raEpiduralBlockCervical.setValue(viewData.raEpiduralBlockCcervical);
		formData.raBrachialPlexusBlock.setValue(viewData.raBrachialPlexusBlock);
		formData.raIntravenousRegionalBlock.setValue(viewData.raIntravenouseRegionalBlock);
		formData.raApproach.setValue(viewData.raApproach);
		formData.raSite.setValue(viewData.raSite);
		formData.raAgent.setValue(viewData.raAgent);
		formData.raNeedleSize.setValue(viewData.raNeedleSize ? Number(viewData.raNeedleSize?.replace("G", "")) : null);
		formData.raNeedleBevel.setValue(viewData.raNeedleBevel);
		formData.raNeedleDepth.setValue(viewData.raNeedleDepth ? Number(viewData.raNeedleDepth?.replace("CM", "")) : null);
		formData.raCatheterSize.setValue(
			viewData.raCatheterSize ? Number(viewData.raCatheterSize?.replace("G", "")) : null
		);
		formData.raCatheterType.setValue(viewData.raCatheterType);
		formData.raCatheterDepth.setValue(
			viewData.raCatheterDepth ? Number(viewData.raCatheterDepth?.replace("CM", "")) : null
		);
		formData.raAttempt.setValue(viewData.raAttempt);
		formData.raClearity.setValue(viewData.raCfs);
		formData.raAnalgesicLevel.setValue(viewData.raAnalgesic);
		formData.combinedGaRaPlanned.setValue(viewData.combinedGaRaPlanned);
		formData.combinedGaRaFailled.setValue(viewData.combinedGaRaFilled);
		formData.combinedGaRaInadequateRa.setValue(viewData.combinedGaRaInadequateRa);
		formData.raTypeOfAnesthesiaOtherDescription.setValue(viewData.typeOfAnesthesiaOtherDescription);
		formData.anesthetistAgents.setValue(viewData.anesthetistAgents);
		formData.intraOperativeIntakeAndOutputFluid.setValue(viewData.fluid);
		formData.intraOperativeIntakeAndOutputBlood.setValue(viewData.blood);
		formData.intraOperativeIntakeAndOutputBloodLoss.setValue(viewData.bloodLoss);
		formData.intraOperativeIntakeAndOutputDrain.setValue(viewData.drain);
		formData.intraOperativeIntakeAndOutputUrine.setValue(viewData.urine);
		formData.remarksAdverseEvents.setValue(viewData.remarksAdverseEvents);
		formData.nursingCareObserverRrAndVs.setValue(viewData.nursingCareObserverRrandVs);
		formData.nursingCareFallPrevention.setValue(viewData.nursingCareFallPrevention);
		formData.nursingCarePainAssessment.setValue(viewData.nursingCarePainAssessment);
		formData.nursingCarePespiratoryCare.setValue(viewData.nursingCarePespiratoryCare);
		formData.nursingCareKeepWarm.setValue(viewData.nursingCareKeepWarm);
		formData.nursingCarePositionManagement.setValue(viewData.nursingCarePositionManagement);
		formData.nursingCareOthers.setValue(viewData.nursingCareOthers);
		formData.nursingCareOthersDescription.setValue(viewData.nursingCareOthersDescription);
		formData.monitorsNibp.setValue(viewData.monitorsNibp);
		formData.monitorsUrine.setValue(viewData.monitorsUrine);
		formData.monitorsEcg.setValue(viewData.monitorsEcg);
		formData.monitorsSpo2.setValue(viewData.monitorsSpo2);
		formData.monitorsTemp.setValue(viewData.monitorsTemp);
		formData.monitorsOthers.setValue(viewData.monitorsOthers);
		formData.monitorsOthersDescription.setValue(viewData.monitorsOthersDescription);
		formData.medication.setValue(viewData.medications);
		formData.postAnesthesiaVisitType.setValue(viewData.postAnesthesiaVisitType);
		formData.postAnesthesiaVisitComplicationsParent.setValue(postAnesthesiaVisitComplications?.parentId);
		formData.postAnesthesiaVisitComplicationsChild.setValue(postAnesthesiaVisitComplications?.childIds ?? []);
		formData.postAnesthesiaVisitDate.setValue(viewData.postAnesthesiaVisitDate);
		formData.postAnesthesiaVisitTime.setValue(
			viewData.postAnesthesiaVisitTime ? viewData.postAnesthesiaVisitTime.slice(0, 5) : null
		);
		formData.postAnesthesiaVisitCode.setValue(viewData.postAnesthesiaVisitCode);
		formData.vitalSignData.setValue(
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
		formData.intakeMonitoringData.setValue(convertJsonString(viewData.intakeMonitoring));
		formData.outputMonitoringData.setValue(convertJsonString(viewData.outputMonitoring));
		formData.postAnestheticRecoveryScorePhysical.setValue(
			convertJsonString(viewData.postAnestheticRecoveryScorePhysical)
		);
		formData.postAnestheticRecoveryScoreDischarge.setValue(
			convertJsonString(viewData.postAnestheticRecoveryScoreDischarge)
		);
		formData.problemRemarks.setValue(convertJsonString(viewData.problemRemarks));

		return formData;
	}
}
