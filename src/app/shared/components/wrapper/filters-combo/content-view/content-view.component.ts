import { debounceTime, distinctUntilChanged, Observable, switchMap } from "rxjs";
import { Options } from "@angular-slider/ngx-slider";
import { HelperSelectionService } from "src/app/features/restricted-features/corporate-management/pharmacy-catalog/pharmacy-item/pharmacy-item-list/helper-selection.service";

import { CommonModule } from "@angular/common";
import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { IFilterData } from "@shared/models/interfaces/computed/IFilter";
import {
	IFiltersComboCheckbox,
	IFiltersComboConfig,
	IFiltersComboGroupDate,
	IFiltersComboSliderToggle,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { ButtonComponent } from "@ui/button/button.component";
import { GroupDateComponent } from "@ui/controls/group-date/group-date.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputRangeSliderComponent } from "@ui/controls/input-range-slider/input-range-slider.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { SelectComplaxComponent } from "@ui/controls/select-complax/select-complax.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { FiltersComboStateService } from "../filters-combo-state.service";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";

@Component({
    standalone: true,
    selector: "app-content-view",
    templateUrl: "./content-view.component.html",
    styleUrls: ["./content-view.component.scss"],
    providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }],
    imports: [
        CommonModule,
        TranslocoModule,
        TextTitleComponent,
        GroupDateComponent,
        InputDateComponent,
        InputDateRangeComponent,
        InputSlideToggleComponent,
        InputRangeSliderComponent,
        InputCheckboxComponent,
        ReactiveFormsModule,
        InputTextComponent,
        IconComponent,
        ButtonComponent,
        SelectComponent,
        ScrollDirective,
        SelectComplaxComponent,
        CascadeSelectComponent
    ]
})
export class ContentViewComponent extends BaseComponent implements OnInit, OnDestroy {
	@Input() filtersConfig: IFiltersComboConfig[];
	@Input() filterComboForm = this.fb.group({});
	@Input() filterTabs: IFiltersComboTabListConfig[] = [];
	@Input() selectedTabIndex = 0;
	@Input() selectedFilterCount: number = 0;
	@Input() checkBoxStatus: string = "checkbox-group combo-custom-checkbox";
	@Output() selectionChanged = new EventEmitter<{ filterId: string; value: any }>();

	public filterComboEnum = FiltersComboEnum;

	sliderOptionConfig: Options = {
		floor: 0,
		ceil: 10,
		hideLimitLabels: true,
		hidePointerLabels: true
	};

	public resetFlag: boolean = false;
	public isClearSelection: boolean | null = false;
	public searchText = new FormControl("");
	public scrollEnum = ScrollTypeEnum;
	filteredCheckboxes: any[] = [];

	filteredAutocompleteOptions: { [key: string]: AutoCompleteOption<any>[] } = {};
	@Input() filterItems: any;

	constructor(
		private fb: FormBuilder,
		private filtersComboStateService: FiltersComboStateService,
		private changeDetectorRef: ChangeDetectorRef,
		private helperSelectionService: HelperSelectionService
	) {
		super();
	}

	ngOnInit(): void {
		this.scrollListener(ScrollTypeEnum.COMBO_FILTERS, 30, 15, () => {
			const tabFiltersConfig = this.filterTabs[this.selectedTabIndex]?.tabFiltersConfig[0]
				.filterConfig as unknown as IFiltersComboCheckbox<any>;
			this.filtersComboStateService.setScrollIdentifier(tabFiltersConfig.id);
		});
		this.filtersComboStateService.resetValue$.subscribe(res => {
			this.isClearSelection = res;
		});
	}

	ngAfterViewInit(): void {
		this._initFilterValueListener();
		this._initFilterResetListener();
		this.filtersComboStateService.resetValue$.subscribe(res => {
			this.isClearSelection = res;
		});
	}

	public _initFilterValueListener() {
		this.filterComboForm.valueChanges.subscribe(res => {
			let formValue = this.filterComboForm.value;
			formValue = JSON.parse(
				JSON.stringify(formValue, (key, value) => {
					if (typeof value === "string") {
						return value.trim();
					}
					return value;
				})
			);
			this.filtersComboStateService.setFiltersValue(formValue);
		});
	}

	public _initFilterResetListener() {
		this.filtersComboStateService.resetValue$.pipe(this.pickUntil()).subscribe(res => {
			if (!res) return;
			this.selectedFilterCount = 0;
			this.resetFlag = true;
			Object.keys(this.filterComboForm.controls).forEach(controlName => {
				const control = this.filterComboForm.get(controlName);
				if (control instanceof FormArray) {
					control.controls.forEach((arrayControl: any) => {
						if (arrayControl?.controls?.checked) {
							arrayControl?.controls.checked.setValue(false);
						}
					});
				} else {
					control?.reset();
				}
			});
			const formValue = this.filterComboForm.value;
			this.filtersComboStateService.setFiltersValue(formValue);
		});
	}

	getFormControl(formControlName: string): FormControl {
		return (this.filterComboForm.get(formControlName) as FormControl) || new FormControl();
	}

	getFormControlValue(formControlName: string): any {
		return this.getFormControl(formControlName)?.value;
	}

	getFormGroup(formControlName: string): FormGroup {
		return this.filterComboForm.get(formControlName) as FormGroup;
	}

	getCheckboxesControls(formArrayName: string): FormGroup[] {
		const formArray = this.filterComboForm.get(formArrayName) as FormArray;
		return (formArray?.controls as FormGroup[]) ?? [];
	}

	getAutocompleteControls(formArrayName: string): any {
		const formArray = this.filterComboForm.get(formArrayName) as FormArray;
		return formArray.value;
	}

	private updateSelectedCountOnInit(formControlName: string): void {
		const checkboxesArray = this.filterComboForm.get(formControlName) as FormArray;
		this.selectedFilterCount = checkboxesArray.controls
			.map(control => (control.get("checked") as FormControl).value)
			.filter(checked => checked).length;
	}

	checkboxChanged(filterType: string, isChecked: boolean, index: number): void {
		const checkboxesArray = this.filterComboForm.get(filterType) as FormArray | null;

		if (!checkboxesArray) {
			console.error(`The form array for ${filterType} does not exist.`);
			return;
		}
		const checkboxFormGroup = checkboxesArray.at(index) as FormGroup;
		const checkedControl = checkboxFormGroup.get("checked") as FormControl;
		checkedControl.setValue(isChecked);
		// Recalculate the count
		this.selectedFilterCount = checkboxesArray.controls
			.map(ctrl => (ctrl.get("checked") as FormControl | null)?.value || false)
			.filter(v => v).length;
	}

	toggleButtonChanged(filterType: any, isChecked: boolean, index: number) {
		const control = this.filterComboForm.get(filterType);
		if (control?.value) {
			this.selectedFilterCount++;
		} else {
			this.selectedFilterCount--;
		}
	}

	setupAsyncOptions(control: FormControl, dataObs$?: (pageConfig: any, search: string) => Observable<any[]>) {
		if (dataObs$) {
			control.valueChanges
				.pipe(
					debounceTime(300),
					distinctUntilChanged(),
					switchMap(term => dataObs$({}, term))
				)
				.subscribe(options => {
					this.filterItems = options || [];
				});
		}
	}

	getTotalCount(): number {
		const tabFiltersConfig = this.filterTabs[this.selectedTabIndex]?.tabFiltersConfig;

		if (!tabFiltersConfig) {
			return 0;
		}
		return tabFiltersConfig.reduce((totalCount, config) => {
			if (config.filterType === this.filterComboEnum.GROUP_CHECKBOX) {
				const groupFilter = config.filterConfig as IFiltersComboGroupDate;
				const control = this.filterComboForm.get(groupFilter.id);
				if (control instanceof FormArray) {
					return totalCount + control.length;
				}
			}

			if (config.filterType === this.filterComboEnum.SLIDE_TOGGLE) {
				const groupFilter = config.filterConfig as Array<IFiltersComboSliderToggle>;
				return totalCount + groupFilter.length;
			}
			// Others
			return totalCount;
		}, 0);
	}


	getCountByFilterId(filterId: string): number {
		const tabFiltersConfig = this.filterTabs[this.selectedTabIndex]?.tabFiltersConfig;

		if (!tabFiltersConfig) {
			return 0;
		}
		return tabFiltersConfig.reduce((totalCount, config) => {
			if (config.filterType === this.filterComboEnum.GROUP_CHECKBOX) {
				const groupFilter = config.filterConfig as IFiltersComboGroupDate;
				const control = this.filterComboForm.get(groupFilter.id);
				if (control instanceof FormArray && filterId == groupFilter.id) {
					return totalCount + control.length;
				}
			}

			return totalCount;
		}, 0);
	}


	onSelectionChange(filterId: string, Event: any): void {
		let formValue = this.filterComboForm.value as IFilterData;
		formValue = JSON.parse(
			JSON.stringify(formValue, (key, value) => {
				if (typeof value === "string") {
					return value.trim();
				}
				return value;
			})
		);
		const categoryIds = (formValue as any).category_ids;
		if (categoryIds) {
			this.helperSelectionService.setSelectedCategoryId(Number(categoryIds));
		}

		this.selectionChanged.emit({ filterId, value: formValue });
	}

  onSelectCascade( parentId: string ,childId: string, Event: any){
    let formValue = this.filterComboForm.value as IFilterData;
		formValue = JSON.parse(
			JSON.stringify(formValue, (key, value) => {
				if (typeof value === "string") {
					return value.trim();
				}
				return value;
			})
		);
		const categoryIds = (formValue as any).category_ids;
		if (categoryIds) {
			this.helperSelectionService.setSelectedCategoryId(Number(categoryIds));
		}
		this.selectionChanged.emit({ filterId:parentId, value: formValue });
    this.selectionChanged.emit({ filterId:childId, value: formValue });
  }
}
