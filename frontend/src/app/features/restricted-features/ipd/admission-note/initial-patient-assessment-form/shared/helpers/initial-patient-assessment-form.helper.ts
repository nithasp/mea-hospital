import { Injectable } from "@angular/core";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { Observable, forkJoin, map, tap } from "rxjs";

@Injectable()
export class InitialPatientAssessmentFormHelper {
	receiveTreatmentByRadioData: Array<IRadio>;
	deliveredByRadioData: Array<IRadio>;
	thePersonWhoProvidesInformationRadioData: Array<IRadio>;
	yesNoRadioData: Array<IRadio>;
	unknownYesRadioData: Array<IRadio>;
	familyTypeRadioData: Array<IRadio>;
	presentRadioData: Array<IRadio>;
	respirationRadioData: Array<IRadio>;
	heartRateRadioData: Array<IRadio>;
	urineRadioData: Array<IRadio>;
	urineCharacteristicRadioData: Array<IRadio>;
	breathingRadioData: Array<IRadio>;
	normalAbnormalRadioData: Array<IRadio>;
	enoughtNotEnoughtData: Array<IRadio>;
	singleOtherRadioData: Array<IRadio>;
	facePainScoreRadioData: Array<IRadio>;

	constructor(private _sharedWrapperService: SharedWrapperService) {}

	initialRadioValue(): Observable<void> {
		return forkJoin([
			this._sharedWrapperService.getEnumTypeRadio({
				enum_type: EnumTypesApiEnum.ADMISSION_NOTE_RECEIVE_TREATMENT_BY
			}),
			this._sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.ADMISSION_NOTE_DELIVERED_BY }),
			this._sharedWrapperService.getEnumTypeRadio({
				enum_type: EnumTypesApiEnum.ADMISSION_NOTE_THE_PERSON_WHO_PROVIDES_INFORMATION
			}),
			this._sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.ADMISSION_NOTE_CONFIRMATION }),
			this._sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.ADMISSION_NOTE_IS_ALLERGY }),
			this._sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.ADMISSION_NOTE_FAMILY_TYPE }),
			this._sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.ADMISSION_NOTE_PRESENT }),
			this._sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.ADMISSION_NOTE_RESPIRATION }),
			this._sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.ADMISSION_NOTE_HEART_RATE }),
			this._sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.ADMISSION_NOTE_URINE }),
			this._sharedWrapperService.getEnumTypeRadio({
				enum_type: EnumTypesApiEnum.ADMISSION_NOTE_URINE_CHARACTERISTIC
			}),
			this._sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.ADMISSION_NOTE_BREATHING }),
			this._sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.ADMISSION_NOTE_NORMAL_STATUS }),
			this._sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.ADMISSION_NOTE_ENOUGH }),
			this._sharedWrapperService.getEnumTypeRadio({
				enum_type: EnumTypesApiEnum.ADMISSION_NOTE_CONSCIOUSNESS_OTHER
			}),
			this._sharedWrapperService.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.ADMISSION_NOTE_SCORE })
		]).pipe(
			tap(res => {
				this.receiveTreatmentByRadioData = res[0];
				this.deliveredByRadioData = res[1];
				this.thePersonWhoProvidesInformationRadioData = res[2];
				this.yesNoRadioData = res[3];
				this.unknownYesRadioData = res[4];
				this.familyTypeRadioData = res[5];
				this.presentRadioData = res[6];
				this.respirationRadioData = res[7];
				this.heartRateRadioData = res[8];
				this.urineRadioData = res[9];
				this.urineCharacteristicRadioData = res[10];
				this.breathingRadioData = res[11];
				this.normalAbnormalRadioData = res[12];
				this.enoughtNotEnoughtData = res[13];
				this.singleOtherRadioData = res[14];
				this.facePainScoreRadioData = res[15];
			}),
			map(res => {
				return;
			})
		);
	}
}
