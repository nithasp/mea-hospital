import { debounceTime, finalize, Observable, Subject, takeUntil } from "rxjs";

import { CommonModule } from "@angular/common";
import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	TemplateRef
} from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { DEBOUNCE_TIME, DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

import { TextTitleComponent } from "../../text/text-title/text-title.component";
import { InputCheckboxComponent } from "../input-checkbox/input-checkbox.component";

@Component({
	selector: "app-multiple-input-checkbox",
	standalone: true,
	templateUrl: "./multiple-input-checkbox.component.html",
	styleUrls: ["./multiple-input-checkbox.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }],
	imports: [CommonModule, InputCheckboxComponent, TranslocoModule, ScrollDirective, TextTitleComponent]
})
export class MultipleInputCheckboxComponent extends BaseControlComponent implements OnInit, OnChanges {
	@Input() isChecked: boolean = false;
	@Input() isIndeterminate: boolean = false;
	@Input() classLabel: string;
	@Input() contentTemplateRef: TemplateRef<any>;
	@Input() labelTemplateRef: TemplateRef<any>;
	@Input() isMultiple: boolean = false;
	@Input() apiCall!:
		| ((pageConfig: ICommonFilters, search: string) => Observable<Array<AutoCompleteOption<any>>>)
		| null;
	@Input() isAsyncData = false;
	@Input() items: Array<AutoCompleteOption<any>> = [];
	@Input() isPaginatedData: boolean = true;
	@Input() isInline = false;

	@Input() pageSize = DEFAULT_PAGE_SIZE;
	@Input() scrollOffset: number = 2;
	@Input() isReset = false;
	@Input() isEdit = false;
	@Input() scrollTypeEnum: string;
	@Input() headerText: string | null = "";
	@Input() showSelectionCount: boolean;
	@Input() masterType: MasterDataEnum;
	@Input() language: TranslationLanguageEnum;
	@Input() includedKeys: Array<any> | "all" = "all";

	@Output() selectionChanged = new EventEmitter<Array<AutoCompleteOption<any>>>();

	pageConfig: ICommonFilters = {
		page: 1,
		q: {
			selectedIdOnTop: [],
			filters: {},
			searches: {}
		}
	};
	loading: boolean = false;
	isNextPageExists = true;
	displayedData: Array<AutoCompleteOption<any>> = [];

	activeLanguage = TranslationLanguageEnum.ENGLISH;
	translationLanguageEnum = TranslationLanguageEnum;
	searchText: string = "";
	scrollEnum = ScrollTypeEnum;
	selectedData: Array<AutoCompleteOption<any>> = [];
	selectedIds: any[] = [];
	private debounce$ = new Subject<Array<AutoCompleteOption<any>>>();

	constructor(
		private translocoService: TranslocoService,
		private cdr: ChangeDetectorRef,
		private autocompleteService: AutocompleteService
	) {
		super();
	}

	getApiCall = () => {
		return this.apiCall
			? this.apiCall(this.pageConfig, this.searchText)
			: this.autocompleteService.getMasterType(this.masterType, this.pageConfig, this.includedKeys, this.language);
	};
	ngOnInit() {
		this.handleSelectionChangeEvents();
		this.setData();
		this.handleLanguageChange();
	}

	override ngOnChanges(changes: SimpleChanges) {
		if (changes["isReset"] && !changes["isReset"].firstChange) {
			this.resetState();
			this.control.patchValue(null, { emitEvent: false });
		}
		if (changes["isEdit"] && !changes["isEdit"].firstChange) {
			this.resetState();
		}
	}

	handleSelectionChangeEvents() {
		this.debounce$.pipe(debounceTime(DEBOUNCE_TIME)).subscribe({
			next: val => {
				this.selectionChanged.emit(val);
			}
		});
	}

	setData() {
		if (!this.isAsyncData) {
			this.displayedData = this.items && [...this.items];
		} else {
			// this.setSelectedIds();
			this.loadDataFromServer();
		}
	}

	setSelectedIds() {
		if (this.isAsyncData && this.isPaginatedData && this.control.value) {
			this.pageConfig.q.selectedIdOnTop = Array.isArray(this.control.value) ? this.control.value : [this.control.value];
		}
	}

	loadDataFromServer(isScrolled = false) {
		if (!this.apiCall && !this.masterType) {
			return;
		}
		this.pageConfig.q = { ...this.pageConfig.q, pageSize: this.pageSize };
		this.loading = true;
		this.getApiCall()
			.pipe(
				takeUntil(this.unsubscribe$),
				finalize(() => (this.loading = false))
			)
			.subscribe({
				next: response => {
					this.isNextPageExists = response.length >= this.pageSize;
					this.displayedData = isScrolled ? this.displayedData.concat(response) : [...response];
				},
				error: err => {
					if (isScrolled) {
						this.pageConfig.page! -= 1;
					}
				}
			});
	}

	private handleLanguageChange() {
		this.activeLanguage = this.translocoService.getActiveLang() as TranslationLanguageEnum;
		this.translocoService.langChanges$.pipe(takeUntil(this.unsubscribe$)).subscribe({
			next: lang => (this.activeLanguage = lang as TranslationLanguageEnum)
		});
	}

	onSelectionChanged(checked: boolean, data: AutoCompleteOption<any>) {
		if (checked) {
			this.selectedData.push(data);
			this.selectedIds.push(data.id);
		} else {
			const itemIndex = this.selectedData.findIndex(item => item.id === data.id);
			this.selectedData.splice(itemIndex, 1);
			this.selectedIds.splice(itemIndex, 1);
		}
		this.control.patchValue(this.selectedIds);
		this.cdr.detectChanges();
		this.debounce$.next(this.selectedData);
	}

	private resetState() {
		this.selectedData = [];
		this.selectedIds = [];

		if (this.isAsyncData && this.isPaginatedData) {
			this.pageConfig.page = 1;
			this.isNextPageExists = false;
			this.loadDataFromServer();
		}
	}
}
