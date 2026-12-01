import { Component, OnInit, ViewChild } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { AnesthetistRecoveryRemarkBasicFormDataModel } from "@shared/models/forms/anesthetist-recovery-remark.form";
import { AnesthetistRecoveryScoreFirstBasicFormDataModel } from "@shared/models/forms/anesthetist-recovery-score-first.form";
import { AnesthetistRecoveryScoreSecondBasicFormDataModel } from "@shared/models/forms/anesthetist-recovery-score-second.form";
import {
	IAnesthetistRecoveryRemarkComputedFormData,
	IAnesthetistRecoveryScoreFirstComputedFormData,
	IAnesthetistRecoveryScoreSecondComputedFormData
} from "@shared/models/interfaces/http/IAnestheticData";
import {
	AnesthetistRecoveryRemarkBaseView,
	AnesthetistRecoveryScoreFirstBaseView,
	AnesthetistRecoveryScoreSecondBaseView
} from "@shared/models/view/anesthetic.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";

import { ButtonComponent } from "../../../ui/button/button.component";
import { IconComponent } from "../../../ui/icon/icon.component";
import { AnesthetistRecoveryRemarkComponent } from "../../restricted-features/operation/patient-list/patient-list-requests/patient-view/anesthetist-recovery-remark/anesthetist-recovery-remark.component";
import { AnesthetistRecoveryScoreFirstComponent } from "../../restricted-features/operation/patient-list/patient-list-requests/patient-view/anesthetist-recovery-score-first/anesthetist-recovery-score-first.component";
import { AnesthetistRecoveryScoreSecondComponent } from "../../restricted-features/operation/patient-list/patient-list-requests/patient-view/anesthetist-recovery-score-second/anesthetist-recovery-score-second.component";

@Component({
	standalone: true,
	selector: "app-post-anesthetic-demo",
	templateUrl: "./post-anesthetic-demo.component.html",
	styleUrls: ["./post-anesthetic-demo.component.scss"],
	providers: [
		OpdWrapperService,
		OpdHttpService,
		UtilityService,
		StaffWrapperService,
		StaffHttpService,
		MasterDataService
	],
	imports: [
		BlockInfoComponent,
		FiltersComboComponent,
		AnesthetistRecoveryScoreFirstComponent,
		AnesthetistRecoveryScoreSecondComponent,
		AnesthetistRecoveryRemarkComponent,
		ButtonComponent,
		IconComponent
	]
})
export class PostAnestheticDemoComponent extends BaseComponent implements OnInit {
	@ViewChild("anesthetistRecoveryScoreFirstComponentRef")
	anesthetistRecoveryScoreFirstComponentRef: AnesthetistRecoveryScoreFirstComponent;
	@ViewChild("anesthetistRecoveryScoreSecondComponentRef")
	anesthetistRecoveryScoreSecondComponentRef: AnesthetistRecoveryScoreSecondComponent;
	@ViewChild("anesthetistRecoveryRemarkComponentRef")
	anesthetistRecoveryRemarkComponentRef: AnesthetistRecoveryRemarkComponent;

	constructor(
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private masterDataService: MasterDataService
	) {
		super();
	}

	vitalTypeConfigScoreFirst: { [typeEnum: string]: number } = {};
	vitalUnitConfigScoreFirst: { [unitEnum: string]: number } = {};
	deletedVitalGroupsScoreFirst: string[] = [];
	vitalDetailsScoreFirst: AnesthetistRecoveryScoreFirstBaseView[] = [];
	vitalsAddonDataScoreFirst: { [name: string]: IAnesthetistRecoveryScoreFirstComputedFormData | null } = {} as {
		[name: string]: IAnesthetistRecoveryScoreFirstComputedFormData;
	};
	vitalComparisonDataScoreFirst: AnesthetistRecoveryScoreFirstBasicFormDataModel[] = [];

	vitalTypeConfigScoreSecond: { [typeEnum: string]: number } = {};
	vitalUnitConfigScoreSecond: { [unitEnum: string]: number } = {};
	deletedVitalGroupsScoreSecond: string[] = [];
	vitalDetailsScoreSecond: AnesthetistRecoveryScoreSecondBaseView[] = [];
	vitalsAddonDataScoreSecond: { [name: string]: IAnesthetistRecoveryScoreSecondComputedFormData | null } = {} as {
		[name: string]: IAnesthetistRecoveryScoreSecondComputedFormData;
	};
	vitalComparisonDataScoreSecond: AnesthetistRecoveryScoreSecondBasicFormDataModel[] = [];

	vitalTypeConfigRemark: { [typeEnum: string]: number } = {};
	vitalUnitConfigRemark: { [unitEnum: string]: number } = {};
	deletedVitalGroupsRemark: string[] = [];
	vitalDetailsRemark: AnesthetistRecoveryRemarkBaseView[] = [];
	vitalsAddonDataRemark: { [name: string]: IAnesthetistRecoveryRemarkComputedFormData | null } = {} as {
		[name: string]: IAnesthetistRecoveryRemarkComputedFormData;
	};
	vitalComparisonDataRemark: AnesthetistRecoveryRemarkBasicFormDataModel[] = [];

	ngOnInit() {
		this.vitalDetailsScoreFirst = [];
		this.setAnesthetistRecoveryScoreFirstData();

		this.vitalDetailsScoreSecond = [];
		this.setAnesthetistRecoveryScoreSecondData();
	}

	setAnesthetistRecoveryScoreFirstData() {
		this.vitalDetailsScoreFirst.forEach(vitalItem => {
			this.getAnesthetistRecoveryScoreFirstEnums().forEach(addonName => {
				const vitalData = vitalItem.vitals.find(item => item.vitalType.label === addonName);
				if (vitalData) {
					this.vitalsAddonDataScoreFirst[addonName] = {
						groupId: vitalItem.id,
						idUlid: vitalItem.idUlid,
						vitalData: vitalData
					};
				}
			});
		});
	}

	private getAnesthetistRecoveryScoreFirstEnums() {
		return ["Date & Time", "Activity", "Respiration", "Circulation", "Consciousness", "SpO2 / Color", "Total  Score"];
	}

	onBasicVitalSignRemovedScoreFirst(groupId: string) {
		this.onAddonRemovedFirst(groupId);
	}

	handleComparisonDataChangeScoreFirst(vitalBasicFormData: AnesthetistRecoveryScoreFirstBasicFormDataModel[]) {
		this.vitalComparisonDataScoreFirst = vitalBasicFormData;
	}

	onAddonRemovedFirst(groupId: string, addonName?: string) {
		const index = this.deletedVitalGroupsScoreFirst.findIndex(group => group === groupId);
		if (groupId && index === -1) {
			this.deletedVitalGroupsScoreFirst.push(groupId);
		}
		if (!!addonName) {
			this.vitalsAddonDataScoreFirst[addonName] = null;
		}
	}

	setAnesthetistRecoveryScoreSecondData() {
		this.vitalDetailsScoreSecond.forEach(vitalItem => {
			this.getAnesthetistRecoveryScoreSecondEnums().forEach(addonName => {
				const vitalData = vitalItem.vitals.find(item => item.vitalType.label === addonName);
				if (vitalData) {
					this.vitalsAddonDataScoreSecond[addonName] = {
						groupId: vitalItem.id,
						idUlid: vitalItem.idUlid,
						vitalData: vitalData
					};
				}
			});
		});
	}

	private getAnesthetistRecoveryScoreSecondEnums() {
		return ["Date & Time", "Nausea / Vomiting", "Pain (NRS)", "Bleeding", "RN", "Total  Discharge Score"];
	}

	onBasicVitalSignRemovedScoreSecond(groupId: string) {
		this.onAddonRemovedSecond(groupId);
	}

	handleComparisonDataChangeScoreSecond(vitalBasicFormData: AnesthetistRecoveryScoreSecondBasicFormDataModel[]) {
		this.vitalComparisonDataScoreSecond = vitalBasicFormData;
	}

	onAddonRemovedSecond(groupId: string, addonName?: string) {
		const index = this.deletedVitalGroupsScoreSecond.findIndex(group => group === groupId);
		if (groupId && index === -1) {
			this.deletedVitalGroupsScoreSecond.push(groupId);
		}
		if (!!addonName) {
			this.vitalsAddonDataScoreSecond[addonName] = null;
		}
	}

	setAnesthetistRecoveryRemarkData() {
		this.vitalDetailsRemark.forEach(vitalItem => {
			this.getAnesthetistRecoveryRemarkEnums().forEach(addonName => {
				const vitalData = vitalItem.vitals.find(item => item.vitalType.label === addonName);
				if (vitalData) {
					this.vitalsAddonDataRemark[addonName] = {
						groupId: vitalItem.id,
						idUlid: vitalItem.idUlid,
						vitalData: vitalData
					};
				}
			});
		});
	}

	private getAnesthetistRecoveryRemarkEnums() {
		return ["Date & Time", "Remark"];
	}

	onBasicVitalSignRemovedRemark(groupId: string) {
		this.onAddonRemovedRemark(groupId);
	}

	handleComparisonDataChangeRemark(vitalBasicFormData: AnesthetistRecoveryRemarkBasicFormDataModel[]) {
		this.vitalComparisonDataRemark = vitalBasicFormData;
	}

	onAddonRemovedRemark(groupId: string, addonName?: string) {
		const index = this.deletedVitalGroupsRemark.findIndex(group => group === groupId);
		if (groupId && index === -1) {
			this.deletedVitalGroupsRemark.push(groupId);
		}
		if (!!addonName) {
			this.vitalsAddonDataRemark[addonName] = null;
		}
	}

	onSave() {
		console.log(
			"this.anesthetistRecoveryScoreFirstComponentRef : ",
			this.anesthetistRecoveryScoreFirstComponentRef.basicFormArray.controls
		);

		console.log(
			"this.anesthetistRecoveryScoreSecondComponentRef : ",
			this.anesthetistRecoveryScoreSecondComponentRef.basicFormArray.controls
		);

		console.log(
			"this.anesthetistRecoveryRemarkComponentRef : ",
			this.anesthetistRecoveryRemarkComponentRef.basicFormArray.controls
		);
	}
}
