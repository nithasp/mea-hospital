/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { finalize } from "rxjs";
import { RequestPatientDocDialogComponent } from "src/app/shared/components/feature/request-patient-doc-dialog/request-patient-doc-dialog.component";

import { SelectionModel } from "@angular/cdk/collections";
import { AfterViewInit, ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH_LG, DIALOG_WIDTH_XL, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { formatLocalDate, getCurrentDateTime } from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { NutritionMealPrepareSummaryViewModel } from "@shared/models/view/nutrition-meal-summary.view";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NutritionMealWrapperService } from "@shared/services/local-services/wrapper/nutrition-meal-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { PrintSummaryMealComponent } from "../../../lab/patient-investigation/shared/print-summary-meal/print-summary-meal.component";

import { FilterSummaryComboHelper } from "./summary-prepare-serve-meal-filter-combo.helper";

@Component({
	selector: "app-summary-prepare-serve-meal",
	templateUrl: "./summary-prepare-serve-meal.component.html",
	styleUrls: ["./summary-prepare-serve-meal.component.scss"]
})
export class SummaryPrepareServeMealComponent extends BaseComponent implements OnInit, AfterViewInit {
	filterConfig: IFilterConfig[];
	sessionFilterData: IFilterData;
	listingTileEnum: any;
	isFilterEmpty: any;
	resetBtnFilter: any;
	public totalItems: number = 0;
	public data: NutritionMealPrepareSummaryViewModel[] = [];
	public columns: ITableColumn<NutritionMealPrepareSummaryViewModel>[] = [];
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public isLoading = false;
	rowHalfSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	public activeFilter: IFiltersComboConfig = {} as any;
	public filtersComboList: IFiltersComboConfig[] = [];
	public isPopoverOpen: boolean = false;
	public isEdit: boolean = false;
	visitDateControl = new FormControl<string | null>(null);

	constructor(
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private cd: ChangeDetectorRef,
		private router: Router,
		private filterComboHelper: FilterSummaryComboHelper,
		private opdWrapperService: OpdWrapperService,
		private wrapperService: NutritionMealWrapperService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	pageFilterReset($event: IFilterData) {
		throw new Error("Method not implemented.");
	}

	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this.loadList();
	}

	handleFilters(filterData: IFilterData) {
		const selectedItemIds = filterData.groupSelectSearch1.selectedItemIds || [];
		const searchIn = selectedItemIds.join(",");
		this.pageConfig = {
			...this.pageConfig,
			search_text: filterData.groupSelectSearch1.searchText,
			search_in: searchIn
		};

		if (!this.pageConfig.search_text) delete this.pageConfig.search_text;
		this.loadList();
	}

	private formatComboFilterParams(filtersData: any) {
		if (filtersData.meal_group) {
			const checkedIds = filtersData.meal_group.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.meal_group_list = checkedIds;
		}

		if (filtersData.nutrition_category) {
			this.pageConfig.category = filtersData.nutrition_category;
		}else{
      delete this.pageConfig.category;
    }

		if (filtersData.ward) {
			this.pageConfig.ward = filtersData.ward;
		}else{
      delete this.pageConfig.ward;
    }
	}

	public onVisitDateChange(value: any) {
		this.pageConfig.date = formatLocalDate(value ?? "", "DD-MM-YYYY");
		this.loadList();
	}

	onVisitDateReset() {
		delete this.pageConfig.date;
		this.loadList();
	}

	openNote(data: any) {
		this.isPopoverOpen = true;
		this.isEdit = true;
	}

	private setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "meal_group",
							displayValue$: this.translocoService.selectTranslate("meal_group", {}, "nutritionMeal"),
							value: "meal_group"
						},
						{
							id: "nutrition_category",
							displayValue$: this.translocoService.selectTranslate("nutrition_category", {}, "nutritionMeal"),
							value: "nutrition_category"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	public setComboFilterConfig() {
		this.filtersComboList = [
			this.filterComboHelper.checkboxFilter,
			this.filterComboHelper.groupOthers2,
			this.filterComboHelper.groupOthers
		];
	}

	public onTableColumnChanges(data: any) {}
	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadList();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadList();
		}, TABLE_LOAD_DELAY);
	}

	ngOnInit() {
		this.setFilterConfig();
		this.setComboFilterConfig();
		this.visitDateControl.setValue(getCurrentDateTime());
		this.pageConfig.date = formatLocalDate(getCurrentDateTime() ?? "", "DD-MM-YYYY");
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("meal_group", {}, "nutritionMeal"),
				valueFieldPath: ["meal_group"],
				fieldId: "meal_group",
				width: "15%",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("nutrition_category", {}, "nutritionMeal"),
				valueFieldPath: ["nutrition_category"],
				fieldId: "nutrition_category",
				show: true,
				width: "70%",
				formatter(rowData, colDef) {
					return !rowData?.nutrition_category || rowData.nutrition_category === "null"
						? "Category not selected"
						: rowData.nutrition_category;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty", {}, "nutritionMeal"),
				valueFieldPath: ["quantity"],
				fieldId: "quantity",
				show: true,
				width: "15%"
			}
		];
	}

	getTooltipText(data: string[], maxItems: number): string {
		if (data.length > maxItems) {
			const remainingItems = data
				.slice(maxItems)
				.map(item => `- ${item}`)
				.join("\n");
			return remainingItems;
		}
		return "";
	}

	chipTest: any = [];
	/* GET FOR TEST */
	public getAnesthetistsNames(rowData: ORReviewsViewModel): any {
		this.chipTest = [];
		for (const anesthetists of rowData.anesthetists) {
			this.chipTest.push({ id: anesthetists.anesthetist_name, value: anesthetists.anesthetist_name });
		}

		return this.chipTest;
	}

	colorCodes = [
		"#FFB800", // Yellow/500 // rgba
		"#00A8FF", // Primary/Primary
		"#198FFF", // Blue/500
		"#13C2C2", // Cyan/500
		"#722ED1", // purple/500
		"#EF4444", // red/500
		"#7C7C7C" // Netral
	];
	getRandomColor() {
		const randomIndex = Math.floor(Math.random() * this.colorCodes.length);
		return this.colorCodes[randomIndex];
	}

	public loadList() {
		this.isLoading = true;

		this.wrapperService
			.getAllSummaryNutritionMealList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: (response: any) => {
					this.data = response?.content ?? [];
					this.totalItems = response?.total_elements ?? 0;
				},
				error: (err: any) => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	openMedicalRecordRequestDialog() {
		const dialogRef = this.matDialog.open(RequestPatientDocDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH_LG
		});

		dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {
			this.cd.detectChanges();
		});
	}

	public routeToBack() {
		this.router.navigate([`nutrition-meal/prepare-serve-meal`]);
	}

	onPrintSummary() {
		const dialogRef = this.matDialog.open<PrintSummaryMealComponent>(PrintSummaryMealComponent, {
			data: {
				data: {},
				date: this.pageConfig.date,
				pageNo: this.pageConfig.page_no,
				pageSize: this.pageConfig.page_size,
				department: this.pageConfig.department
			},

			width: DIALOG_WIDTH_XL,
			autoFocus: false
		});
		dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {
			this.cd.detectChanges();
		});
	}

	public departmentSelectedChanges(data: any) {
		this.pageConfig.department = [];
		this.pageConfig.department.push(data.id);
		this.loadList();
	}

	useDepartmentApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};
}
