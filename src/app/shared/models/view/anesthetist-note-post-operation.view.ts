import { IAnesthetistNotePostOpResponse } from "../interfaces/http/IAnesthetistNotePostOp";

export interface IAnesthetistNotePostOpView {
	id: number | null;
	orRequestId: number | null;
	postopDiagnosis: string | null;
	performOperation: string | null;
	asaPhysicalStatus: string | null;
	breathingStatus: string | null;
	airwayNone: boolean | null;
	airwayOralAirway: boolean | null;
	airwayNasalAirway: boolean | null;
	airwayTrachTube: boolean | null;
	airwayEndotrachealTube: boolean | null;
	typeOfAnesthesia: string | null;
	gaInhalation: boolean | null;
	gaInhalationUnderMask: boolean | null;
	gaInhalationLma: boolean | null;
	gaInhalationEndotracheal: boolean | null;
	gaTiva: boolean | null;
	gaIntramuscular: boolean | null;
	raSpinalBlock: boolean | null;
	raEpiduralBlock: boolean | null;
	raEpiduralBlockTthoracic: boolean | null;
	raEpiduralBlockLlumbar: boolean | null;
	raEpiduralBlockCcervical: boolean | null;
	raBrachialPlexusBlock: boolean | null;
	raIntravenouseRegionalBlock: boolean | null;
	raApproach: string | null;
	raSite: string | null;
	raAgent: string | null;
	raNeedleSize: string | null;
	raNeedleBevel: string | null;
	raNeedleDepth: string | null;
	raCatheterSize: string | null;
	raCatheterType: string | null;
	raCatheterDepth: string | null;
	raAttempt: string | null;
	raCfs: string | null;
	raAnalgesic: string | null;
	combinedGaRaPlanned: boolean | null;
	combinedGaRaFilled: boolean | null;
	combinedGaRaInadequateRa: boolean | null;
	typeOfAnesthesiaOtherDescription: string | null;
	anesthetistAgents: string | null;
	fluid: number | null;
	blood: number | null;
	bloodLoss: number | null;
	drain: number | null;
	urine: number | null;
	remarksAdverseEvents: string | null;
	intakeMonitoring: string | null;
	outputMonitoring: string | null;
	nursingCareObserverRrandVs: boolean | null;
	nursingCareFallPrevention: boolean | null;
	nursingCarePainAssessment: boolean | null;
	nursingCarePespiratoryCare: boolean | null;
	nursingCareKeepWarm: boolean | null;
	nursingCarePositionManagement: boolean | null;
	nursingCareOthers: boolean | null;
	nursingCareOthersDescription: string | null;
	monitorsNibp: boolean | null;
	monitorsUrine: boolean | null;
	monitorsEcg: boolean | null;
	monitorsSpo2: boolean | null;
	monitorsTemp: boolean | null;
	monitorsOthers: boolean | null;
	monitorsOthersDescription: string | null;
	postAnestheticRecoveryScorePhysical: string | null;
	postAnestheticRecoveryScoreDischarge: string | null;
	problemRemarks: string | null;
	postAnesthesiaVisitType: string | null;
	postAnesthesiaVisitDate: string | null;
	postAnesthesiaVisitTime: string | null;
	postAnesthesiaVisitCode: string | null;
	createdAt: any | null;
	createdBy: any | null;
	updatedAt: any | null;
	updatedBy: any | null;
	deletedAt: any | null;
	deletedBy: any | null;
	vitalSign: IVitalSign[] | null;
	anesthetistPostopComplications: IAnesthetistPostOpComplication[] | null;
}

interface IVitalSign {
	id: number;
	bp: string | null;
	temp: string | null;
	pr: string | null;
	rr: string | null;
	o2Sat: string | null;
	height: string | null;
	weight: string | null;
	spo2: string | null;
	note: string | null;
	dateTime: string | null;
	vitalSignTime: string | null;
	customFields: string | null;
}

interface IAnesthetistPostOpComplication {
	id: number;
	medicalCodeParentId: number;
	anesthetistPostopId: number;
}

export class AnesthetistNotePostOpView implements IAnesthetistNotePostOpView {
	id: number | null = null;
	orRequestId: number | null = null;
	postopDiagnosis: string | null = null;
	performOperation: string | null = null;
	asaPhysicalStatus: string | null = null;
	breathingStatus: string | null = null;
	airwayNone: boolean | null = null;
	airwayOralAirway: boolean | null = null;
	airwayNasalAirway: boolean | null = null;
	airwayTrachTube: boolean | null = null;
	airwayEndotrachealTube: boolean | null = null;
	typeOfAnesthesia: string | null = null;
	gaInhalation: boolean | null = null;
	gaInhalationUnderMask: boolean | null = null;
	gaInhalationLma: boolean | null = null;
	gaInhalationEndotracheal: boolean | null = null;
	gaTiva: boolean | null = null;
	gaIntramuscular: boolean | null = null;
	raSpinalBlock: boolean | null = null;
	raEpiduralBlock: boolean | null = null;
	raEpiduralBlockTthoracic: boolean | null = null;
	raEpiduralBlockLlumbar: boolean | null = null;
	raEpiduralBlockCcervical: boolean | null = null;
	raBrachialPlexusBlock: boolean | null = null;
	raIntravenouseRegionalBlock: boolean | null = null;
	raApproach: string | null = null;
	raSite: string | null = null;
	raAgent: string | null = null;
	raNeedleSize: string | null = null;
	raNeedleBevel: string | null = null;
	raNeedleDepth: string | null = null;
	raCatheterSize: string | null = null;
	raCatheterType: string | null = null;
	raCatheterDepth: string | null = null;
	raAttempt: string | null = null;
	raCfs: string | null = null;
	raAnalgesic: string | null = null;
	combinedGaRaPlanned: boolean | null = null;
	combinedGaRaFilled: boolean | null = null;
	combinedGaRaInadequateRa: boolean | null = null;
	typeOfAnesthesiaOtherDescription: string | null = null;
	anesthetistAgents: string | null = null;
	fluid: number | null = null;
	blood: number | null = null;
	bloodLoss: number | null = null;
	drain: number | null = null;
	urine: number | null = null;
	remarksAdverseEvents: string | null = null;
	intakeMonitoring: string | null = null;
	outputMonitoring: string | null = null;
	nursingCareObserverRrandVs: boolean | null = null;
	nursingCareFallPrevention: boolean | null = null;
	nursingCarePainAssessment: boolean | null = null;
	nursingCarePespiratoryCare: boolean | null = null;
	nursingCareKeepWarm: boolean | null = null;
	nursingCarePositionManagement: boolean | null = null;
	nursingCareOthers: boolean | null = null;
	nursingCareOthersDescription: string | null = null;
	monitorsNibp: boolean | null = null;
	monitorsUrine: boolean | null = null;
	monitorsEcg: boolean | null = null;
	monitorsSpo2: boolean | null = null;
	monitorsTemp: boolean | null = null;
	monitorsOthers: boolean | null = null;
	monitorsOthersDescription: string | null = null;
	postAnestheticRecoveryScorePhysical: string | null = null;
	postAnestheticRecoveryScoreDischarge: string | null = null;
	problemRemarks: string | null = null;
	postAnesthesiaVisitType: string | null = null;
	postAnesthesiaVisitDate: string | null = null;
	postAnesthesiaVisitTime: string | null = null;
	postAnesthesiaVisitCode: string | null = null;
	createdAt: string | null = null;
	createdBy: string | null = null;
	updatedAt: string | null = null;
	updatedBy: string | null = null;
	deletedAt: string | null = null;
	deletedBy: string | null = null;
	vitalSign: IVitalSign[] = [];
	anesthetistPostopComplications: IAnesthetistPostOpComplication[] = [];
	medications: string | null = null;
	complications: string | null = null;
	updatedByName: string | null = null;

	static mapFromHttpModel(httpData: IAnesthetistNotePostOpResponse) {
		const viewModel = new AnesthetistNotePostOpView();
		const convertedData = JSON.parse(JSON.stringify(httpData).replace(/_(\w)/g, (_, match) => match.toUpperCase()));

		for (const key of Object.keys(convertedData)) {
			if (viewModel.hasOwnProperty(key)) {
				(viewModel as any)[key] = (convertedData as any)[key];
			}
		}

		viewModel.vitalSign = viewModel.vitalSign ? viewModel.vitalSign : [];
		viewModel.anesthetistPostopComplications = viewModel.anesthetistPostopComplications
			? viewModel.anesthetistPostopComplications
			: [];

		return viewModel;
	}
}
