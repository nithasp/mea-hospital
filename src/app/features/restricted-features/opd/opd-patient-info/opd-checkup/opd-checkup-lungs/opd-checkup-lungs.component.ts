import { Component, Input } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY, TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import {
	OpdCheckupLungAbnormalSeverityEnum,
	OpdCheckupLungAbnormalSummaryEnum,
	OpdCheckupLungSummaryEnum
} from "@shared/enums/opd-checkup.enum";
import { OpdCheckupLungsForm, OpdCheckupLungsFormModel } from "@shared/models/forms/opd-checkup-lungs.form";
import { OpdCheckupForm } from "@shared/models/forms/opd-checkup.form";
import { OpdCheckupViewModel } from "@shared/models/view/opd-checkup.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { forkJoin } from "rxjs";

@Component({
	selector: "app-opd-checkup-lungs",
	templateUrl: "./opd-checkup-lungs.component.html",
	styleUrl: "./opd-checkup-lungs.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class OpdCheckupLungsComponent extends BaseComponent {
	@Input() checkUpDetail: OpdCheckupViewModel;
	@Input() checkUpForm: FormGroup<OpdCheckupForm>;

	public isEnumLoading = false;
	public summaryOptions: Array<AutoCompleteOption<any>> = [];
	public abnormalTypeOptions: Array<AutoCompleteOption<any>> = [];
	public lungSeverityOptions: Array<AutoCompleteOption<any>> = [];
	public summaryRadioData: IRadio[] = [];
	public abnormalTypeRadioData: IRadio[] = [];
	public lungSeverityRadioData: IRadio[] = [];

	public summaryEnum = OpdCheckupLungSummaryEnum;
	public abnormalSummaryEnum = OpdCheckupLungAbnormalSummaryEnum;
	public abnormalSeverityEnum = OpdCheckupLungAbnormalSeverityEnum;

	public abnormalEnumID: number;
	public restrictiveEnumID: number;
	public obstructiveEnumID: number;
	public statusForSeverity: Map<string, string> = new Map(
		Object.entries({
			Mild: "primary",
			Moderate: "danger",
			Severe: "error"
		})
	);
	public columns: any[] = [];
	public messageMaxChar = TEXT_AREA_MAX_CHARS;
  public restrictiveSeverityFormControl = new FormControl();
  public obstructiveSeverityFormControl = new FormControl();

	constructor(
    public fb: FormBuilder, 
    private sharedWrapperService: SharedWrapperService,
    private translocoService: TranslocoService
  ) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData();
	}

  ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public getEnumData() {
		this.isEnumLoading = true;

		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_LUNG_SUMMARY_RESULT }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_LUNG_ABNORMAL_TYPE }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_LUNG_SEVERITY })
		]).subscribe({
			next: ([summaryOptions, abnormalTypeOptions, lungSeverityOptions]) => {
				this.summaryOptions = summaryOptions;
				this.abnormalTypeOptions = abnormalTypeOptions;
				this.lungSeverityOptions = lungSeverityOptions;

				this.summaryOptions.forEach(_x => {
					this.summaryRadioData.push({
						value: _x.id,
						label: _x.value.toString(),
						thaiLabel: _x.thaiValue?.toString() ?? ""
					});
				});

				this.abnormalTypeOptions.forEach(_x => {
					this.abnormalTypeRadioData.push({
						value: _x.id,
						label: _x.value.toString(),
						thaiLabel: _x.thaiValue?.toString() ?? ""
					});
				});

				this.lungSeverityOptions.forEach(_x => {
					this.lungSeverityRadioData.push({
						value: _x.id,
						label: _x.value.toString(),
						thaiLabel: _x.thaiValue?.toString() ?? "",
						status: this.statusForSeverity.get(_x.value.toString())
					});
				});

				this.abnormalEnumID = this.summaryOptions.find(_x => _x.value === this.summaryEnum.ABNORMAL)?.id;
				this.restrictiveEnumID = this.abnormalTypeOptions.find(
					_x => _x.value === this.abnormalSummaryEnum.RESTRICTIVE
				)?.id;
				this.obstructiveEnumID = this.abnormalTypeOptions.find(
					_x => _x.value === this.abnormalSummaryEnum.OBSTRUCTIVE
				)?.id;

        this.initLungsFormValues();
			},
			complete: () => (this.isEnumLoading = false)
		});
	}

	public onSummaryChanges(): void {
		this.lungsFormGroup.controls.summary_abnormal_type_id.setValue(null);
    if(this.abnormalEnumID === this.lungsFormGroup.controls.summary_type_id.value) {
      this.lungsFormGroup.controls.summary_abnormal_type_id.setValidators(Validators.required);
    }
    this.onAbnormalSummaryChanges();
	}

	public onAbnormalSummaryChanges(): void {
    this.restrictiveSeverityFormControl.setValue(null);
    this.obstructiveSeverityFormControl.setValue(null);
		this.lungsFormGroup.controls.abnormal_type_id.setValue(null);

    if(this.restrictiveEnumID === this.lungsFormGroup.controls.summary_abnormal_type_id.value) {
      this.restrictiveSeverityFormControl.setValidators(Validators.required);
      this.lungsFormGroup.controls.summary_abnormal_type_id.setErrors({ custom: true });
    } else if(this.obstructiveEnumID === this.lungsFormGroup.controls.summary_abnormal_type_id.value) {
      this.obstructiveSeverityFormControl.setValidators(Validators.required);
      this.lungsFormGroup.controls.summary_abnormal_type_id.setErrors({ custom: true });
    }
	}

  public onAbnormalTypeSeverityChanges(value: number): void {
		this.lungsFormGroup.controls.abnormal_type_id.setValue(value);
    this.lungsFormGroup.controls.summary_abnormal_type_id.clearValidators();
    this.lungsFormGroup.controls.summary_abnormal_type_id.updateValueAndValidity();
	}

	public get lungsFormGroup(): FormGroup<OpdCheckupLungsForm> {
		return this.checkUpForm.controls.lung_examination as FormGroup;
	}

  private initLungsFormValues(): void {
    if(this.restrictiveEnumID === this.lungsFormGroup.controls.summary_abnormal_type_id.value) {
      this.restrictiveSeverityFormControl.setValue(this.lungsFormGroup.controls.abnormal_type_id.value);
    } else if(this.obstructiveEnumID === this.lungsFormGroup.controls.summary_abnormal_type_id.value) {
      this.obstructiveSeverityFormControl.setValue(this.lungsFormGroup.controls.abnormal_type_id.value);
    }
	}


	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("fvc_l", {}, "opd"),
				valueFieldPath: ["fvc_l"],
				fieldId: "fvc_l",
        width: "5rem",
				minWidth: "5rem",
				maxWidth: "5rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("fvc", {}, "opd"),
				valueFieldPath: ["fvc"],
				fieldId: "fvc",
        width: "5rem",
				minWidth: "5rem",
				maxWidth: "5rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("fev", {}, "opd"),
				valueFieldPath: ["fev"],
				fieldId: "fev",
        width: "5rem",
				minWidth: "5rem",
				maxWidth: "5rem"
			},
		];
	}
}
