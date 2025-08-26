import { debounceTime, fromEvent, Observable, Subject, Subscription, tap } from "rxjs";
import { distinctUntilChanged, take, takeUntil } from "rxjs/operators";
import { cloneDeep, isArray } from "lodash";

import { CommonModule } from "@angular/common";
import {
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatChipsModule } from "@angular/material/chips";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { NgSelectComponent, NgSelectModule } from "@ng-select/ng-select";
import { AddTagFn } from "@ng-select/ng-select/lib/ng-select.component";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { DEBOUNCE_TIME, DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { isNullOrUndefined, removeDuplicate, setValuetoObject } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { InputCheckboxComponent } from "../input-checkbox/input-checkbox.component";

@Component({
	selector: "app-select",
	standalone: true,
	imports: [
		CommonModule,
		NgSelectModule,
		ReactiveFormsModule,
		MatFormFieldModule,
		ChipSetComponent,
		MatChipsModule,
		MatIconModule,
		IconComponent,
		ButtonComponent,
		TextTitleComponent,
		InputCheckboxComponent,
		TranslocoModule
	],
	templateUrl: "./select.component.html",
	styleUrls: ["./select.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class SelectComponent extends BaseControlComponent implements OnInit, OnChanges {
	@ViewChild(NgSelectComponent) ngSelectComponent: NgSelectComponent;
	@Input() minLimit: number = 1;
	@Input() minLength: string = "0";
	@Input() maxLength: string = "";
	@Input() maxSelection: number;
	@Input() maxSelectionMessage = "Max selection limit reached";
	@Input() errorEmail = "";
	@Input() errorMinLimit = "";
	@Input() errorMinLength = "";
	@Input() errorMaxLength = "";
	@Input() errorDuplicateValue = "";
	@Input() errorPattern = "";
	@Input() optionTemplateRef!: TemplateRef<any> | null;
	@Input() optionGroupTemplateRef!: TemplateRef<any> | null;
	@Input() labelTemplateRef!: TemplateRef<any> | null;
	@Input() headerTemplateRef!: TemplateRef<any>;
	@Input() footerTemplateRef!: TemplateRef<any>;
	@Input() options: Array<AutoCompleteOption<any>> = [];
	@Input() excludeItems: Array<any> = [];
	@Input() apiCall: ((pageConfig: ICommonFilters, search: string) => Observable<Array<AutoCompleteOption<any>>>) | null;

	@Input() apiCallV2: ((pageConfig: ICommonFiltersV2 | any) => Observable<Array<AutoCompleteOption<any>>>) | null;
	@Input() isAsyncData = true;
	@Input() isPaginatedData: boolean = true;
	@Input() isInline = false;
	@Input() headerText: string | null = "";

	@Input() pageSize = DEFAULT_PAGE_SIZE;
	@Input() scrollOffset: number = 2;
	@Input() isClearable = true;
	@Input() showHeaderTemplate = false;
	@Input() showFooterTemplate = false;
	@Input() isEditableSearchTerm = false;
	@Input() isSelectedHidden = false;
	@Input() isChipDataToggle = false;
	@Input() isSearchable = false;
	@Input() isMultiple: boolean = false;
	@Input() isHeaderChip: boolean = false;
	@Input() isDropdownPanel: boolean = false;
	@Input() isClosedOnSelect: boolean = false;
	@Input() showCheckbox: boolean = false;
	@Input() showSideChecked: boolean = false;
	@Input() isPanelSmall: boolean = false;
	@Input() isChipVisible: boolean = true;
	@Input() showAllSelectionChip: boolean = false;
	@Input() notFoundText = "";
	@Input() showSuffix: boolean = false;
	@Input() isReset = false;
  // To reload api
  @Input() isReload = false;
	@Input() excludeSelectedItems = false;
	@Input() includeItem: AutoCompleteOption<any> | null;
	@Input() isEdit = false;
	@Input() isSetDefaultValue = false;
	@Input() clearOnBlur = true;
	@Input() setInitialValueAsDefault = false;
	@Input() defaultSelectionValue = "";
	@Input() customErrorMessage = "";
	@Input() chipData: Array<AutoCompleteOption<any>> = [];
	@Input() isDependent = false;
	@Input() isReloadDataOnClear = true;
	@Input() appendTo: string | false = ".app-overlay-box";
	@Input() showMultiLabelName = true;
	@Input() groupBy: string | ((value: any) => any);
	@Input() isV2Apis: boolean = false;
	@Input() headerChipCount: number = 1;
	@Input() showInlineChip: boolean = false;
	@Input() maxChipCount: number = 1;
	@Input() showSubscriptChip: boolean = true;
	@Input() pageConfigV1: ICommonFilters = {
		page: 1,
		q: {
			selectedIdOnTop: [],
			filters: {},
			searches: {}
		}
	};
  @Input() pageConfigV2: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
  @Input() isGetPatchedDisplayItem: boolean = false;

	// @Input() appendTo: string | false = ".scrolling-box:has(.ng-select-focused)";
	@Input() isEditPage: boolean = false;
	@Input() customDropDownPanelHeight: string = "";
	@Input() customDropDownPanelWidth: string = "";
	@Input() addTag: boolean | AddTagFn = false;
	@Input() selectedTags: Array<AutoCompleteOption<any>> = [];
	@Input() resetOnClear: boolean = true;
	@Input() hideArrow: boolean = false;
	@Input() showSpinner: boolean = false;
	@Input() setInitialValueFromControl: boolean = false;
  @Input() defaultSelectAll: boolean = false;

	@Output() selectionChanged = new EventEmitter<Array<AutoCompleteOption<any>> | AutoCompleteOption<any> | any>();
	@Output() blurEvent = new EventEmitter<void>();
	@Output() openEvent = new EventEmitter<void>();
	@Output() textChanged = new EventEmitter<string>();
	@Output() initialValueSet = new EventEmitter<void>();
	@Output() getInitialValueSet = new EventEmitter<AutoCompleteOption<any>>();
	@Output() selectionChipRemoved = new EventEmitter<Array<AutoCompleteOption<any>> | AutoCompleteOption<any>>();
	@Output() selectionAll = new EventEmitter<boolean>();
  @Output() getPatchedDisplayItem = new EventEmitter<Array<AutoCompleteOption<any>>>();

	@ViewChild("ngSelect") ngSelect: NgSelectComponent;

	pageConfig: ICommonFilters = {
		page: 1,
		q: {
			selectedIdOnTop: [],
			filters: {},
			searches: {}
		}
	};

	apiV2PageConfig: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	enabledFlag = false;
	loading: boolean = false;

	isNextPageExists = true;
	searchText: string = "";
	displayedOptions: Array<AutoCompleteOption<any>> = [];

	activeLanguage = TranslationLanguageEnum.ENGLISH;
	translationLanguageEnum = TranslationLanguageEnum;
	isInitialValueSet = false;
	isClearOnClick = false;
	isMaxSelectionReached = false;

	private searchTextObs$ = new Subject<string>();
	private debounce$ = new Subject<{
		data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>;
		isSelectionChange: boolean;
	}>();
	private searchTextSubscription: Subscription;

	constructor(private translocoService: TranslocoService) {
		super();
	}

	ngOnInit() {
		this.handleSelectionChangeEvents();
		this.setData();
		this.handleSearchTextChange();
		this.handleWindowChange();
		this.handleLanguageChange();

		if(this.pageConfigV1) this.pageConfig = cloneDeep(this.pageConfigV1);
		if(this.pageConfigV2) this.apiV2PageConfig = cloneDeep(this.pageConfigV2);

		this.control.valueChanges.pipe(takeUntil(this.unsubscribe$), debounceTime(DEBOUNCE_TIME), distinctUntilChanged()).subscribe(value => {
			if (value === "") {
				this.resetState();
			}
			this.handleSearchTextChange();
			// this.reloadDataAPI();
		});
	}

	override ngOnChanges(changes: SimpleChanges) {
		super.ngOnChanges(changes);
		if (changes["excludeItems"] && !changes["excludeItems"].firstChange) {
			this.displayExcludedItem(changes["excludeItems"].currentValue);
		}
		if (changes["options"] && !changes["options"].firstChange && !this.isAsyncData) {
			this.setData();
		}
		if (
			changes["isDisabled"] &&
			!changes["isDisabled"].firstChange &&
			!changes["isDisabled"].currentValue &&
			!this.enabledFlag
		) {
			this.enabledFlag = true;
			this.setData();
		}

		if (changes["isDisabled"] && changes["isDisabled"].currentValue && !this.isEditPage) {
			this.chipData = [];
		}

    if (changes["pageConfigV1"] && !changes["pageConfigV1"].firstChange) {
			this.pageConfig = cloneDeep(this.pageConfigV1);
		}

    if (changes["pageConfigV2"] && !changes["pageConfigV2"].firstChange) {
			this.apiV2PageConfig = cloneDeep(this.pageConfigV2);
		}

		if (changes["isEdit"] && !changes["isEdit"].firstChange) {
			this.resetState();
		}
		if (changes["selectedTags"] && !changes["selectedTags"].firstChange) {
			const currentItemIds = this.displayedOptions.map(row => row.id);

			changes["selectedTags"].currentValue.forEach((row: AutoCompleteOption<any>) => {
				if (!currentItemIds.includes(row.id)) {
					this.displayedOptions.push(row);
				}
			});
		}
		if (
			(changes["isReload"] && !changes["isReload"].firstChange)
		) {
			this.reloadDataAPI();
		}

    if (
			(changes["apiCall"] && !changes["apiCall"].firstChange) ||
			(changes["isReset"] && !changes["isReset"].firstChange)
		) {
			this.resetState();
			this.control.patchValue(null, { emitEvent: false });
		}
		if (
			(changes["apiCallV2"] && !changes["apiCallV2"].firstChange) ||
			(changes["isReset"] && !changes["isReset"].firstChange)
		) {
			this.resetState();
			this.control.patchValue(null, { emitEvent: false });
		}
		if (changes["isChipDataToggle"] && !changes["isChipDataToggle"].firstChange) {
			const selectedOptions = this.displayedOptions.filter(item =>
				!this.isMultiple ? this.control.value == item.id : this.control.value.includes(item.id)
			);
			this.chipData = selectedOptions || [];
		}

	}

	get isAllSelected() {
		return this.isMultiple && this.control.value?.length === this.displayedOptions.length;
	}

	reloadDataAPI() {
		if (this.apiCall) {
			this.loadDataFromServer();
		}

		if (this.apiCallV2) {
			this.loadDataFromServerV2();
		}
	}

	handleSelectionChangeEvents() {
		this.debounce$.pipe(debounceTime(DEBOUNCE_TIME)).subscribe({
			next: val => {
				if (Array.isArray(val)) {
					this.selectionAll.emit(val.length === this.displayedOptions.length);
				}
				if (val.isSelectionChange) this.selectionChanged.emit(val.data);
				else this.selectionChipRemoved.emit(val.data);
			}
		});
	}

	setData() {
		if (!this.isAsyncData) {
			this.displayedOptions = this.options && [...this.options];
			if (
				this.isSetDefaultValue &&
				this.setInitialValueAsDefault &&
				this.displayedOptions.length &&
				!this.isInitialValueSet
			) {
				this.control.setValue(this.displayedOptions[0].id);
				this.isInitialValueSet = true;
				this.initialValueSet.emit();
				this.getInitialValueSet.emit(this.displayedOptions[0]);
			}
		} else if (!this.isDisabled) {
			this.setSelectedIds();
			if (!this.isV2Apis) {
				this.loadDataFromServer();
			} else if (!!this.isV2Apis) {
				this.loadDataFromServerV2();
			}
		}
	}

	setSelectedIds() {
		if (this.isAsyncData && this.isPaginatedData && this.control.value) {
			if (!this.isV2Apis) {
				this.pageConfig.q.selectedIdOnTop = this.control.value.toString();
			} else if (!!this.isV2Apis) {
				this.apiV2PageConfig.selected_id = this.control.value.toString();
			}
		}
	}

	loadDataFromServer(isScrolled = false) {
		if (this.options?.length > 0) {
			this.displayedOptions = this.options && [...this.options];
		}

		if (!this.apiCall) {
			return;
		}
		this.searchTextSubscription?.unsubscribe();
		this.pageConfig.q = { ...this.pageConfig.q, pageSize: this.pageSize };
		this.searchTextSubscription = this.apiCall(this.pageConfig, this.searchText)
			.pipe(take(1), takeUntil(this.unsubscribe$), debounceTime(500))
			.pipe(
				tap({
					subscribe: () => (this.loading = true),
					finalize: () => (this.loading = false)
				})
			)
			.subscribe({
				next: items => {
					this.isNextPageExists = items.length >= this.pageSize;
					const data = isScrolled ? this.displayedOptions.concat(items) : [...items];
					this.displayedOptions =
						this.excludeSelectedItems && this.excludeItems.length
							? data.filter(item => !this.excludeItems.includes(item?.id))
							: data;

					if(this.includeItem && !this.displayedOptions.find(item => item?.id === this.includeItem?.id)) {
						this.displayedOptions.push(this.includeItem);
					}

					if(this.setInitialValueFromControl) {
						const defaultValue = this.displayedOptions.find(item => item.id === this.control.value);
						this.isInitialValueSet = true;
						this.initialValueSet.emit();
						this.getInitialValueSet.emit(defaultValue);
					}

					if (this.isSetDefaultValue && !isScrolled && this.defaultSelectionValue && !this.isInitialValueSet) {
						const defaultValue = this.displayedOptions.find(item => item.value === this.defaultSelectionValue);
						this.control.setValue(defaultValue?.id);
						this.isInitialValueSet = true;
						this.initialValueSet.emit();
						this.getInitialValueSet.emit(defaultValue);
					}
					if (
						this.isSetDefaultValue &&
						this.setInitialValueAsDefault &&
						this.displayedOptions.length &&
						!this.isInitialValueSet
					) {
						this.control.setValue(this.displayedOptions[0].id);
						this.isInitialValueSet = true;
						this.initialValueSet.emit();
						this.getInitialValueSet.emit(this.displayedOptions[0]);
					}

					if (this.isChipVisible) {
						this.chipData = this.displayedOptions.filter(item => {
							const itemId = item?.id;
							return this.pageConfig.q.selectedIdOnTop?.includes(itemId)
						});
					}
				},
				error: err => {
					if (isScrolled) {
						this.pageConfig.page! -= 1;
					}
				}
			});
	}

	loadDataFromServerV2(isScrolled = false) {
		if (!this.apiCallV2) {
			return;
		}
		if (this.defaultSelectionValue) this.apiV2PageConfig.selected_id = this.defaultSelectionValue;
		this.searchTextSubscription?.unsubscribe();
		this.searchTextSubscription = this.apiCallV2(this.apiV2PageConfig)
			.pipe(take(1), takeUntil(this.unsubscribe$))
			.pipe(
				tap({
					subscribe: () => (this.loading = true),
					finalize: () => (this.loading = false)
				})
			)
			.subscribe({
				next: (items: any) => {
					this.isNextPageExists = items.total_pages > this.apiV2PageConfig.page_no;
					let data: AutoCompleteOption<any>[] = [];
					if (isScrolled) {
						data = this.displayedOptions.concat(items.content);
					} else {
						this.displayedOptions = [];
						this.chipData = [];
						if (items?.content?.length > 0) {
							data = [...items.content];
						}
					}
					this.displayedOptions =
						this.excludeSelectedItems && this.excludeItems?.length
							? data.filter(item => !this.excludeItems.includes(item?.id))
							: data;
					if (this.isSetDefaultValue && !isScrolled && this.defaultSelectionValue && !this.isInitialValueSet) {
						if (!Array.isArray(this.defaultSelectionValue)) {
							const defaultValue = this.displayedOptions.find(item => item.id === this.defaultSelectionValue);
							this.control.setValue(defaultValue?.id);
							this.getInitialValueSet.emit(defaultValue);
						} else {
							const defaultValue = this.displayedOptions
								.map(items => {
									if (this.defaultSelectionValue.includes(items.id)) {
										return items.id;
									}
									return null;
								})
								.filter(value => value !== null);
							this.control.setValue(defaultValue);
							this.getInitialValueSet.emit(defaultValue[0]);
						}
						this.isInitialValueSet = true;
						this.initialValueSet.emit();
					}
					if (
						this.isSetDefaultValue &&
						this.setInitialValueAsDefault &&
						this.displayedOptions.length &&
						!this.isInitialValueSet
					) {
						this.control.setValue(this.displayedOptions[0].id);
						this.isInitialValueSet = true;
						this.initialValueSet.emit();
						this.getInitialValueSet.emit(this.displayedOptions[0]);
					}
					if (this.isChipVisible) {
						this.chipData = this.displayedOptions.filter(item => {
							if (!!this.isV2Apis) {
								Array.isArray(this.apiV2PageConfig?.selected_id)
									? this.apiV2PageConfig.selected_id.includes(item.id as string)
									: this.apiV2PageConfig.selected_id == item.id;
							}
						});
            if (this.chipData.length === 0) {
              this.displayedOptions.filter(item => {
                if (this.control.value?.includes(item.id)) {
                  this.chipData.push(item);
                }
              });
              if(this.isGetPatchedDisplayItem && !this.setInitialValueAsDefault && !this.isSetDefaultValue && this.isAsyncData){
                this.getPatchedDisplayItem.emit(this.chipData);
              }
						if (this.isMultiple && this.isAsyncData) {
								this.setSelectionInChips(this.chipData);
							}
						}
            this.displayedOptions = removeDuplicate(this.displayedOptions , 'id');
            if(this.isMultiple && this.defaultSelectAll){
              this.onSelectAll(true);
            }
					}

          if(this.isGetPatchedDisplayItem && !this.setInitialValueAsDefault && !this.isSetDefaultValue && this.isAsyncData){

            const patchedData:any[] = []
           this.displayedOptions.filter(item => {
            if(isArray(this.control.value)){
              if (this.control.value?.includes(item.id)) {
                patchedData.push(item);
              }
            }else if(this.control.value === item.id) {
              patchedData.push(item);
            }
          });
          if(patchedData.length > 0){
            this.getPatchedDisplayItem.emit(patchedData);
          }
          }

          if(this.isMultiple && this.defaultSelectAll){
            this.onSelectAll(true);
          }
				},
				error: err => {
          console.error(err);

					if (isScrolled) {
						this.pageConfig.page! -= 1;
					}
				},
				complete: () => (this.loading = false)
			});
	}

	displayExcludedItem(excludedItem: string[]) {
    this.displayedOptions =
						this.excludeSelectedItems && this.excludeItems.length
							? this.displayedOptions.filter(item => !this.excludeItems.includes(item?.id))
							: this.displayedOptions;
		// this.excludeItems.push(excludedItem);
		// if (!this.isV2Apis) {
		// 	this.loadDataFromServer();
		// } else if (!!this.isV2Apis) {
		// 	this.loadDataFromServerV2();
		// }
	}

	scrollHandler(data: { start: number; end: number }) {
		if (!this.isAsyncData || !this.isPaginatedData || this.loading || !this.displayedOptions.length) {
			return;
		}
		if (data.end + this.scrollOffset >= this.displayedOptions.length) {
			if (this.isNextPageExists) {
				if (!this.isV2Apis) {
					this.pageConfig.page! += 1;
					this.loadDataFromServer(true);
				} else if (!!this.isV2Apis) {
					this.apiV2PageConfig.page_no! += 1;
					this.loadDataFromServerV2(true);
				}
			}
		}
	}

	searchTextChangedHandler($event: { term: string; items: any[] }) {
		if ($event.term.trim()) {
			this.loading = true;
			this.displayedOptions = [];
			this.isNextPageExists = true;
			this.searchTextObs$.next($event.term);
		} else {
			if (this.isClearable) {
				this.control.reset();
				this.searchTextObs$.next("");
				this.handleBlur(true);
			}
			this.displayedOptions = [];
			delete this.apiV2PageConfig.search_text;
		}
	}

	handleSearchTextChange() {
		if (!this.isSearchable || !this.isPaginatedData) {
			return;
		}
		this.searchTextObs$.pipe(debounceTime(DEBOUNCE_TIME), takeUntil(this.unsubscribe$)).subscribe({
			next: searchText => {
				this.searchText = searchText;
				if (this.isEditableSearchTerm && !this.clearOnBlur) {
					this.control.setValue(!!searchText ? searchText : null);
				}
				this.textChanged.emit(!isNullOrUndefined(this.control.value) ? this.control.value : null);
				this.pageConfig.page = 1;
				// this.pageConfig.q.searches = { search: searchText };
				if (!this.isV2Apis) {
					this.loadDataFromServer();
				}
				if (this.isV2Apis) {
					this.apiV2PageConfig.page_no = 1;
					this.apiV2PageConfig.search_text = searchText;
					this.loadDataFromServerV2();
				}
			}
		});
	}

	handleWindowChange() {
		fromEvent(window, "resize")
			.pipe(takeUntil(this.unsubscribe$))
			.subscribe({
				next: () => {
					/* Logic to close the dropdown if the window size is changed */
					if (this.ngSelectComponent?.isOpen) {
						this.ngSelectComponent.close();
					}
				}
			});
	}

	setSelectionInChips(event: Array<AutoCompleteOption<any>>) {
		if (this.maxSelection + 1 === event.length) {
			this.isMaxSelectionReached = true;
			this.removeSelectedChip(event[event.length - 1]);
			return;
		}

		this.chipData = event;
		this.selectionChangeHandler(this.chipData);
	}

	selectionChangeHandler(data: AutoCompleteOption<any> | Array<AutoCompleteOption<any>>) {
		this.searchText = "";
		this.debounce$.next({ data, isSelectionChange: true });
	}

	onSelectAll(isChecked: boolean) {
		if (isChecked) {
			this.setSelectionInChips(this.displayedOptions);
			this.control.setValue(this.displayedOptions.map(i => i.id));
		} else {
			this.onUnselectAll();
		}
		this.selectionAll.emit(isChecked);
	}

	onUnselectAll() {
		this.setSelectionInChips([]);
		this.control.setValue(null);
	}

	removeSelectedChip(remove: IChipSet) {
		this.chipData = this.chipData.filter(value => value.id != remove.id);
		this.debounce$.next({ data: this.chipData, isSelectionChange: false });
		const data: [] = this.control.value;
		let patchData = data.filter(t => t != remove.id);
		this.control.patchValue(patchData);
		this.control.updateValueAndValidity();
		this.selectionAll.emit(patchData.length === this.displayedOptions.length);
	}

	clearSelectionHandler(ngSelect?: NgSelectComponent) {
		if (this.resetOnClear && this.isAsyncData) {
			this.control.reset();
			this.resetState();
		} else {
			this.handleBlur(true);
		}
	}

	handleBlur(isClearOnClick = false) {
		// if (this.ngSelectComponent?.isOpen) {
		// 	this.ngSelectComponent.close();
		// }
		// if (this.isV2Apis && this.searchText !== "") {
		// 	this.searchText = "";
		// 	this.loadDataFromServerV2();
		// }
		if (!this.isV2Apis && this.searchText !== "") {
			this.searchText = "";
			this.loadDataFromServer();
		}
		if (!this.clearOnBlur && !isClearOnClick) {
			if (this.searchText.trim()) {
				const isAlreadyAdded = this.displayedOptions.find(ele => ele.value === this.searchText);
				if (!isAlreadyAdded) {
					this.displayedOptions = this.displayedOptions.concat([
						{
							id: this.searchText,
							value: this.searchText,
							data: null
						} as AutoCompleteOption<any>
					]);
					this.control.setValue(this.searchText);
				} else {
					this.searchText && this.control.setValue(this.searchText);
				}
			}

			this.blurEvent.emit();
			return;
		}
		if (this.isAsyncData && this.isPaginatedData && this.isSearchable) {
			if (this.searchText === "") {
				if (this.control.value) {
					this.blurEvent.emit();
				} else {
					this.resetState();
				}
				return;
			}
			this.resetState();
		}
	}

	customSearchFun = (term: string, item: AutoCompleteOption<any>) => {
		if (this.isAsyncData && this.isPaginatedData) {
			return true;
		}
		return (
			item.value?.toString().toLowerCase().includes(term.toLowerCase()) ||
			item.thaiValue?.toString().toLowerCase().includes(term.toLowerCase())
		);
	};

	onOpen() {
		this.ngSelectComponent.searchInput?.nativeElement.focus();
		if (this.isDropdownPanel) {
			setTimeout(() => {
				const panel = document.querySelector(".ng-dropdown-panel");
				panel?.classList.add("custom-dropdown-panel");
			}, 0);
		}
		if (this.showCheckbox) {
			setTimeout(() => {
				const panel1 = document.querySelector(".ng-dropdown-panel");
				panel1?.classList.add("dropdown-checkbox");
			}, 0);
		}
		if (this.showSideChecked) {
			setTimeout(() => {
				const panel1 = document.querySelector(".ng-dropdown-panel");
				panel1?.classList.add("dropdown-side-checked");
			}, 0);
		}
		if (this.customDropDownPanelHeight) {
			setTimeout(() => {
				const panel1 = document.querySelector(".ng-dropdown-panel .ng-dropdown-panel-items");
				if (panel1 instanceof HTMLElement) panel1.style.maxHeight = this.customDropDownPanelHeight;
			}, 0);
		}
    if (this.customDropDownPanelWidth) {
			setTimeout(() => {
				const panel1 = document.querySelector(".ng-dropdown-panel");
				if (panel1 instanceof HTMLElement) panel1.style.width = this.customDropDownPanelWidth;
			}, 0);
		}
		this.openEvent.emit();
	}

	public resetState() {
		if (this.isAsyncData) {
			this.displayedOptions = [];
			this.isNextPageExists = true;
			setValuetoObject(this.pageConfig, "page", 1);
			this.selectionChanged.emit(this.isMultiple ? [] : null);
			setValuetoObject(this.pageConfig, "q.selectedIdOnTop", []);
			this.searchText = "";
			if (!this.isSearchable || (this.isSearchable && this.isDependent) || this.isReloadDataOnClear) {
				if (this.apiCall) {
					this.loadDataFromServer();
				}
				if (this.isV2Apis) {
					this.apiV2PageConfig.page_no = 1;
					this.apiV2PageConfig.search_text = "";
					delete this.apiV2PageConfig.selected_id;
					this.loadDataFromServerV2();
				}
			}
			if (!this.clearOnBlur) {
				this.control.setValue(null, { emitEvent: false });
			}
		}
	}

	private handleLanguageChange() {
		this.activeLanguage = this.translocoService.getActiveLang() as TranslationLanguageEnum;
		this.translocoService.langChanges$.pipe(takeUntil(this.unsubscribe$)).subscribe({
			next: lang => (this.activeLanguage = lang as TranslationLanguageEnum)
		});
	}
}
