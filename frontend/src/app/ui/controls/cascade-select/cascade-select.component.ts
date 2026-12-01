import {
	debounceTime,
	distinctUntilChanged,
	Observable,
	OperatorFunction,
	Subject,
	Subscription,
	take,
	takeUntil,
	tap
} from "rxjs";
import { cloneDeep, isEqual } from "lodash";

import { CommonModule } from "@angular/common";
import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnDestroy,
	OnInit,
	Output,
	SimpleChanges,
	TemplateRef
} from "@angular/core";
import { FormBuilder, FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { DEBOUNCE_TIME, DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ScrollService } from "@shared/services/global-services/wrapper/scroll.service";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { ChipsSize } from "@ui/chips/chips.type";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

import { InputCheckboxComponent } from "../input-checkbox/input-checkbox.component";
import { InputTextComponent } from "../input-text/input-text.component";
import { StopPropagationDirective } from "@shared/directives/stop-propagation.directive";

interface selectObject extends AutoCompleteOption<any> {
	selected?: boolean;
}

@Component({
	selector: "app-cascade-select",
	standalone: true,
	imports: [
		CommonModule,
		IconComponent,
		PopoverModule,
		BlockEmptyComponent,
		ScrollDirective,
		LoaderContentComponent,
		InputCheckboxComponent,
		ChipSetComponent,
		IsEmptyPipe,
		TranslocoModule,
		InputTextComponent,
		ButtonComponent,
		TextBadgeComponent,
    StopPropagationDirective
	],
	templateUrl: "./cascade-select.component.html",
	styleUrls: ["./cascade-select.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class CascadeSelectComponent implements OnInit, OnChanges, OnDestroy {
	@Input() elementId: string = "cascadeElement";
	@Input() placeholder: string = "--Select--";
	@Input() parentTitle: string = "";
	@Input() parentApi!: (pageConfig: ICommonFiltersV2) => Observable<Array<AutoCompleteOption<any>>>;
	@Input() parentFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	@Input() parentDefaultSelectedValue: number | null;
	@Input() parentControl = new FormControl();
	@Input() parentTemp!: TemplateRef<any>;
	@Input() parentContainerWidth: string = "w-1/2";
	@Input() childContainerWidth: string = "w-1/2";
	@Input() childTemp!: TemplateRef<any>;
	@Input() childTitle: string = "";
	@Input() childApi!: (pageConfig: ICommonFiltersV2) => Observable<Array<AutoCompleteOption<any>>>;
	@Input() childFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	@Input() childDefaultSelectedValue: number[] | null = [];
	@Input() childControl = new FormControl();
	@Input() isChildSelectionMultiple: boolean = true;
	@Input() childSearchControl: FormControl<string | null>;

	@Input() bindValuesToControl: boolean = true;

	@Input() chipSize: ChipsSize = "md";
	@Input() displayedChipCount: number = 1;

	@Input() labelTemplateRef: TemplateRef<any>;
	@Input() heightClass: string = "max-h-[15rem] h-[15rem]";
	@Input() fixedWidth: number = 500;
	@Input() fixedHeight: number = 0;
	@Input() showSelectedChildChips: boolean = false;
	@Input() showSelectedParentChips: boolean = false;
	@Input() isChildSearchable: boolean = false;
	@Input() childOptionTemplateRef: TemplateRef<any>;
	@Input() parentOptionTemplateRef: TemplateRef<any>;
	@Input() isCheckBoxHidden: boolean = false;
	@Input() isParentCheckBoxHidden: boolean = false;
	@Input() borderStyle: string;
	@Input() showOutlineLable: boolean = false;
	@Input() isDisplayDropdownIcon: boolean = false;
	@Input() isV2ApiCall: boolean = true;
	@Input() customLabelClass: string = "";
  @Input() isReset: boolean;

	@Output() selectionChanged = new EventEmitter<{
		id: { parent: number; child: number[] };
		value: { parent: string | number | boolean; child: string | number | boolean[] | string[] };
		data: { parent: any; child: any[] };
	}>();

	@Output() valueUpdated = new EventEmitter<{
		id: { parent: number; child: number[] };
		value: { parent: string | number | boolean; child: string | number | boolean[] };
		data: { parent: any; child: any[] };
	}>();

	@Output() showCascadeClickAction = new EventEmitter<void>();

	@Input() showCascade: boolean = true;

	public scrollEnum = ScrollTypeEnum;

	public parents: selectObject[] = [];
	public selectedParent: any;
	public totalParentsCount: number = 0;
	public totalParentPage: number;
	public isParentLoading: boolean = false;
	private defaultParentValue: number | null | undefined;

	public children: selectObject[] = [];
	public selectedChild: any[] = [];
	public totalChildrenCount: number = 0;
	public totalChildrenPage: number;
	public isChildLoading: boolean = false;
	private defaultChildValue: number[] | null;

	private parentApiSubscription: Subscription;
	private childApiSubscription: Subscription;

	protected unsubscribe$ = new Subject<void>();

	constructor(private scrollService: ScrollService, private fb: FormBuilder, private _cdr: ChangeDetectorRef) {
		if (!this.childSearchControl) this.childSearchControl = this.fb.control("");
	}

	ngOnInit() {
		if (this.parentDefaultSelectedValue) {
			this.defaultParentValue = cloneDeep(this.parentDefaultSelectedValue);
		}

		if (this.childDefaultSelectedValue && this.childDefaultSelectedValue?.length > 0) {
			this.defaultChildValue = cloneDeep(this.childDefaultSelectedValue);
		} else if (this.childDefaultSelectedValue) {
			this.defaultChildValue = cloneDeep(this.childDefaultSelectedValue);
		}

		if (!this.parentTemp) {
			this.getParent();
		}

		this.scrollListener(ScrollTypeEnum.SELECT_PARENT, this.totalParentsCount, 15, () => {
			if (this.totalParentPage > this.parentFilters.page_no) {
				this.parentFilters.page_no++;
				this.getParent();
			}
		});

		this.scrollListener(ScrollTypeEnum.SELECT_CHILD, this.totalChildrenCount, 15, () => {
			if (this.totalChildrenPage > this.childFilters.page_no) {
				this.childFilters.page_no++;
				this.getChildren();
			}
		});

		this.parentControl.valueChanges.subscribe(res => {
			if (res !== this.selectedParent?.id) {
				this.defaultParentValue = res;

				this.parents = [];

				this.getParent();
			}
		});

		this.childControl.valueChanges.subscribe(res => {
			if (
				!isEqual(
					res,
					this.selectedChild.map(row => row.id)
				)
			) {
				this.defaultChildValue = res;
				this.children.forEach(row => {
					if (this.isChildSelectionMultiple) {
						if (res?.includes(row.id)) row.selected = true;
					} else {
						if (Array.isArray(res)) {
							row.selected = row.id == res[0];
						} else {
							row.selected = row.id == res;
						}
					}
				});

				this.selectedChild = this.children.filter(val => val.selected);
			}
		});
		document.documentElement.style.setProperty("--popover-height", "100vh");

		this.childSearchControl.valueChanges
			.pipe(this.pickUntil(), debounceTime(DEBOUNCE_TIME), distinctUntilChanged())
			.subscribe(res => {
				if (this.selectedParent?.id) {
					this.childFilters.search_text = res;

					this.children = [];
					this.selectedChild = [];

					this.getChildren();
				}
			});
	}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["isReset"] && !changes["isReset"].firstChange) {
			this.clear();
		}
  }

	get isInValid(): boolean {
		return (
			this.parentControl.touched && this.parentControl.invalid && this.childControl.touched && this.childControl.invalid
		);
	}

	pickUntil<T>(): OperatorFunction<T, T> {
		return (source: Observable<T>) => source.pipe(takeUntil(this.unsubscribe$));
	}

	scrollListener(scrollIdentifier: string, totalCount: number, pageSize: number, scrollCallback: () => any) {
		let count = 1;
		const maxPageSize = Math.ceil(totalCount / pageSize);
		this.scrollService
			.scrollEvent()
			.pipe(this.pickUntil())
			.subscribe((identifier: string) => {
				if (identifier === scrollIdentifier && count !== maxPageSize) {
					scrollCallback();
					count++;
				}
			});
	}

	public getParent() {
		this.isParentLoading = true;

		this.parentApiSubscription?.unsubscribe();
		if (this.defaultParentValue) this.parentFilters.selected_id = this.defaultParentValue;
		this.parentApiSubscription = this.parentApi(this.parentFilters)
			.pipe(take(1), takeUntil(this.unsubscribe$))
			.pipe(
				tap({
					subscribe: () => (this.isParentLoading = true),
					finalize: () => (this.isParentLoading = false)
				})
			)
			.subscribe({
				next: (response: any) => {
					if (this.isV2ApiCall) {
						this.getParentV2(response);
					} else {
						this.getParentV1(response);
					}
				},
				error: err => {},
				complete: () => (this.isParentLoading = false)
			});
	}

	public getChildren() {
		this.isChildLoading = true;

		this.childFilters.parent_id = this.selectedParent.id;

		if (this.defaultChildValue && this.defaultChildValue.length > 0)
			this.childFilters.selected_id = this.defaultChildValue.join(",");

		this.childApiSubscription?.unsubscribe();

		this.childApiSubscription = this.childApi(this.childFilters)
			.pipe(take(1), takeUntil(this.unsubscribe$))
			.pipe(
				tap({
					subscribe: () => (this.isChildLoading = true),
					finalize: () => (this.isChildLoading = false)
				})
			)
			.subscribe({
				next: (response: any) => {
					if (this.isV2ApiCall) {
						this.getChildrenV2(response);
					} else {
						this.getChildrenV1(response);
					}
				},
				error: err => {},
				complete: () => {
					this.isChildLoading = false;
				}
			});
	}

	public selectParent(parent: selectObject) {
		if (this.selectedParent?.id == parent.id) return;

		this.selectedParent = parent;

		this.parentControl.patchValue(parent.id);
		this.parentControl.markAsDirty();

		this.children = [];
		this.selectedChild = [];

		this.getChildren();

		this.parents.forEach(row => {
			row.selected = row.id == parent.id;
		});
	}

	public selectChildren(isSelected: boolean, child: selectObject, isValuePatch = false) {
		child.selected = isSelected;

		this.children.forEach(row => {
			if (this.isChildSelectionMultiple) {
				if (row.id == child.id) row.selected = true && child.selected;
			} else {
				row.selected = row.id == child.id && child.selected;
			}
		});

		this.selectedChild = this.children.filter(val => val.selected);

		const selectedChildIds = this.selectedChild.map(row => row.id);
		const selectedChildValues = this.selectedChild.map(row => row.value);

		this.childControl.patchValue(selectedChildIds);

		this.selectionChanged.emit({
			id: { parent: this.selectedParent.id, child: selectedChildIds },
			value: { parent: this.selectedParent.value, child: selectedChildValues },
			data: { parent: this.selectedParent.data, child: this.selectedChild.map(row => row.data) }
		});
		if (isValuePatch) {
			this.valueUpdated.emit({
				id: { parent: this.selectedParent.id, child: selectedChildIds },
				value: { parent: this.selectedParent.value, child: selectedChildValues },
				data: { parent: this.selectedParent.data, child: this.selectedChild.map(row => row.data) }
			});
		}
	}

	public formatKeywordData() {
		return this.selectedChild.map(row => ({ id: row.id, value: `${row.value} - ${row.thaiValue}` })) ?? [];
	}

	public unSelectChildItem(childItem: IChipSet) {
		const currentItem = this.children.find(row => row.id === childItem.id);

		if (currentItem) this.selectChildren(false, currentItem);
	}

	showCascadeClicked() {
		this.showCascadeClickAction.emit();
	}

	public overallClick(event: Event) {
		event.preventDefault();
		event.stopPropagation();
	}

	protected clear(): void {
		this.parentControl.reset();
    this.childSearchControl.reset();
		this.childControl.setValue([]);
    this.selectedParent = undefined;
    this.childFilters.search_text = '';
	}

	private getParentV2(response: any) {
		this.totalParentPage = response.total_pages ?? 0;
		this.totalParentsCount = response.total_elements ?? 0;
		if (response.content) {
			this.children = [];
			this.selectedChild = [];
			this.parents.push(...response.content);

			if (this.defaultParentValue) {
				const selectedParent = this.parents.find(row => row.id == this.defaultParentValue);
				if (selectedParent) {
					this.selectParent(selectedParent);
				}
			}
		}

		this.defaultParentValue = null;

		delete this.parentFilters.selected_id;
	}

	private getParentV1(response: any) {
		this.totalParentPage = this.totalParentPage + 1;
		this.totalParentsCount = response.length ?? 0;
		if (response) {
			this.children = [];
			this.selectedChild = [];
			this.parents.push(...response);

			if (this.defaultParentValue) {
				const selectedParent = this.parents.find(row => row.id == this.defaultParentValue);
				if (selectedParent) {
					this.selectParent(selectedParent);
				}
			}
		}
	}

	private getChildrenV2(response: any) {
		this.totalChildrenPage = response.total_pages ?? 0;
		this.totalChildrenCount = response.total_elements ?? 0;

		if (response?.content) {
			this.children.push(...response.content);
			if (this.defaultChildValue && this.defaultChildValue.length > 0) {
				this.children.forEach(row => {
					if (this.defaultChildValue?.includes(row.id)) {
						this.selectChildren(true, row);
					}
				});
			}
			if (this.childControl.value) {
				this.children.forEach(row => {
					if (this.isChildSelectionMultiple) {
						if (this.childControl.value.includes(row.id)) row.selected = true;
					} else if (Array.isArray(this.childControl.value)) {
						row.selected = row.id == this.childControl.value[0];
					} else {
						row.selected = row.id == this.childControl.value;
					}
				});
			}
			this.selectedChild = this.children.filter(val => val.selected);
			this._cdr.markForCheck();
		}

		this.defaultChildValue = null;

		delete this.childFilters.selected_id;
	}

	private getChildrenV1(response: any) {
		this.totalChildrenPage = this.totalChildrenPage + 1;
		this.totalChildrenCount = response.length ?? 0;
		if (response) {
			this.children.push(...response);
			if (this.defaultChildValue && this.defaultChildValue.length > 0) {
				this.children.forEach(row => {
					if (this.defaultChildValue?.includes(row.id)) {
						this.selectChildren(true, row);
					}
				});
			}
			if (this.childControl.value) {
				this.children.forEach(row => {
					if (this.isChildSelectionMultiple) {
						if (this.childControl.value.includes(row.id)) row.selected = true;
					} else if (Array.isArray(this.childControl.value)) {
						row.selected = row.id == this.childControl.value[0];
					} else {
						row.selected = row.id == this.childControl.value;
					}
				});
			}
			this.selectedChild = this.children.filter(val => val.selected);
			this._cdr.markForCheck();
		}

		this.defaultChildValue = null;

		delete this.childFilters.selected_id;
	}

  ngOnDestroy() {
		this.unsubscribe$.next();
		this.unsubscribe$.complete();
		document.documentElement.style.setProperty("--popover-height", "300px");
	}
}
