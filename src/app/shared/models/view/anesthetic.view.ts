import { concatDateTime } from "@shared/functions/date.functions";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IVital, IVitalBase } from "@shared/models/interfaces/http/IPatientVisitData";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export class AnesthetistRecoveryRemarkBaseView {
	id: string;
	idUlid: string;
	note?: string;
	vitals: AnesthetistRecoveryRemarkView[];
	recordedDate: string;
	recordedTime: string;
	recordedDateTime: string;
	recordedBy: IRecordedBy;

	static mapFromHttpModel(vitalsBaseHttp: IVitalBase): AnesthetistRecoveryRemarkBaseView {
		const viewModel = new AnesthetistRecoveryRemarkBaseView();

		viewModel.id = vitalsBaseHttp.id;
		viewModel.idUlid = vitalsBaseHttp.idUlid;
		viewModel.note = vitalsBaseHttp.note;
		viewModel.recordedDate = vitalsBaseHttp.recordedDate;
		viewModel.recordedTime = vitalsBaseHttp.recordedTime;
		viewModel.recordedDateTime = concatDateTime(vitalsBaseHttp.recordedDate, vitalsBaseHttp.recordedTime, true);
		viewModel.recordedBy = vitalsBaseHttp.recordedBy;
		viewModel.vitals = vitalsBaseHttp.vitals.map(vital => AnesthetistRecoveryRemarkView.mapFromHttpModel(vital));

		return viewModel;
	}
}

export class AnesthetistRecoveryRemarkView {
	id: number;
	vitalType: IMasterData;
	vitalUnit: IMasterData;
	vitalValue: string;
	patientMedicalDataIdUlid: string;

	static mapFromHttpModel(httpData: IVital): AnesthetistRecoveryRemarkView {
		const viewModel = new AnesthetistRecoveryRemarkView();

		viewModel.id = httpData.id;
		viewModel.vitalType = httpData.vitalType;
		viewModel.vitalUnit = httpData.vitalUnit;
		viewModel.vitalValue = httpData.vitalValue;
		viewModel.patientMedicalDataIdUlid = httpData.patientMedicalDataIdUlid;

		return viewModel;
	}
}

export class AnesthetistRecoveryScoreSecondBaseView {
	id: string;
	idUlid: string;
	note?: string;
	vitals: AnesthetistRecoveryScoreSecondView[];
	recordedDate: string;
	recordedTime: string;
	recordedDateTime: string;
	recordedBy: IRecordedBy;

	static mapFromHttpModel(vitalsBaseHttp: IVitalBase): AnesthetistRecoveryScoreSecondBaseView {
		const viewModel = new AnesthetistRecoveryScoreSecondBaseView();

		viewModel.id = vitalsBaseHttp.id;
		viewModel.idUlid = vitalsBaseHttp.idUlid;
		viewModel.note = vitalsBaseHttp.note;
		viewModel.recordedDate = vitalsBaseHttp.recordedDate;
		viewModel.recordedTime = vitalsBaseHttp.recordedTime;
		viewModel.recordedDateTime = concatDateTime(vitalsBaseHttp.recordedDate, vitalsBaseHttp.recordedTime, true);
		viewModel.recordedBy = vitalsBaseHttp.recordedBy;
		viewModel.vitals = vitalsBaseHttp.vitals.map(vital => AnesthetistRecoveryScoreSecondView.mapFromHttpModel(vital));

		return viewModel;
	}
}

export class AnesthetistRecoveryScoreSecondView {
	id: number;
	vitalType: IMasterData;
	vitalUnit: IMasterData;
	vitalValue: string;
	patientMedicalDataIdUlid: string;

	static mapFromHttpModel(httpData: IVital): AnesthetistRecoveryScoreSecondView {
		const viewModel = new AnesthetistRecoveryScoreSecondView();

		viewModel.id = httpData.id;
		viewModel.vitalType = httpData.vitalType;
		viewModel.vitalUnit = httpData.vitalUnit;
		viewModel.vitalValue = httpData.vitalValue;
		viewModel.patientMedicalDataIdUlid = httpData.patientMedicalDataIdUlid;

		return viewModel;
	}
}

export class AnesthetistRecoveryScoreFirstBaseView {
	id: string;
	idUlid: string;
	note?: string;
	vitals: AnesthetistRecoveryScoreFirstView[];
	recordedDate: string;
	recordedTime: string;
	recordedDateTime: string;
	recordedBy: IRecordedBy;

	static mapFromHttpModel(vitalsBaseHttp: IVitalBase): AnesthetistRecoveryScoreFirstBaseView {
		const viewModel = new AnesthetistRecoveryScoreFirstBaseView();

		viewModel.id = vitalsBaseHttp.id;
		viewModel.idUlid = vitalsBaseHttp.idUlid;
		viewModel.note = vitalsBaseHttp.note;
		viewModel.recordedDate = vitalsBaseHttp.recordedDate;
		viewModel.recordedTime = vitalsBaseHttp.recordedTime;
		viewModel.recordedDateTime = concatDateTime(vitalsBaseHttp.recordedDate, vitalsBaseHttp.recordedTime, true);
		viewModel.recordedBy = vitalsBaseHttp.recordedBy;
		viewModel.vitals = vitalsBaseHttp.vitals.map(vital => AnesthetistRecoveryScoreFirstView.mapFromHttpModel(vital));

		return viewModel;
	}
}

export class AnesthetistRecoveryScoreFirstView {
	id: number;
	vitalType: IMasterData;
	vitalUnit: IMasterData;
	vitalValue: string;
	patientMedicalDataIdUlid: string;

	static mapFromHttpModel(httpData: IVital): AnesthetistRecoveryScoreFirstView {
		const viewModel = new AnesthetistRecoveryScoreFirstView();

		viewModel.id = httpData.id;
		viewModel.vitalType = httpData.vitalType;
		viewModel.vitalUnit = httpData.vitalUnit;
		viewModel.vitalValue = httpData.vitalValue;
		viewModel.patientMedicalDataIdUlid = httpData.patientMedicalDataIdUlid;

		return viewModel;
	}
}
