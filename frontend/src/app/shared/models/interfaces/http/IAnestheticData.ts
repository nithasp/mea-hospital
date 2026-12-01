import {
	AnesthetistRecoveryRemarkView,
	AnesthetistRecoveryScoreFirstView,
	AnesthetistRecoveryScoreSecondView
} from "@shared/models/view/anesthetic.view";

export interface IAnesthetistRecoveryScoreFirstComputedFormData {
	groupId: string;
	idUlid: string;
	vitalData: AnesthetistRecoveryScoreFirstView;
}

export interface IAnesthetistRecoveryScoreSecondComputedFormData {
	groupId: string;
	idUlid: string;
	vitalData: AnesthetistRecoveryScoreSecondView;
}

export interface IAnesthetistRecoveryRemarkComputedFormData {
	groupId: string;
	idUlid: string;
	vitalData: AnesthetistRecoveryRemarkView;
}
