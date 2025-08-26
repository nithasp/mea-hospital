import { debounceTime } from "rxjs";
import { isArray } from "lodash";

import { CommonModule } from "@angular/common";
import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	Output,
	SimpleChanges,
	ViewEncapsulation
} from "@angular/core";
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatMenuModule } from "@angular/material/menu";
import { MatTabChangeEvent, MatTabsModule } from "@angular/material/tabs";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEBOUNCE_TIME } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { getFilterFromSessionStorage, setFilterInSessionStorage } from "@shared/functions/filter.functions";
import { isFilterFormEmpty } from "@shared/functions/form.functions";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterConfigTabs,
	IFilterData,
	IFilterDateTimeConfig,
	IFilterGroupCheckSelectConfig,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig,
	IFilterInputConfig
} from "@shared/models/interfaces/computed/IFilter";
import { GlobalErrorHandlerService } from "@shared/services/global-services/state/global-error-handler.service";
import { ButtonComponent } from "@ui/button/button.component";
import {
	GroupCheckSelectForm,
	GroupCheckSelectFormModel
} from "@ui/controls/group-check-select/group-check-select.form";
import { GroupDateComponent } from "@ui/controls/group-date/group-date.component";
import { GroupDateForm, GroupDateFormModel } from "@ui/controls/group-date/group-date.form";
import { GroupSelectSearchComponent } from "@ui/controls/group-select-search/group-select-search.component";
import {
	GroupSelectSearchForm,
	GroupSelectSearchFormModel
} from "@ui/controls/group-select-search/group-select-search.form";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputDateRangeFormModel } from "@ui/controls/input-date-range/input-date-range.form";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { MultipleInputCheckboxComponent } from "@ui/controls/multiple-input-checkbox/multiple-input-checkbox.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

import { MasterSelectComponent } from "../master-select/master-select.component";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

@Component({
	selector: "app-page-filters-compact-tabs",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		GroupSelectSearchComponent,
		ButtonComponent,
		MatMenuModule,
		IconComponent,
		SelectComponent,
		MasterSelectComponent,
		GroupDateComponent,
		InputTextComponent,
		InputDateComponent,
		InputDateRangeComponent,
		MultipleInputCheckboxComponent,
		TextBadgeComponent,
		MatTabsModule,
		TabComponent,
		InputRadioComponent,
		MatDatepickerModule
	],
	encapsulation: ViewEncapsulation.None,
	templateUrl: "./page-filters-compact-tabs.component.html",
	styleUrls: ["./page-filters-compact-tabs.component.scss"]
})
export class PageFiltersCompactTabsComponent extends BaseComponent implements OnChanges {
	@Input() listingTileEnum: string;
	@Input() filterFormData: IFilterData;
	@Input() storeFilterData = true;
	@Input() showMultiLabelName: boolean;
	@Input() showSearchBox: boolean = true;
	@Input() isManageSize: boolean = false;
	@Input() isReset: boolean = false;
	@Input() clearText: string = "";
	@Output() filtersChanged = new EventEmitter<IFilterData>();
	@Output() submitFilterChange = new EventEmitter<IFilterData>();
	@Output() filtersEmpty = new EventEmitter<boolean>();

	// @ViewChild("tab1") tab1TemplateRef: TemplateRef<any>;
	// @ViewChild("tab2") tab2TemplateRef: TemplateRef<any>;
	// @ViewChild("tab3") tab3TemplateRef: TemplateRef<any>;

	// tabs: ITab[] = [];

	_filters: IFilterConfig[] = [];
	filterForm = this.fb.group({});

	_tabFilters: IFilterConfigTabs[] = [];
	filterEnum = FilterEnum;

	resetFlag: boolean = false;
	selectedFilterCount: number = 0;

	requestDates: IRadio[] = [
		{
			label: "Exact Date",
			value: ""
		},
		{
			label: "Date Range",
			value: ""
		}
	];

	constructor(private fb: FormBuilder, private globalErrorHandlerService: GlobalErrorHandlerService) {
		super();
	}

	// ngAfterViewInit() {
	// 	this.tabs = [
	// 		{ label$: of("Tab 1"), contentTemplate: this.tab1TemplateRef },
	// 		{ label$: of("Tab 2"), contentTemplate: this.tab2TemplateRef },
	// 		{ label$: of("Tab 3"), contentTemplate: this.tab3TemplateRef }
	// 	];
	// }

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["isReset"] && !changes["isReset"].firstChange) {
			this.resetFilter();
		}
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

	private _initializeForm() {
		this.filterForm = this.fb.group({});
		this._filters.forEach(filter => {
			if (filter.isTabFilterConfig && filter.tabFilters?.length) {
				filter.tabFilters.forEach(tabFilter => {
					this._tabFilters.push(tabFilter);
					tabFilter.filters.forEach(childFilter => {
						this.updateTabControls(childFilter);
					});
				});
			} else {
				this.updateFormControls(filter);
			}
		});
		this.onFilterChanges();
		this._setFilterDefaultValue();
	}

	updateTabControls(filter: IFilterConfig) {
		if (filter.isTabFilterConfig && filter.tabFilters?.length) {
			filter.tabFilters.forEach(tabFilter => {
				tabFilter.filters.forEach(childFilter => {
					this.updateTabControls(childFilter);
				});
			});
		} else {
			this.updateFormControls(filter);
		}
	}

	updateFormControls(filter: IFilterConfig) {
		const formControlName = filter.name;
		if (filter.isGroupControl) {
			if (filter.type === "group_check_select") {
				this.filterForm.addControl(formControlName, new FormGroup<GroupCheckSelectForm>(new GroupCheckSelectForm()));
			} else if (filter.type === "group_select_search") {
				this.filterForm.addControl(formControlName, new FormGroup<GroupSelectSearchForm>(new GroupSelectSearchForm()));
			} else if (filter.type === "group_date") {
				this.filterForm.addControl(formControlName, new FormGroup<GroupDateForm>(new GroupDateForm()));
			}
		} else {
			this.filterForm.addControl(formControlName, new FormControl(null));
		}

    if (((filter.config as IFilterAutoCompleteConfig).dependsOn ?? []).length) {
      const config = filter.config as IFilterAutoCompleteConfig;
      this._setUpDependency(config);
    }
	}
	onFilterChanges() {
		this.filterForm.valueChanges.pipe(debounceTime(DEBOUNCE_TIME), this.pickUntil()).subscribe(response => {
			this.updateSelectedFilterCount();
			// this.submitFilterChange.emit(this.filterForm.value as IFilterData);
		});

		if (this._tabFilters && this._tabFilters.length) {
			this._tabFilters.forEach(item => {
				if (item.filters && item.filters.length) {
					item.filters.forEach(filter => {
						if ((filter.config as any)?.isIndenpendent) {
							this.filterForm
								.get(filter.name)
								?.valueChanges.pipe(debounceTime(DEBOUNCE_TIME), this.pickUntil())
								.subscribe(response => {
									this.submitFilterChange.emit(this.filterForm.value as IFilterData);
									this.manageDependantFilters(filter.name);
								});
						}
					});
				}
			});
		}
	}

	manageDependantFilters(filterControl: FilterEnum) {
		if (this._tabFilters && this._tabFilters.length) {
			this._tabFilters.forEach(item => {
				if (item.filters && item.filters.length) {
					item.filters.forEach(filter => {
						if ((filter.config as any)?.isDependent && (filter.config as any)?.dependsOn.includes(filterControl)) {
							(filter.config as any).isReset = !(filter.config as any).isReset;
							this.filterForm.get(filter.name)?.reset();
						}
					});
				}
			});
		}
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
			} else if (filter.type === "date-range" && (filter.config as IFilterDateTimeConfig).defaultValue) {
				this.getFormControl(filter.name).patchValue({
					begin: ((filter.config as IFilterDateTimeConfig).defaultValue as IDateRange).begin,
					end: ((filter.config as IFilterDateTimeConfig).defaultValue as IDateRange).end
				});
			} else if (filter.type === "search" && (filter.config as IFilterInputConfig).defaultValue) {
				this.getFormControl(filter.name).patchValue((filter.config as IFilterInputConfig).defaultValue);
			} else if (filter.type === "date" && (filter.config as IFilterDateTimeConfig).defaultValue) {
				this.getFormControl(filter.name).patchValue((filter.config as IFilterDateTimeConfig).defaultValue);
			} else if (filter.type === "autocomplete" && (filter.config as IFilterAutoCompleteConfig).defaultValue) {
				// TODO: need to set default value for autocomplete
				// this.getFormControl(filter.name).patchValue((filter.config as IFilterDateTimeConfig).defaultValue);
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
		this.selectedFilterCount = 0;
		this.resetFlag = !this.resetFlag;
		this.filterForm.reset([], { onlySelf: true, emitEvent: false });
		const formValue = this.filterForm.value as IFilterData;
		this.globalErrorHandlerService.clearLoadingError();
		this.filtersEmpty.emit(true);
		this.filtersChanged.emit(formValue);
		if (this.listingTileEnum === currentOrigin) {
			setFilterInSessionStorage(this.listingTileEnum, formValue, true);
		}
	}

	updateSelectedFilterCount() {
		this.selectedFilterCount = 0;
		const formData: { [key: string]: any } = this.filterForm.value as IFilterData;
		for (const key in formData) {
			if (key.startsWith("groupDate")) {
				this.checkGroupDate(formData[key]);
			}
			// else if (key.startsWith("groupSelectSearch")) {
			// 	this.checkGroupSelectSearch(formData[key]);
			// }
			else if (key.startsWith("groupCheckSelect")) {
				this.checkGroupCheckSelect(formData[key]);
			} else if (
				key.startsWith("textInput") ||
				key.startsWith("autocompleteInput") ||
				key.startsWith("autocompleteMasterInput") ||
				key.startsWith("dateInput") ||
				key.startsWith("multipleCheckbox")
			) {
				this.checkFilter(formData[key]);
			} else if (key.startsWith("dateRangeInput")) {
				this.checkDateRange(formData[key]);
			} else if (key.startsWith("radioInput")) {
				this.checkRadio(formData[key]);
			}
		}
	}

	checkGroupDate(groupDate: GroupDateFormModel) {
		if (groupDate.selectedDate) {
			this.selectedFilterCount++;
		} else if (groupDate.selectedDateRange && groupDate.selectedDateRange.begin && groupDate.selectedDateRange.end) {
			this.selectedFilterCount++;
		}
	}
	checkGroupSelectSearch(groupSearch: GroupSelectSearchFormModel) {
		if (groupSearch.selectedItemId) {
			this.selectedFilterCount++;
		} else if (groupSearch.selectedItemIds && groupSearch.selectedItemIds.length) {
			this.selectedFilterCount++;
		}
	}
	checkGroupCheckSelect(groupCheck: GroupCheckSelectFormModel) {
		if (groupCheck.selectedCheckbox) {
			this.selectedFilterCount++;
		} else if (groupCheck.selectedDropdown) {
			this.selectedFilterCount++;
		}
	}
	checkDateRange(dateRange: InputDateRangeFormModel) {
		if (dateRange && dateRange.begin && dateRange.end) {
			this.selectedFilterCount++;
		}
	}
	checkRadio(radioData: boolean) {
		if (radioData !== undefined) {
			this.selectedFilterCount++;
		}
	}
	checkFilter(filterData: string | string[] | number | number[] | boolean) {
		if (
			(isArray(filterData as Array<string | number>) && (filterData as Array<string | number>).length) ||
			(!isArray(filterData as Array<string | number>) && filterData)
		) {
			this.selectedFilterCount++;
		}
	}

	onTabChange(event: MatTabChangeEvent) {
		const element = document.getElementById(`grpTab${event.index}`) as HTMLElement;
		if (element) {
			(element.parentElement as HTMLElement).style.visibility = "visible";
			(element.parentElement as HTMLElement).style.display = "block";
		}
	}

  private _setUpDependency(config : IFilterAutoCompleteConfig) {
		for (const dependencyName of config.dependsOn) {
			this.getFormControl(dependencyName).valueChanges.pipe(this.pickUntil()).subscribe(res => {
        config.dependencyCb(dependencyName, res);
        config.isReset = !config.isReset;
      });
		}
	}
}
