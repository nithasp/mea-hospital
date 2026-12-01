import { forkJoin, Observable, switchMap, tap } from "rxjs";
import { finalize } from "rxjs/operators";
import { BloodPressureComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/blood-pressure/blood-pressure.component";
import { CircumferenceComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/circumference/circumference.component";
import { EsiScoreComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/esi-score/esi-score.component";
import { FastingBloodSugarComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/fasting-blood-sugar/fasting-blood-sugar.component";
import { HeightWeightBmiComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/height-weight-bmi/height-weight-bmi.component";
import { LmpComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/lmp/lmp.component";
import { PainScoreComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/pain-score/pain-score.component";

import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { GenderEnum } from "@shared/enums/gender.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PmdTypeEnum } from "@shared/enums/pmd-type.enum";
import { PmdUnitEnum } from "@shared/enums/pmd-unit.enum";
import { deepClone } from "@shared/functions/utility.functions";
import { VitalBasicFormDataModel } from "@shared/models/forms/visit-vitals.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IVitalComputedFormData } from "@shared/models/interfaces/http/IPatientVisitData";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { VitalsBaseView } from "@shared/models/view/vitals.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

@Component({
	selector: "app-vitals",
	templateUrl: "./vitals.component.html",
	styleUrls: ["./vitals.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class VitalsComponent extends BaseComponent implements OnInit {
	@Input() visitDetail: VisitViewModel;
	@Output() showLoader: EventEmitter<boolean> = new EventEmitter<boolean>();

	isLoading = false;
	showCompare = true;
	genderEnum = GenderEnum;

	pmdTypeEnum = PmdTypeEnum;
	pmdUnitEnum = PmdUnitEnum;
	vitalTypeConfig: { [typeEnum: string]: number } = {};
	vitalUnitConfig: { [unitEnum: string]: number } = {};

	vitalDetails: VitalsBaseView[] = [];
	vitalsAddonData: { [name: string]: IVitalComputedFormData | null } = {} as {
		[name: string]: IVitalComputedFormData;
	};
	recordedAt: string;
	recordedBy: IRecordedBy;
	vitalComparisonData: VitalBasicFormDataModel[] = [];
	deletedVitalGroups: string[] = [];

	@ViewChild("heightWeightBmiComponentRef") heightWeightBmiComponentRef: HeightWeightBmiComponent;
	@ViewChild("bloodPressureComponentRef") bloodPressureComponentRef: BloodPressureComponent;
	@ViewChild("painScoreComponentRef") painScoreComponentRef: PainScoreComponent;
	@ViewChild("esiScoreComponentRef") esiScoreComponentRef: EsiScoreComponent;
	@ViewChild("circumferenceComponentRef") circumferenceComponentRef: CircumferenceComponent;
	@ViewChild("fastingBloodSugarComponentRef") fastingBloodSugarComponentRef: FastingBloodSugarComponent;
	@ViewChild("lmpComponentRef") lmpComponentRef: LmpComponent;

	constructor(
		private formBuilder: FormBuilder,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private masterDataService: MasterDataService
	) {
		super();
	}

	ngOnInit() {
		this.getMasterDataTypes();
	}

	getMasterDataTypes() {
		this.setLoadingStatus(true);
		const apis = [
			this.masterDataService.getMasterTypes(MasterDataEnum.PMD_VITAL_TYPE),
			this.masterDataService.getMasterTypes(MasterDataEnum.PMD_VITAL_UNIT)
		];
		forkJoin(apis)
			.pipe(
				switchMap(result => {
					this.setVitalTypeConfig(result[0]?.items);
					this.setVitalUnitConfig(result[1]?.items);

					return this.opdWrapperService.getPatientVitals(this.visitDetail.patientIdUlid, this.visitDetail.visitIdUlid);
				})
			)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.setLoadingStatus(false))
			)
			.subscribe({
				next: response => {
					this.vitalDetails = response;
					this.setVitalsData();
				},
				error: error => {
					this.utilityService.displayErrorSnackbar(error);
				}
			});
	}

	setVitalsData() {
		this.vitalDetails.forEach(vitalItem => {
			this.recordedBy = vitalItem.recordedBy;
			this.recordedAt = vitalItem.recordedDateTime;
			this.getAllPmdTypeEnums().forEach(addonName => {
				const vitalData = vitalItem.vitals.find(item => item.vitalType.label === addonName);
				if (vitalData) {
					this.vitalsAddonData[addonName] = {
						groupId: vitalItem.id,
						idUlid: vitalItem.idUlid,
						vitalData: vitalData
					};
				}
			});
		});
	}

	onAddonAdded(addonName: string) {
		this.vitalsAddonData[addonName] = {} as IVitalComputedFormData;
	}

	onBasicVitalSignRemoved(groupId: string) {
		this.onAddonRemoved(groupId);
	}

	onCircumferenceAddonRemoved(groupId: string) {
		[PmdTypeEnum.CHEST_CIRCUMFERENCE, PmdTypeEnum.HEAD_CIRCUMFERENCE, PmdTypeEnum.WAIST_CIRCUMFERENCE].forEach(
			addOn => {
				this.onAddonRemoved(groupId, addOn);
			}
		);
	}

	onAddonRemoved(groupId: string, addonName?: string) {
		const index = this.deletedVitalGroups.findIndex(group => group === groupId);
		if (groupId && index === -1) {
			this.deletedVitalGroups.push(groupId);
		}
		if (!!addonName) {
			this.vitalsAddonData[addonName] = null;
		}
	}

	onHideComparisonChart() {
		this.showCompare = false;
	}

	saveVitals(): Observable<VitalsBaseView[]> {
		let groups = this.getAllComponentRefs()
			.filter(ref => ref)
			.map(ref => ref.getPayload());

		if (this.bloodPressureComponentRef) {
			groups = [...groups, ...this.bloodPressureComponentRef.getPayload()];
		}

		return this.opdWrapperService
			.addPatientVitals(this.visitDetail.patientIdUlid, this.visitDetail.visitIdUlid, {
				groups,
				deletedGroups: this.deletedVitalGroups
			})
			.pipe(
				tap(response => {
					this.deletedVitalGroups = [];
					this.vitalDetails = deepClone(response);
				})
			);
	}

	handleComparisonDataChange(vitalBasicFormData: VitalBasicFormDataModel[]) {
		this.vitalComparisonData = vitalBasicFormData;
	}

	private getAllPmdTypeEnums() {
		return [
			PmdTypeEnum.ESI_SCORE,
			PmdTypeEnum.PAIN_SCORE,
			PmdTypeEnum.HEAD_CIRCUMFERENCE,
			PmdTypeEnum.WAIST_CIRCUMFERENCE,
			PmdTypeEnum.CHEST_CIRCUMFERENCE,
			PmdTypeEnum.HEIGHT,
			PmdTypeEnum.WEIGHT,
			PmdTypeEnum.BMI,
			PmdTypeEnum.BSA,
			PmdTypeEnum.LMP,
			PmdTypeEnum.FBS
		];
	}

	private getAllComponentRefs() {
		return [
			this.lmpComponentRef,
			this.circumferenceComponentRef,
			this.heightWeightBmiComponentRef,
			this.painScoreComponentRef,
			this.esiScoreComponentRef,
			this.fastingBloodSugarComponentRef
		];
	}

	private setLoadingStatus(status: boolean) {
		this.isLoading = status;
		this.showLoader.emit(status);
	}

	private setVitalTypeConfig(pmdVitalTypes: IMasterData[]) {
		pmdVitalTypes.forEach(vitalType => {
			this.vitalTypeConfig[vitalType.label] = vitalType.idInt;
		});
	}

	private setVitalUnitConfig(pmdVitalUnits: IMasterData[]) {
		pmdVitalUnits.forEach(vitalUnit => {
			this.vitalUnitConfig[vitalUnit.label] = vitalUnit.idInt;
		});
	}
}
