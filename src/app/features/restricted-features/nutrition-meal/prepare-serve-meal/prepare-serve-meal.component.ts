/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { finalize } from "rxjs";
import { Moment } from "moment";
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
import {
	DEFAULT_PAGE_SIZE,
	DIALOG_WIDTH_LG,
	DIALOG_WIDTH_XL,
	MODAL_WIDTH_XS,
	TABLE_LOAD_DELAY
} from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { NutritionMealStatusEnum } from "@shared/enums/nutrition-meal.enum";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { NutritionMealPrepareViewModel } from "@shared/models/view/nutrition-meal.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NutritionMealWrapperService } from "@shared/services/local-services/wrapper/nutrition-meal-wrapper.service";
import { ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { PrintSingleStickersMealComponent } from "../../lab/patient-investigation/shared/print-single-stickers-meal/print-single-stickers-meal.component";
import { CancelRequestedComponent } from "../cancel-requested/cancel-requested.component";

import { PrintStickerMealComponent } from "./print-sticker-meal/print-sticker-meal.component";
import { FilterComboHelper } from "./prepare-serve-meal-filter-combo.helper";
import { IChipSet } from "@ui/chips/chips.interfaces";

@Component({
	selector: "app-prepare-serve-meal",
	templateUrl: "./prepare-serve-meal.component.html",
	styleUrls: ["./prepare-serve-meal.component.scss"]
})
export class PrepareServeMealComponent extends BaseComponent implements OnInit, AfterViewInit {
	filterConfig: IFilterConfig[];
	sessionFilterData: IFilterData;
	listingTileEnum: any;
	isFilterEmpty: any;
	resetBtnFilter: any;
	public totalItems: number = 0;
	public data: NutritionMealPrepareViewModel[];
	public oldCount: number = 0;
	public columns: any[] = [];
	public pageConfig: any = {
		is_pending: true,
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public isLoading = false;
	public isAcceptLoading = false;
	public activeFilter: IFiltersComboConfig = {} as any;
	public filtersComboList: IFiltersComboConfig[] = [];
	public showActiveItems = new FormControl<boolean>(true);
	public isPopoverOpen: boolean = false;
	public isEdit: boolean = false;
	public statusEnum = NutritionMealStatusEnum;
	public selectedRows: SelectionModel<NutritionMealPrepareViewModel> =
		new SelectionModel<NutritionMealPrepareViewModel>(true, []);
	public rowSelectionFormatter: ITableRowSelectionFormatter = {};

	constructor(
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private cd: ChangeDetectorRef,
		private router: Router,
		private filterComboHelper: FilterComboHelper,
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

	showActiveItemToggle() {
		if (this.showActiveItems.value) {
			this.pageConfig.is_pending = true;
		} else {
			delete this.pageConfig.is_pending;
		}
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
		this.loadList();
	}

	onVisitDateChange($event: Moment) {
		throw new Error("Method not implemented.");
	}

	onVisitDateReset() {
		throw new Error("Method not implemented.");
	}

	onExcelPdfExport() {}

	onPrintSummary() {
		this.router.navigate([`nutrition-meal/prepare-serve-meal/summary`]);
	}

	openNote(data: any) {
		this.isPopoverOpen = true;
		this.isEdit = true;
	}

	closeNote(_t124: any) {
		this.isPopoverOpen = false;
		this.isEdit = false;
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
							id: "patientID",
							displayValue$: this.translocoService.selectTranslate("Patient ID", {}, "nutritionMeal"),
							value: "patientID"
						},
						{
							id: "patientName",
							displayValue$: this.translocoService.selectTranslate("Patient name", {}, "nutritionMeal"),
							value: "patientName"
						},
						{
							id: "visitID",
							displayValue$: this.translocoService.selectTranslate("AN/VN", {}, "nutritionMeal"),
							value: "visitID"
						},
						{
							id: "roomNo",
							displayValue$: this.translocoService.selectTranslate("Room", {}, "nutritionMeal"),
							value: "roomNo"
						},
						{
							id: "bedNo",
							displayValue$: this.translocoService.selectTranslate("Bed", {}, "nutritionMeal"),
							value: "bedNo"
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
			this.filterComboHelper.checkboxFilter2,
			this.filterComboHelper.groupOthers
		];
	}

	private formatComboFilterParams(filtersData: any) {
		if (filtersData.meal_group) {
			const checkedIds = filtersData.meal_group.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.meal_group_list = checkedIds;
		}

		if (filtersData.nutrition_category) {
			this.pageConfig.nutrition_category_list = filtersData.nutrition_category;
		}else {
      delete this.pageConfig.nutrition_category_list;
    }

		if (filtersData.nurse_station) {
			const checkedIds = filtersData.nurse_station;
			this.pageConfig.station_uuid_list = checkedIds;
		}else {
      delete this.pageConfig.station_uuid_list;
    }

    if (filtersData.ward) {
			const checkedIds = filtersData.ward;
			this.pageConfig.ward = checkedIds;
		}else {
      delete this.pageConfig.ward;
    }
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

	public rowSelectionChanged(data: NutritionMealPrepareViewModel[]) {
		this.selectedRows.clear();
		this.selectedRows.select(...data);
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setFilterConfig();
			this.setTableConfig();
			this.setComboFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	ngOnInit() {
		this.loadList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "nutritionMeal"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				disabled: true,
				show: true,
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "nutritionMeal"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
				minWidth: "175px",
				show: true,
				width: "200px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("religion", {}, "nutritionMeal"),
				valueFieldPath: ["religion"],
				fieldId: "religion",
				width: "100px",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("food_allergy", {}, "nutritionMeal"),
				valueFieldPath: null,
				fieldId: "food_allergy",
				sortable: true,
				show: true,
				minWidth: "150px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("diagonis", {}, "nutritionMeal"),
				valueFieldPath: null,
				fieldId: "diagnosis",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("past_history", {}, "nutritionMeal"),
				valueFieldPath: null,
				fieldId: "past_history",
				sortable: true,
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("npo", {}, "nutritionMeal"),
				valueFieldPath: null,
				fieldId: "npo",
				show: true,
				minWidth: "70px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("an_vn", {}, "nutritionMeal"),
				valueFieldPath: null,
				fieldId: "visit_no",
				show: true,
				minWidth: "150px",
        formatter(rowData : NutritionMealPrepareViewModel, colDef: any) {
					return `${rowData.admission_no ? rowData.admission_no : "-"} / ${rowData.visit_id ? rowData.visit_id : "-"}`
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("visit_status", {}, "nutritionMeal"),
				valueFieldPath: null,
				fieldId: "visit_status",
				sortable: true,
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("source", {}, "nutritionMeal"),
				valueFieldPath: ["patient_type"],
				fieldId: "source",
				class: "align-middle",
				show: true,
				minWidth: "150px",
				// formatter: (rowData: any, colDef?: any) => {
				// 	return `OPD`;
				// }
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "nutritionMeal"),
				valueFieldPath: ["department_name"],
				fieldId: "department",
				class: "align-middle",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("ward_station", {}, "nutritionMeal"),
				valueFieldPath: ["station_name"],
				fieldId: "ward_station",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("room_no", {}, "nutritionMeal"),
				valueFieldPath: ["room_no"],
				fieldId: "room_no",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("bed_no", {}, "nutritionMeal"),
				valueFieldPath: ["bed_no"],
				fieldId: "bed_no",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_date", {}, "nutritionMeal"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("meal_type", {}, "nutritionMeal"),
				valueFieldPath: ["meal_group"],
				fieldId: "meal_type",
				class: "align-middle",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("meal_sub_type", {}, "nutritionMeal"),
				valueFieldPath: ["meal_sub_group"],
				fieldId: "meal_sub_type",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "nutritionMeal"),
				valueFieldPath: ["item_name_english"],
				fieldId: "item_name",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("nutrition_category", {}, "nutritionMeal"),
				valueFieldPath: ["category_name"],
				fieldId: "nutrition_category",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("nutrition_sub_category", {}, "nutritionMeal"),
				valueFieldPath: ["sub_category_name"],
				fieldId: "nutrition_sub_category",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_id", {}, "nutritionMeal"),
				valueFieldPath: ["order_no"],
				fieldId: "cc",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_quantity", {}, "nutritionMeal"),
				valueFieldPath: ["quantity"],
				fieldId: "quantity",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("cancel_note", {}, "nutritionMeal"),
				valueFieldPath: ["note"],
				fieldId: "order_note",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "nutritionMeal"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction",
				show: true,
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "nutritionMeal"),
				valueFieldPath: null,
				fieldId: "or_request_status",
				show: true,
				fixed: true,
				pinned: "right",
				minWidth: "80px"
			}, // {
			// 	columnLabel: this.translocoService.selectTranslate("note", {}, "nutritionMeal"),
			// 	valueFieldPath: null,
			// 	fieldId: "note",
			// 	show: true,
			// 	fixed: true,
			// 	pinned: "right",
			// 	minWidth: "80px"
			// },
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "nutritionMeal"),
				valueFieldPath: null,
				fieldId: "action",
				pinned: "right",
				disabled: true,
				fixed: true,
				show: true,
				width: "100px",
				class: "align-middle"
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
	public getAnesthetistsNames(rowData: NutritionMealPrepareViewModel): IChipSet[] {
		this.chipTest = [];
		for (const anesthetists of rowData.past_history) {
			this.chipTest.push({ id: anesthetists, value: anesthetists });
		}

		return this.chipTest;
	}

  getFoodAllergyNames(rowData: NutritionMealPrepareViewModel): IChipSet[] {
    this.chipTest = [];
		for (const allergy of rowData.food_allergy) {
			this.chipTest.push({ id: allergy, value: allergy });
		}

		return this.chipTest;
  }

	getColor(status: string): string {
		switch (status) {
			case "Checked In":
				return "text-purple-default";
			case "Doctor Complete":
				return "text-green-default";
			case "Forward To Doctor":
				return "text-yellow-default";
			default:
				return "text-red-default"; // Default color
		}
	}

	getVisitStatus(value: string): string {
		if (value === "Checked In") {
			return "Checked in";
		}

		if (value === "Forward To Doctor") {
			return "Waiting Completed";
		}

		if (value === "Doctor Complete") {
			return "Completed";
		}

		return value;
	}

	private setRowSelectionFormatter() {
		this.rowSelectionFormatter = {
			disabled: (rowData: NutritionMealPrepareViewModel) => {
				return rowData.meal_preparation_status !== NutritionMealStatusEnum.pending;
			}
		};
	}

	public loadList() {
		this.isLoading = true;

		this.wrapperService
			.getAllNutritionMealList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.selectedRows.clear();
					this.data = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.setRowSelectionFormatter();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	acceptOrder() {
		this.isAcceptLoading = true;
		const payload = {
			integration_ids: this.selectedRows.selected.map(row => row.integration_id)
		};
		this.wrapperService
			.acceptNutritionMeal(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isAcceptLoading = false))
			)
			.subscribe({
				next: res => {
					this.selectedRows.clear();
					const confirmedMessage = this.translocoService.translate("Accept Success", {}, "nutritionMeal");
					this.utilityService.showSnackBarCloseLabel(confirmedMessage);
					this.loadList();

					this.openMealSticker(res);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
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

	OnCancelReason(id: number, orderId: any) {
		const dialogRef = this.matDialog.open<CancelRequestedComponent>(CancelRequestedComponent, {
			width: MODAL_WIDTH_XS,
			data: {
				orderId: orderId,
				id: id
			}
		});

		dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {
			if (result === "reload") {
				this.loadList();
				this.cd.detectChanges();
			}
		});
	}

	onUndoCancel(id: number) {
		this.isLoading = true;
		const payload = {
			integration_ids: [id]
		};
		this.wrapperService
			.undoCancelNutritionMeal(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const confirmedMessage = this.translocoService.translate("Undo Cancelled Success", {}, "nutritionMeal");
					this.utilityService.showSnackBarCloseLabel(confirmedMessage);
					this.loadList();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					this.reloadPage();
				}
			});
	}

	openMealSticker(row: any) {
		const dialogRef = this.matDialog.open(PrintStickerMealComponent, {
			data: {
				data: row.content
			},
			width: DIALOG_WIDTH_XL,
			autoFocus: false
		});

		dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {
			if (result === "reload") {
				this.reloadPage();
				this.cd.detectChanges();
			}
		});
	}

	openMealStickerSingle(row: any) {
		this.matDialog.open(PrintSingleStickersMealComponent, {
			data: {
				data: row
			},
			width: DIALOG_WIDTH_XL,
			autoFocus: false
		});
	}

	reloadPage(): void {
		const currentUrl = this.router.url;
		this.router.navigateByUrl("/", { skipLocationChange: true }).then(() => {
			this.router.navigate([currentUrl]);
		});
	}
}
