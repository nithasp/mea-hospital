import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { FilterEnum } from "@shared/enums/filter.enum";
import { getFilterFromSessionStorage, setFilterInSessionStorage } from "@shared/functions/filter.functions";
import { isFilterFormEmpty } from "@shared/functions/form.functions";
import { isNullOrUndefined } from "@shared/functions/utility.functions";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterDateTimeConfig,
	IFilterGroupCheckSelectConfig,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig,
	IFilterInputConfig
} from "@shared/models/interfaces/computed/IFilter";
import { GlobalErrorHandlerService } from "@shared/services/global-services/state/global-error-handler.service";
import { ButtonComponent } from "@ui/button/button.component";
import { GroupCheckSelectComponent } from "@ui/controls/group-check-select/group-check-select.component";
import { GroupCheckSelectForm } from "@ui/controls/group-check-select/group-check-select.form";
import { GroupDateComponent } from "@ui/controls/group-date/group-date.component";
import { GroupDateForm } from "@ui/controls/group-date/group-date.form";
import { GroupSelectSearchComponent } from "@ui/controls/group-select-search/group-select-search.component";
import { GroupSelectSearchForm } from "@ui/controls/group-select-search/group-select-search.form";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-page-filters",
	standalone: true,
	templateUrl: "./page-filters.component.html",
	styleUrls: ["./page-filters.component.scss"],
	imports: [
		CommonModule,
		ReactiveFormsModule,
		ButtonComponent,
		IconComponent,
		SelectComponent,
		TranslocoModule,
		GroupCheckSelectComponent,
		GroupSelectSearchComponent,
		MasterSelectComponent,
		GroupDateComponent,
		InputTextComponent,
		InputDateComponent
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class PageFiltersComponent extends BaseComponent implements OnChanges {
	@Input() listingTileEnum: string;
	@Input() filterFormData: IFilterData;
	@Input() setDefaultValueAfterReset = false;
	@Input() storeFilterData = true;
	@Input() regexPattern: RegExp | null;
	@Input() showFilterRefresh: boolean = true;

	@Output() filtersReset = new EventEmitter<IFilterData>();
	@Output() filtersChanged = new EventEmitter<IFilterData>();
	@Output() filtersEmpty = new EventEmitter<boolean>();
	resetFlag: boolean = false;
	filterForm = this.fb.group({});
	filterEnum = FilterEnum;

	_filters: IFilterConfig[] = [];

	constructor(private fb: FormBuilder, private globalErrorHandlerService: GlobalErrorHandlerService) {
		super();
	}

	@Input() set filterConfig(value: IFilterConfig[]) {
		if (Array.isArray(value) && value.length) {
			this._filters = value || [];
			this._initializeForm();
			if (this.filterFormData) {
				this.filterForm.patchValue({ ...this.filterFormData });
			}
		}
	}

	getFormControl(formControlName: string): FormControl {
		return this.filterForm.get(formControlName) as FormControl;
	}

	getFormControlValue(formControlName: string): any {
		return this.getFormControl(formControlName)?.value;
	}

	getFormGroup(formControlName: string): FormGroup {
		return this.filterForm.get(formControlName) as FormGroup;
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["filterFormData"] && this.filterForm && !!changes["filterFormData"].currentValue) {
			const formValue = changes["filterFormData"].currentValue;
			this.filterForm.patchValue({ ...formValue });
			if (this.storeFilterData) {
				setFilterInSessionStorage(this.listingTileEnum, formValue, isFilterFormEmpty(formValue, ["selectedItemId"]));
			}
			this.filtersChanged.emit(formValue);
		}
	}

	applyFilter() {
		let formValue = this.filterForm.value as IFilterData;
		/* Trimming the formValue before emitting to avoid whitespaces */
		formValue = JSON.parse(
			JSON.stringify(formValue, (key, value) => {
				if (typeof value === "string") {
					return value.trim();
				}
				return value;
			})
		);
		this.globalErrorHandlerService.clearLoadingError();
		this.filtersChanged.emit(formValue);
		this.filtersEmpty.emit(isFilterFormEmpty(formValue, ["selectedItemId"]));
		if (this.storeFilterData) {
			setFilterInSessionStorage(this.listingTileEnum, formValue, isFilterFormEmpty(formValue, ["selectedItemId"]));
		}
	}

	resetFilter() {
		const currentOrigin = getFilterFromSessionStorage()?.origin;
		this.resetFlag = !this.resetFlag;
		this.filterForm.reset([], { onlySelf: true, emitEvent: false });
		this.globalErrorHandlerService.clearLoadingError();
		if (this.setDefaultValueAfterReset) {
			this._setFilterDefaultValue();
		}
		const formValue = this.filterForm.value as IFilterData;
		this.filtersReset.emit(formValue);
		this.filtersChanged.emit(formValue);
		this.filtersEmpty.emit(true);
		if (this.listingTileEnum === currentOrigin) {
			setFilterInSessionStorage(this.listingTileEnum, formValue, true);
		}
	}

	private _initializeForm() {
		this.filterForm = this.fb.group({});
		this._filters.forEach(x => {
			const formControlName = x.name;
			if (x.isGroupControl) {
				if (x.type === "group_check_select") {
					this.filterForm.addControl(formControlName, new FormGroup<GroupCheckSelectForm>(new GroupCheckSelectForm()));
				} else if (x.type === "group_select_search") {
					this.filterForm.addControl(
						formControlName,
						new FormGroup<GroupSelectSearchForm>(new GroupSelectSearchForm())
					);
				} else if (x.type === "group_date") {
					this.filterForm.addControl(formControlName, new FormGroup<GroupDateForm>(new GroupDateForm()));
				}
			} else {
				this.filterForm.addControl(formControlName, new FormControl(null));
			}
		});
		this._setFilterDefaultValue();
	}

	private _setFilterDefaultValue() {
		this._filters.forEach(filter => {
			if (
				filter.type === "group_select_search" &&
				(filter.config as IFilterGroupSelectSearchConfig)?.defaultSelectedItem
			) {
				this.getFormControl(filter.name).patchValue({
					selectedItemId: (filter.config as IFilterGroupSelectSearchConfig)?.defaultSelectedItem?.id,
					searchText: ""
				});
			} else if (filter.type === "group_date" && (filter.config as IFilterGroupDateConfig)?.defaultValue) {
				this.getFormControl(filter.name).patchValue({
					selectedItemId: (filter.config as IFilterGroupDateConfig)?.defaultValue?.id,
					selectedDate: null,
					selectedDateRange: null
				});
			} else if (filter.type === "search" && (filter.config as IFilterInputConfig).defaultValue) {
				this.getFormControl(filter.name).patchValue((filter.config as IFilterInputConfig).defaultValue);
			} else if (filter.type === "date" && (filter.config as IFilterDateTimeConfig).defaultValue) {
				this.getFormControl(filter.name).patchValue((filter.config as IFilterDateTimeConfig).defaultValue);
			} else if (
				filter.type === "autocomplete" &&
				!isNullOrUndefined((filter.config as IFilterAutoCompleteConfig).defaultValue)
			) {
				this.getFormControl(filter.name).patchValue((filter.config as IFilterAutoCompleteConfig).defaultValue);
			} else if (
				filter.type === "group_check_select" &&
				(filter.config as IFilterGroupCheckSelectConfig).defaultValue
			) {
				this.getFormControl(filter.name).patchValue({
					// checkbox: false,
					// dropdown: (filter.config as IFilterGroupedCheckSelectConfig).defaultValue.obs$
				});
			}
		});
	}
}
