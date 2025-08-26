import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatCardModule } from "@angular/material/card";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { getCurrentLocalDateTime, getStartOfPreviousMonth } from "@shared/functions/date.functions";
import { LabGroupFrom } from "@shared/models/forms/corp-lab-group.form";
import { LabItemForm } from "@shared/models/forms/corp-lab-item.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	standalone: true,
	selector: "app-lab-status-conditions",
	templateUrl: "./lab-status-conditions.component.html",
	styleUrls: ["./lab-status-conditions.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }],
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		CardComponent,
		InputTextComponent,
		SelectComponent,
		CardInnerComponent,
		InputSlideToggleComponent,
		InputRadioComponent,
		InputDateComponent,
		ButtonComponent,
		IconComponent,
		MatCardModule
	]
})
export class LabStatusConditionsComponent extends BaseComponent implements OnInit {
	@Input() actionsName: string = "";
	@Input() historyCheckTimeUnit: AutoCompleteOption<any>[] = [];
	@Input() labStatusConditionsFormControl: FormGroup<LabItemForm> | FormGroup<LabGroupFrom>;
	@Input() startDate = getCurrentLocalDateTime();
	@Input() disableHistory: boolean;
	@Input() disableRequiredForm: boolean;
	no_expiry: string | boolean | null = true;
	todayDate = getCurrentLocalDateTime();
	lastMonth = getStartOfPreviousMonth();
	isEdit: boolean = false;
	isFirst: boolean = true;
	activeStatus: boolean = false;

	listRadio: IRadio[] = [
		{
			label: "No Expiry Date",
			thaiLabel: "ไม่มีวันหมดอายุ",
			value: "no_expiry_date",
			checked: true
		},
		{
			label: "Set Period",
			thaiLabel: "กำหนดระยะเวลา",
			value: "set_period"
		}
	];
	constructor(private labCatalogService: CropLabCatalogWrapperService, private activateRoute: ActivatedRoute) {
    super()
  }

	ngOnInit(): void {
		this.labStatusConditionsFormControl.patchValue({
			no_expiry: this.no_expiry
		});
		this.labStatusConditionsFormControl.controls.no_expiry.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.no_expiry = res;
			if (res) {
				this.listRadio[0].checked = true;
				this.listRadio[1].checked = false;
				this.labStatusConditionsFormControl.controls["end_date"].clearValidators();
			} else {
				this.listRadio[1].checked = true;
				this.listRadio[0].checked = false;
				this.labStatusConditionsFormControl.controls["end_date"].setValidators([Validators.required]);
			}
			this.labStatusConditionsFormControl.updateValueAndValidity();
		});

		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			if (!!params.id) {
				this.isEdit = true;
			}
		});
		this.labStatusConditionsFormControl.controls.active_status.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.isFirst = false;
			this.activeStatus = Boolean(res);
		});
	}

	onSelectedData(data: string) {
		if (data === "set_period") {
			this.no_expiry = false;
			this.labStatusConditionsFormControl.controls["end_date"].setValidators([Validators.required]);
		} else {
			this.no_expiry = true;
			this.labStatusConditionsFormControl.controls["end_date"].clearValidators();
		}
		this.labStatusConditionsFormControl.updateValueAndValidity();
		this.labStatusConditionsFormControl.patchValue({
			no_expiry: this.no_expiry
		});
	}

	public incomeTypeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "english_name",
		is_active: 1
	};

	public slpCodeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "slp_type",
		is_active: 1
	};

	public requiredFormFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "form_name",
		is_active: 1
	};

	public accountCodeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "account_code",
		is_active: 1
	};

	incomeTypeFilterAPi = (filters: ICommonFiltersV2 | any) => {
		return this.labCatalogService.getAutoCompleteIncomeType(filters);
	};

	slpCodeFilterAPi = (filters: ICommonFiltersV2 | any) => {
		return this.labCatalogService.getAutoCompleteSlpCode(filters);
	};

	requiredFormApi = (filters: ICommonFiltersV2 | any) => {
		return this.labCatalogService.getAutoCompleteRequiredForm(filters);
	};

	accountCodeFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.labCatalogService.getAuoCompleteAccountCode(filter);
	};

	toggleCheckHistory(data: MatSlideToggleChange) {
		if (data.checked) {
			this.labStatusConditionsFormControl.controls["check_history_day"].setValidators([
				Validators.required,
				Validators.pattern(/^[0-9]+$/)
			]);
			this.labStatusConditionsFormControl.controls["check_history_time_unit"].setValidators([
				Validators.required,
				Validators.pattern(/^[0-9]+$/)
			]);
		} else {
			if (!this.isEdit) {
				this.labStatusConditionsFormControl.controls["check_history_day"].reset();
			}
			this.labStatusConditionsFormControl.controls["check_history_day"].clearValidators();
			this.labStatusConditionsFormControl.controls["check_history_time_unit"].clearValidators();
		}
		this.disableHistory = !data.checked;
		this.labStatusConditionsFormControl.updateValueAndValidity();
	}

	toggleRequiredForm(data: MatSlideToggleChange) {
		if (data.checked) {
			this.labStatusConditionsFormControl.controls["required_form"].enable();
		} else {
			if (!this.isEdit) {
				this.labStatusConditionsFormControl.controls["required_form"].reset();
			}
			this.labStatusConditionsFormControl.controls["required_form"].clearValidators();
		}
		this.disableRequiredForm = !data.checked;
		this.labStatusConditionsFormControl.updateValueAndValidity();
	}

	get startMinDate() {
		if (this.isFirst && this.isEdit) return null;
		else if (!this.activeStatus) return null;
		else return this.todayDate;
	}

	get startMaxDate() {
		return null;
	}
}
