import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormControl } from "@angular/forms";
import { DEBOUNCE_TIME } from "@shared/constants/utility";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ScrollService } from "@shared/services/global-services/wrapper/scroll.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import {
	Observable,
	OperatorFunction,
	Subject,
	Subscription,
	debounceTime,
	of,
	switchMap,
	take,
	takeUntil,
	tap
} from "rxjs";

@Component({
	selector: "app-search-list",
	templateUrl: "./search-list.component.html",
	styleUrls: ["./search-list.component.scss"]
})
export class SearchListComponent implements OnInit, OnChanges {
	@Input() searchListApi!: (pageConfig: ICommonFiltersV2) => Observable<Array<AutoCompleteOption<any>>>;
	@Input() selectedParent: string = "radiology";
	@Input() searchListFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		is_active: 1,
		searchList: this.selectedParent
	};

	@Output() selectionElement = new EventEmitter<any>();

	public searchString = new FormControl<string>("");
	private searchListSubscription: Subscription;
	public isSearchListLoading: boolean = false;
	protected unsubscribe$ = new Subject<void>();
	public searchList: Array<AutoCompleteOption<any>> = [];
	public scrollEnum = ScrollTypeEnum;
	public totalParentsCount: number = 0;
	public totalParentPage: number;

	constructor(
    private scrollService: ScrollService,
    private patientOrderWrapperService: PatientOrderWrapperService,
  ) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["selectedParent"] && !changes["selectedParent"].firstChange) {
			this.searchListFilter.searchList = this.selectedParent;
			this.searchListFilter.page_no = 1;
			this.searchList = [];
			delete this.searchListFilter.search_text;
			this.searchString.reset();
		}
	}

	ngOnInit(): void {
		this.searchValueChanges();
		this.searchScrollListener();
		this.getSearchList();
	}

	public searchScrollListener() {
		this.scrollListener(ScrollTypeEnum.PATIENT_ORDER_CATALOG_SEARCH, this.totalParentsCount, 15, () => {
			if (this.totalParentPage > this.searchListFilter.page_no) {
				this.searchListFilter.page_no++;
				this.getSearchList();
			}
		});
	}

	public searchValueChanges() {
		this.searchString.valueChanges.pipe(debounceTime(DEBOUNCE_TIME), takeUntil(this.unsubscribe$)).subscribe({
			next: searchStr => {
				this.searchListFilter.search_text = searchStr?.trim();
				this.searchListFilter.page_no = 1;
				this.searchList = [];
				this.getSearchList();
			}
		});
	}

	public getSearchList() {
		this.isSearchListLoading = true;
		if (!this.searchListFilter.search_text) {
			delete this.searchListFilter.search_text;
		}
		this.patientOrderWrapperService
			.getSearchCatalogs(this.searchListFilter)
			.pipe(
				take(1),
				takeUntil(this.unsubscribe$),
				tap({
					subscribe: () => (this.isSearchListLoading = true)
				}),
				switchMap((response: any) => {
					if (Array.isArray(response?.content)) {
						this.searchList.push(...response.content);
					}
					this.totalParentPage = response?.total_pages ?? 0;
					this.totalParentsCount = response.total_elements ?? 0;
					return of(response);
				})
			)
			.subscribe({
				next: (response: any) => {},
				complete: () => {
					this.isSearchListLoading = false;
				}
			});
	}

	public onSelectCatalogItem(index: number, element: any) {
		this.selectionElement.emit(element);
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
}
