import { debounceTime, distinctUntilChanged, EMPTY, finalize, Observable, Subscription, switchMap } from "rxjs";

import { CommonModule } from "@angular/common";
import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, signal, SimpleChanges, TemplateRef, ViewChild, WritableSignal } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import {
  IFilterComboCascade,
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboConfig,
	IFiltersComboDateRange,
	IFiltersComboExactDate,
	IFiltersComboGroupDate,
	IFiltersComboRangeSlider,
	IFiltersComboSliderToggle
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { GroupDateForm } from "@ui/controls/group-date/group-date.form";
import { InputTextEditorComponent } from "@ui/controls/input-text-editor/input-text-editor.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { ContentViewComponent } from "./content-view/content-view.component";
import { FiltersComboTabComponent } from "./filters-combo-tab/filters-combo-tab.component";
import { FiltersComboStateService } from "./filters-combo-state.service";
import { setValuetoObject } from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";

@Component({
	standalone: true,
	selector: "app-filters-combo",
	templateUrl: "./filters-combo.component.html",
	styleUrls: ["./filters-combo.component.scss"],
	imports: [
		CommonModule,
		TranslocoModule,
		BlockInfoComponent,
		InputTextEditorComponent,
		ButtonComponent,
		IconComponent,
		PopoverModule,
		FiltersComboTabComponent,
		ContentViewComponent
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class FiltersComboComponent extends BaseComponent implements OnInit {
  @ViewChild("contentViewTemplate") private _contentViewComponent: ContentViewComponent | any;
	@Output() filtersChanged = new EventEmitter<any>();

	@Input() filtersConfig: IFiltersComboConfig[];
	@Input() activeFilter: IFiltersComboConfig;
	@Input() filtersReset: boolean = false;
	@Input() categoryToSubcategoryMapping: { [key: string]: any[] } = {};
	@Input() checkBoxStatus: string = "";
  @Input() buttonTemplate: TemplateRef<any>

	private subscriptions = new Subscription();
	private filterCheckBoxCount: any = {};
	private filterCount: any = {};

	public filterComboEnum = FiltersComboEnum;
	public filterComboForm: any = this.fb.group({});
	public selectedFilterIndex = 0;
	public isFilterOpen: WritableSignal<boolean> = signal(false);
	public selectedFilterCount: number = 0;
	private selectedTabIndex: number = 0;
	public filteredAutocompleteOptions: { [key: string]: AutoCompleteOption<any>[] } = {};

	constructor(private fb: FormBuilder, public filtersComboStateService: FiltersComboStateService, private _cdr: ChangeDetectorRef) {
		super();
	}

	ngOnInit(): void {
		this._initializeForm();
		this.filtersScrollListener();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["filtersReset"] && !changes["filtersReset"].firstChange) {
			this.clearFilter();
		}
    if (changes["filtersConfig"] && !changes["filtersConfig"].firstChange) {
		 this._initializeForm()
		}
	}

	public toggleFilter() {
		this.isFilterOpen.set(!this.isFilterOpen());
    this._cdr.markForCheck();
	}

	public clearFilter() {
		this.isFilterOpen.set(true);
		this.filtersComboStateService.resetValue$.next(true);
		setTimeout(() => {
			this.filtersChanged.emit(this.filtersComboStateService.filtersValue);
		}, 200);
	}

	public applyFilter() {
    this.isFilterOpen.set(false);
		const filters = this.filtersComboStateService.filtersValue;
		this.filtersChanged.emit(filters);
	}

	public selectMenu(filter: IFiltersComboConfig) {
		this.activeFilter = filter;
		this.selectedFilterIndex = this.filtersConfig.indexOf(filter);
	}

	private _initializeForm() {
		this.filtersConfig.forEach((eachFilter, filterIndex) => {
			eachFilter.tabList.forEach((eachFilterTabs, tabIndex) => {
				eachFilterTabs.tabFiltersConfig.forEach((_filter, tabFilterIndex) => {
					switch (_filter.filterType) {
						case this.filterComboEnum.EXACT_DATE: {
							const filterConfig: IFiltersComboExactDate = _filter.filterConfig as IFiltersComboExactDate;
							this.filterComboForm.addControl(filterConfig.id, new FormControl(null));
							break;
						}

						case this.filterComboEnum.DATE_RANGE: {
							const filterConfig: IFiltersComboDateRange = _filter.filterConfig as IFiltersComboDateRange;
							this.filterComboForm.addControl(filterConfig.id, new FormControl(null));
							break;
						}

						case this.filterComboEnum.GROUP_DATE: {
							const filterConfig: IFiltersComboGroupDate = _filter.filterConfig as IFiltersComboGroupDate;
							this.filterComboForm.addControl(filterConfig.id, new FormGroup<GroupDateForm>(new GroupDateForm()));
							break;
						}

						case this.filterComboEnum.SLIDE_TOGGLE: {
							const filterConfig: IFiltersComboSliderToggle[] =
								_filter.filterConfig as Array<IFiltersComboSliderToggle>;
							filterConfig.forEach((toggle, index) => {
								this.filterComboForm.addControl(toggle.id, new FormControl(null));
							});
							break;
						}

						case this.filterComboEnum.RANGE_SLIDER: {
							const filterConfig: IFiltersComboRangeSlider[] = _filter.filterConfig as Array<IFiltersComboRangeSlider>;
							filterConfig.forEach((slider, index) => {
								this.filterComboForm.addControl(slider.id, new FormControl({ MIN_VALUE: 0, MAX_VALUE: 10000}));
							});
							break;
						}

						case this.filterComboEnum.AUTOCOMPLETE: {

							const filterConfig: IFiltersComboAutoComplete<any> =
								_filter.filterConfig as IFiltersComboAutoComplete<any>;
							this.loadAutocompleteData(filterConfig, filterIndex, tabIndex, tabFilterIndex);
							break;
            }

						case this.filterComboEnum.GROUP_CHECKBOX: {
							const checkboxConfig = _filter.filterConfig as IFiltersComboCheckbox<any>;
							if (checkboxConfig.dataObs$) {
								// Define  pageConfig and search criteria here
								const pageConfig = {}; // pageConfig definition
								const search = ""; // search criteria
								const checkboxesObservable = checkboxConfig.dataObs$(pageConfig, search);
								this.subscriptions.add(
									checkboxesObservable.subscribe(items => {
										this.filterCheckBoxCount[checkboxConfig.id] = items.length;
										const checkboxesFormArray = this.fb.array(
											items.map(item =>
												this.fb.group({
													label: item.label,
													value: item.value,
													checked: new FormControl(item.checked)
												})
											)
										);
										this.filterComboForm.addControl(checkboxConfig.id, checkboxesFormArray);
									})
								);
							}
							break;
						}

            case this.filterComboEnum.CASCADE_SELECT: {
              const filterConfig: IFilterComboCascade = _filter.filterConfig as IFilterComboCascade;
							this.filterComboForm.addControl(filterConfig.parentId, new FormControl<string | null>(null))
							this.filterComboForm.addControl(filterConfig.childId, new FormControl<string | null>(null))

              if(filterConfig?.isDependent) {
                const parentControl = this.filterComboForm.get(filterConfig.dependentId);

                if(parentControl) {
                  parentControl.valueChanges.subscribe((res: any) => {
                    filterConfig.parentFilters = {
                      ...filterConfig.parentFilters,
                      [filterConfig.dependentId as string]: res
                    };
                    filterConfig.isReset = !filterConfig.isReset;
                  });
                }
              }
							break;
            }
					}
				});
			});
		});
		this._initFilterValueListener();
	}

	public _initFilterValueListener() {
		this.filterComboForm.valueChanges.subscribe(() => {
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

	private filtersScrollListener() {
		this.filtersComboStateService.scrollIdentifier.pipe(this.pickUntil()).subscribe(res => {
			const config = this.filtersConfig[this.selectedFilterIndex]?.tabList[this.selectedTabIndex]?.tabFiltersConfig ?? [];
			const currentFilter: any = config.find((obj: any) => obj.filterConfig.id === res);
			const previewsData = this.filterComboForm.get(res);
			const scrollOffset = previewsData?.value?.length + 2;
			if (scrollOffset >= previewsData?.value?.length) {
				const pageConfig = {
					page_no: 1,
					page_size: DEFAULT_PAGE_SIZE
				};
				const page_no = Math.ceil(previewsData.value.length / DEFAULT_PAGE_SIZE + 1);
				pageConfig.page_no = page_no;
				const search = ""; // search criteria
				if (currentFilter.filterType === FiltersComboEnum.GROUP_CHECKBOX) {
					const checkboxesObservable = currentFilter?.filterConfig.dataObs$(pageConfig, search);
					this.subscriptions.add(
						checkboxesObservable.subscribe((items: any) => {
							items.forEach((item: any) => {
								previewsData.push(
									this.fb.group({
										label: item.label,
										value: item.value,
										checked: new FormControl(item.checked)
									})
								);
							});
						})
					);
				} else if (currentFilter.filterType === FiltersComboEnum.AUTOCOMPLETE) {
					const observable = currentFilter?.filterConfig.dataObs$(pageConfig, search);
					this.subscriptions.add(
						observable.subscribe((items: any) => {
							items.forEach((item: any) => {
								previewsData.push(
									this.fb.group({
										value: item.value,
										data: item.data,
										id: item.id
									})
								);
							});
						})
					);
				}
			}
		});
	}

	public tabChanged(selectedIndex: number) {
		this.selectedTabIndex = selectedIndex;
	}

	private loadAutocompleteData(filterConfig: IFiltersComboAutoComplete<any>, filterIndex: number, tabIndex: number, tabFilterIndex: number) {
		const control = new FormControl();
		this.filterComboForm.addControl(filterConfig.id, control);

		if (filterConfig.isAsyncData || filterConfig.isApiBased) {
      if(filterConfig.isDependent) {
        const parentControl = this.filterComboForm.get(filterConfig.dependentId);

        const parentValue = parentControl?.value;

        if(parentControl) {
          parentControl.valueChanges.subscribe((res: any) => {
            this.loadDependantData(filterConfig, control, res, {filterIndex, tabIndex, tabFilterIndex});
          });
        }

        this.loadDependantData(filterConfig, control, parentValue, {filterIndex, tabIndex, tabFilterIndex});
      } else {
        if(filterConfig.dataObs$) {
          this.setupAsyncOptions(control, filterConfig.dataObs$, filterConfig.id, {filterIndex, tabIndex, tabFilterIndex});
        }
      }
		} else {
			// Assign options or an empty array if options are undefined
      const filterConfigData = this.filtersConfig[filterIndex].tabList[tabIndex].tabFiltersConfig[tabFilterIndex].filterConfig as IFiltersComboAutoComplete<any>;
      filterConfigData.options = filterConfig.options ?? [];
			this.filteredAutocompleteOptions[filterConfig.id] = filterConfig.options ?? [];
		}
	}

  private loadDependantData(filterConfig: IFiltersComboAutoComplete<any>, control: FormControl, parentValue: any, index: {filterIndex: number, tabIndex: number, tabFilterIndex: number}) {
    if(!parentValue) {
      this.filteredAutocompleteOptions[filterConfig.id] = [];
    } else {
      control.reset();
  
      const dependantFilter = {
        [filterConfig.dependentId as string]: parentValue
      };

      const { filterIndex, tabIndex, tabFilterIndex } = index;
      const filterConfigData = this._contentViewComponent.filterTabs[tabIndex].tabFiltersConfig[tabFilterIndex].filterConfig as IFiltersComboAutoComplete<any>;
      
      if(filterConfig.isApiBased) {
        if(filterConfig.isV2Apis) {
          filterConfig.pageConfigV2 = {
            ...filterConfig.pageConfigV2,
            [filterConfig.dependentId as string]: parentValue
          }
        } else {
          filterConfig.pageConfigV1 = {
            ...filterConfig.pageConfigV1
          } as ICommonFilters;

          setValuetoObject(filterConfig.pageConfigV1, "q.filters", { ...filterConfig.pageConfigV1?.q?.filters, [filterConfig.dependentId as string ]: parentValue});
        }

        filterConfigData.isReset = !filterConfigData?.isReset;
        this._cdr.detectChanges();
      } else {
        const options_obs$ = filterConfig.dataObs$ as (pageConfig: any, search: string) => Observable<Array<AutoCompleteOption<any>>>;
  
        filterConfig.isLoading = true;
  
        options_obs$(dependantFilter, "")
          .pipe(
            finalize(() => filterConfig.isLoading = false),
            this.pickFirstOrUntil()
          )
          .subscribe({
            next: (res:any) => {
              this.filteredAutocompleteOptions[filterConfig.id] = res ?? [];
              filterConfigData.isReset = !filterConfigData.isReset;
              if(res){
                if(res?.content){
                  filterConfigData.options = res.content ?? []
                  this._cdr.detectChanges();
                }
                if(Array.isArray(res)) {
                  filterConfigData.options = res;
                  this._cdr.detectChanges();
                }
              }else {
                filterConfigData.options = res ?? [];
              }
            }
        })
      }

    }
  }

	private setupAsyncOptions(
		control: FormControl,
		dataObs$: (pageConfig: any, search: string) => Observable<any[]>,
		filterId: string,
    index: {filterIndex: number, tabIndex: number, tabFilterIndex: number},
    parentValue?: any,
	) {
		control.valueChanges
			.pipe(
				debounceTime(300),
				distinctUntilChanged(),
				switchMap(search => dataObs$({ parent_id: parentValue }, search))
			)
			.subscribe((options: any) => {
        const { filterIndex, tabIndex, tabFilterIndex } = index;
        const filterConfigData = this._contentViewComponent.filterTabs[tabIndex].tabFiltersConfig[tabFilterIndex].filterConfig as IFiltersComboAutoComplete<any>;
        if(options){
          if(options?.content){
            filterConfigData.options = options.content ?? []
            this._cdr.detectChanges();
          }
          if(Array.isArray(options)) {
            filterConfigData.options = options;
            this._cdr.detectChanges();
          }
        }else {
          filterConfigData.options = options ?? [];
        }
        this.filteredAutocompleteOptions[filterId] = filterConfigData.options || [];
        filterConfigData.isEdit = !filterConfigData.isEdit;
			});
	}
}
