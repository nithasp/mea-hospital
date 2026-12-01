import { Observable, finalize, tap } from "rxjs";

import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import {
	AnesthetistNotePostOperationForm,
	IAnesthetistNotePostOperationForm
} from "@shared/models/forms/anesthetist-note-post-operation.form";
import { AnesthetistRecoveryRemarkBasicFormDataModel } from "@shared/models/forms/anesthetist-recovery-remark.form";
import { AnesthetistRecoveryScoreFirstBasicFormDataModel } from "@shared/models/forms/anesthetist-recovery-score-first.form";
import { AnesthetistRecoveryScoreSecondBasicFormDataModel } from "@shared/models/forms/anesthetist-recovery-score-second.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import {
	IAnesthetistRecoveryRemarkComputedFormData,
	IAnesthetistRecoveryScoreFirstComputedFormData,
	IAnesthetistRecoveryScoreSecondComputedFormData
} from "@shared/models/interfaces/http/IAnestheticData";
import { AnesthetistNotePostOperationPayload } from "@shared/models/payload/anesthetist-note-post-operation.payload";
import {
	AnesthetistRecoveryRemarkBaseView,
	AnesthetistRecoveryScoreFirstBaseView,
	AnesthetistRecoveryScoreSecondBaseView
} from "@shared/models/view/anesthetic.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

import { AnesthetistRecoveryRemarkComponent } from "../../../anesthetist-recovery-remark/anesthetist-recovery-remark.component";
import { AnesthetistRecoveryScoreFirstComponent } from "../../../anesthetist-recovery-score-first/anesthetist-recovery-score-first.component";
import { AnesthetistRecoveryScoreSecondComponent } from "../../../anesthetist-recovery-score-second/anesthetist-recovery-score-second.component";
import {
	ASA_PHYSICAL_STATUS,
	BREATHING_STATUS,
	MOCK_SELECT_OPTIONS,
	POST_ANESTHESIA_VISIT_TYPE,
	TYPE_OF_ANESTHESIA_POST_OPERATION
} from "../../shared/constants";
import { MapVitalSignDataToInputTablePipe } from "../../shared/pipe";
import { MapMonitoringDataToIntakeAndOutputInputTablePipe } from "../../shared/pipe/map-monitoring-data-to-intake-and-output-input-table.pipe";
import { IntakeAndOutputInputTableComponent } from "../../shared/ui/intake-and-output-input-table/intake-and-output-input-table.component";
import { INTAKE_AND_OUTPUT_INPUT_TABLE_TOKEN } from "../../shared/ui/intake-and-output-input-table/intake-and-output-input-table.token";
import { IInputTable, IIntakeAndOutputInputTable } from "../../shared/ui/models/common";
import { IAnesthetistOperationForm } from "../../shared/ui/models/common/anesthetist-operation-form.interface";
import { IMonitoringInputTableForm, VitalSignInputTableForm } from "../../shared/ui/models/forms";
import { VitalSignInputTableComponent } from "../../shared/ui/vital-sign-input-table/vital-sign-input-table.component";
import { VITAL_SIGN_INPUT_TABLE_TOKEN } from "../../shared/ui/vital-sign-input-table/vital-sign-input-table.token";

import { POST_OPERATION_FORM_TOKEN } from "./post-operation-form.token";
import { AnesthetistNotePostOpView } from "@shared/models/view/anesthetist-note-post-operation.view";
import { MedicalCodeParentViewModel } from "@shared/models/view/medical-code-parent.view";
import { MedicalCodeChildViewModal } from "@shared/models/view/medical-code-child.view";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { formatLocalDateTime } from "@shared/functions/date.functions";

@Component({
	selector: "app-post-operation-form",
	templateUrl: "./post-operation-form.component.html",
	styleUrls: ["./post-operation-form.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		ReactiveFormsModule,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		CascadeSelectComponent,
		InputTextComponent,
		InputRadioComponent,
		InputCheckboxComponent,
		InputTextareaComponent,
		InputDateComponent,
		InputTimeComponent,
		AccordionModule,
		VitalSignInputTableComponent,
		IntakeAndOutputInputTableComponent,
		AnesthetistRecoveryScoreFirstComponent,
		AnesthetistRecoveryScoreSecondComponent,
		AnesthetistRecoveryRemarkComponent,
		TextBadgeComponent,
		MapVitalSignDataToInputTablePipe,
		MapMonitoringDataToIntakeAndOutputInputTablePipe,
		UpdateAtInfoV2Component
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	providers: [
		{
			provide: POST_OPERATION_FORM_TOKEN,
			useExisting: PostOperationFormComponent
		}
	]
})
export class PostOperationFormComponent
	extends BaseComponent
	implements OnInit, IAnesthetistOperationForm<AnesthetistNotePostOpView>
{
	@ViewChild(VITAL_SIGN_INPUT_TABLE_TOKEN) private _vitalSignInputTable: IInputTable<
		FormGroup<VitalSignInputTableForm>["value"]["vitals"]
	>;
	@ViewChild(INTAKE_AND_OUTPUT_INPUT_TABLE_TOKEN) private _intakeAndOutputInputTable: IIntakeAndOutputInputTable<
		FormGroup<IMonitoringInputTableForm>["value"]
	>;
	@ViewChild("anesthetistRecoveryScoreFirstComponentRef")
	private _anesthetistRecoveryScoreFirstComponentRef: AnesthetistRecoveryScoreFirstComponent;
	@ViewChild("anesthetistRecoveryScoreSecondComponentRef")
	private _anesthetistRecoveryScoreSecondComponentRef: AnesthetistRecoveryScoreSecondComponent;
	@ViewChild("anesthetistRecoveryRemarkComponentRef")
	private _anesthetistRecoveryRemarkComponentRef: AnesthetistRecoveryRemarkComponent;

	protected medicalCodeParentFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};
	protected medicalCodeChlidFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	protected readonly options: Array<AutoCompleteOption<any>> = MOCK_SELECT_OPTIONS;
	protected readonly asaPhysicalStatus: IRadio[] = ASA_PHYSICAL_STATUS;
	protected readonly breathingStatus: IRadio[] = BREATHING_STATUS;
	protected readonly typeOfAnesthesia: IRadio[] = TYPE_OF_ANESTHESIA_POST_OPERATION;
	protected readonly postAnesthesiaVisitType: IRadio[] = POST_ANESTHESIA_VISIT_TYPE;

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

	protected postOperationForm: FormGroup<IAnesthetistNotePostOperationForm> =
		this._fb.group<IAnesthetistNotePostOperationForm>(new AnesthetistNotePostOperationForm());

	protected readonly medicalCodeParent = (filter: ICommonFiltersV2) => {
		return this._catalogWrapperService.getAuoCompleteMedicalCodeParentName(filter);
	};
	protected readonly medicalCodeChlid = (filter: ICommonFiltersV2) => {
		filter.search_in = "code_id,english_name,regional_name";

		return this._catalogWrapperService.getAuoCompleteMedicalCodeChildListName(filter);
	};

	private readonly _requestId: number;
	protected postUpdateAt: any;
	protected postUpdatedByName: any;

	constructor(
		private _fb: FormBuilder,
		private _catalogWrapperService: SharedWrapperService,
		private _orPatientListWrapperService: ORPatientListWrapperService,
		private _cdr: ChangeDetectorRef,
		private _utilityService: UtilityService,
		activateRoute: ActivatedRoute
	) {
		super();

		this._requestId = Number(activateRoute.snapshot.params["id"]);
	}

	ngOnInit() {
		this.vitalDetailsScoreFirst = [];
		this.setAnesthetistRecoveryScoreFirstData();

		this.vitalDetailsScoreSecond = [];
		this.setAnesthetistRecoveryScoreSecondData();

		this._initializeForm();
	}

	save(): Observable<AnesthetistNotePostOpView> {
		switch (this.postOperationForm.value.id) {
			case undefined:
			case null: {
				return this._addAnesthetistNotePostOp();
			}
			default: {
				return this._updateAnesthetistNotePostOp();
			}
		}
	}

	protected addMonitoringTableTimeSlot(): void {
		this._intakeAndOutputInputTable.addTimeSlot();
	}

	protected setAnesthetistRecoveryScoreFirstData(): void {
		this.vitalDetailsScoreFirst.forEach(vitalItem => {
			this._getAnesthetistRecoveryScoreFirstEnums().forEach(addonName => {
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

	protected onBasicVitalSignRemovedScoreFirst(groupId: string): void {
		this.onAddonRemovedFirst(groupId);
	}

	protected onAddonRemovedFirst(groupId: string, addonName?: string): void {
		const index = this.deletedVitalGroupsScoreFirst.findIndex(group => group === groupId);
		if (groupId && index === -1) {
			this.deletedVitalGroupsScoreFirst.push(groupId);
		}
		if (!!addonName) {
			this.vitalsAddonDataScoreFirst[addonName] = null;
		}
	}

	protected handleComparisonDataChangeScoreFirst(
		vitalBasicFormData: AnesthetistRecoveryScoreFirstBasicFormDataModel[]
	): void {
		this.vitalComparisonDataScoreFirst = vitalBasicFormData;
	}

	protected setAnesthetistRecoveryScoreSecondData(): void {
		this.vitalDetailsScoreSecond.forEach(vitalItem => {
			this._getAnesthetistRecoveryScoreSecondEnums().forEach(addonName => {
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

	protected onBasicVitalSignRemovedScoreSecond(groupId: string): void {
		this.onAddonRemovedSecond(groupId);
	}

	protected handleComparisonDataChangeScoreSecond(
		vitalBasicFormData: AnesthetistRecoveryScoreSecondBasicFormDataModel[]
	): void {
		this.vitalComparisonDataScoreSecond = vitalBasicFormData;
	}

	protected onAddonRemovedSecond(groupId: string, addonName?: string): void {
		const index = this.deletedVitalGroupsScoreSecond.findIndex(group => group === groupId);
		if (groupId && index === -1) {
			this.deletedVitalGroupsScoreSecond.push(groupId);
		}
		if (!!addonName) {
			this.vitalsAddonDataScoreSecond[addonName] = null;
		}
	}

	protected setAnesthetistRecoveryRemarkData(): void {
		this.vitalDetailsRemark.forEach(vitalItem => {
			this._getAnesthetistRecoveryRemarkEnums().forEach(addonName => {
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

	protected onBasicVitalSignRemovedRemark(groupId: string): void {
		this.onAddonRemovedRemark(groupId);
	}

	protected handleComparisonDataChangeRemark(vitalBasicFormData: AnesthetistRecoveryRemarkBasicFormDataModel[]): void {
		this.vitalComparisonDataRemark = vitalBasicFormData;
	}

	protected onAddonRemovedRemark(groupId: string, addonName?: string): void {
		const index = this.deletedVitalGroupsRemark.findIndex(group => group === groupId);
		if (groupId && index === -1) {
			this.deletedVitalGroupsRemark.push(groupId);
		}
		if (!!addonName) {
			this.vitalsAddonDataRemark[addonName] = null;
		}
	}

	private _initializeForm(): void {
		this._orPatientListWrapperService
			.getDetailAnesthetistNotePostOp(this._requestId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.postUpdateAt = res.updatedAt ? formatLocalDateTime(res.updatedAt, "DD-MM-YYYY, hh:mm a") : "";
					this.postUpdatedByName = res.updatedByName;
					this.postOperationForm = this._fb.group<IAnesthetistNotePostOperationForm>(
						AnesthetistNotePostOperationForm.mapFromViewModel(res)
					);

					this.vitalDetailsScoreFirst = this.postOperationForm.value.postAnestheticRecoveryScorePhysical as any;
					this.vitalDetailsScoreSecond = this.postOperationForm.value.postAnestheticRecoveryScoreDischarge as any;
					this.vitalDetailsRemark = this.postOperationForm.value.problemRemarks as any;

					this._cdr.markForCheck();
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private _addAnesthetistNotePostOp(): Observable<AnesthetistNotePostOpView> {
		return this._orPatientListWrapperService
			.addAnesthetistNotePostOp(
				AnesthetistNotePostOperationPayload.mapFromFormModel(this._requestId, {
					...this.postOperationForm.value,
					vitalSignData: this._vitalSignInputTable.getFormValue(),
					intakeMonitoringData: this._intakeAndOutputInputTable.getIntakeFormValue(),
					outputMonitoringData: this._intakeAndOutputInputTable.getOutputFormValue(),
					postAnestheticRecoveryScorePhysical:
						this._anesthetistRecoveryScoreFirstComponentRef.basicFormArray.controls.map(element => element.value),
					postAnestheticRecoveryScoreDischarge:
						this._anesthetistRecoveryScoreSecondComponentRef.basicFormArray.controls.map(element => element.value),
					problemRemarks: this._anesthetistRecoveryRemarkComponentRef.basicFormArray.controls.map(
						element => element.value
					)
				})
			)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {}),
				tap({
					next: res => {
						this.postOperationForm.controls.id.setValue(res.id);
					},
					error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
				})
			);
	}

	private _updateAnesthetistNotePostOp(): Observable<AnesthetistNotePostOpView> {
		return this._orPatientListWrapperService
			.updateAnesthetistNotePostOp(
				this.postOperationForm.value.id!,
				AnesthetistNotePostOperationPayload.mapFromFormModel(this._requestId, {
					...this.postOperationForm.value,
					vitalSignData: this._vitalSignInputTable.getFormValue(),
					intakeMonitoringData: this._intakeAndOutputInputTable.getIntakeFormValue(),
					outputMonitoringData: this._intakeAndOutputInputTable.getOutputFormValue(),
					postAnestheticRecoveryScorePhysical:
						this._anesthetistRecoveryScoreFirstComponentRef.basicFormArray.controls.map(element => element.value),
					postAnestheticRecoveryScoreDischarge:
						this._anesthetistRecoveryScoreSecondComponentRef.basicFormArray.controls.map(element => element.value),
					problemRemarks: this._anesthetistRecoveryRemarkComponentRef.basicFormArray.controls.map(
						element => element.value
					)
				})
			)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {}),
				tap({
					next: res => {},
					error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
				})
			);
	}

	private _getAnesthetistRecoveryScoreFirstEnums(): string[] {
		return ["Date & Time", "Activity", "Respiration", "Circulation", "Consciousness", "SpO2 / Color", "Total  Score"];
	}

	private _getAnesthetistRecoveryScoreSecondEnums(): string[] {
		return ["Date & Time", "Nausea / Vomiting", "Pain (NRS)", "Bleeding", "RN", "Total  Discharge Score"];
	}

	private _getAnesthetistRecoveryRemarkEnums(): string[] {
		return ["Date & Time", "Remark"];
	}
}
