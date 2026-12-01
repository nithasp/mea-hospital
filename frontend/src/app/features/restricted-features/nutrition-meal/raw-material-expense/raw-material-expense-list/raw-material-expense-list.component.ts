import { AfterViewInit, Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_XS, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { FilterEnum } from '@shared/enums/filter.enum';
import { ListingTileEnum } from '@shared/enums/listing-tile.enum';
import { getCurrentLocalDateTime, hasFilterDataInSessionStorage, parseDate } from '@shared/functions';
import { IFilterConfig, IFilterData, IFilterDateTimeConfig } from '@shared/models/interfaces/computed/IFilter';
import { IRawMaterialExpenseFilters } from '@shared/models/interfaces/filters/IRawMaterialExpenseFilters';
import { NutritionRawMaterialExpenseViewModel } from '@shared/models/view/nutrition-raw-material-expense.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { NutritionMealWrapperService } from '@shared/services/local-services/wrapper/nutrition-meal-wrapper.service';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { finalize } from 'rxjs';
import { CreateEditRawMaterialExpenseComponent } from '../create-edit-raw-material-expense/create-edit-raw-material-expense.component';
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from '@shared/constants/date-time';
import { DeleteDialogWrapperComponent } from '@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component';

@Component({
  selector: 'app-raw-material-expense-list',
  templateUrl: './raw-material-expense-list.component.html',
  styleUrls: ['./raw-material-expense-list.component.scss']
})
export class RawMaterialExpenseListComponent extends BaseComponent implements OnInit, AfterViewInit {
  public totalItems: number = 0;
	public data: NutritionRawMaterialExpenseViewModel[];
  public columns: ITableColumn<NutritionRawMaterialExpenseViewModel>[] = [];
  public filterConfig: Array<IFilterConfig> = [];
  public pageConfig: IRawMaterialExpenseFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
	};
	public isLoading = false;
	public isFilterEmpty = true;
  public sessionFilterData: IFilterData;
  readonly listingTileEnum = ListingTileEnum;
  public currentDate = getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT);

  constructor(
    private _nutritionMealWrapperService: NutritionMealWrapperService,
    private _translocoService: TranslocoService,
		private _utilityService: UtilityService,
		private _matDialog: MatDialog,
    private _breadcrumbV2Helper: BreadcrumbV2Helper,
  ) {
    super();
  }

  ngOnInit(): void {
    this.checkForPreviousFilters();
    this.setBreadcrumbV2();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
			this.setFilterConfig();
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
  }

  get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

  public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadList();
	}

  private setTableConfig() {
		this.columns = [
			{
				columnLabel: this._translocoService.selectTranslate("date", {}, "rawMaterialExpense"),
				valueFieldPath: ["date"],
				fieldId: "date",
        sortable: true
			},
      {
				columnLabel: this._translocoService.selectTranslate("in_patient_no", {}, "rawMaterialExpense"),
				valueFieldPath: ["in_patient_no"],
				fieldId: "in_patient_no",
        sortable: true
			},
      {
				columnLabel: this._translocoService.selectTranslate("cost_per_person", {}, "rawMaterialExpense"),
				valueFieldPath: ["cost_per_person"],
				fieldId: "cost_per_person",
        sortable: true
			},
      {
				columnLabel: this._translocoService.selectTranslate("total_cost", {}, "rawMaterialExpense"),
				valueFieldPath: ["total_cost"],
				fieldId: "total_cost"
			},
      {
				columnLabel: this._translocoService.selectTranslate("created_by", {}, "rawMaterialExpense"),
				valueFieldPath: ["created_by_name"],
				fieldId: "created_by_name",
			},
      {
				columnLabel: this._translocoService.selectTranslate("created_date", {}, "rawMaterialExpense"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
        sortable: true
			},
      {
				fieldId: "action",
				pinned: "right",
				width: "20px"
			},
    ]
  }

  private setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.DATE_RANGE_INPUT1,
				type: "date-range",
				config: {
					label: this._translocoService.selectTranslate("Date Range", {}, "shared"),
					placeholder$: this._translocoService.selectTranslate("Select Range", {}, "shared"),
          maxDate: this.currentDate
				} as IFilterDateTimeConfig
			},
    ]
  }

  public handleFilters(filterData: IFilterData) {
		if (!filterData) return;

    if(filterData?.dateRangeInput1?.begin) {
      const startDate = (filterData.dateRangeInput1.begin as string);
      const endDate = filterData?.dateRangeInput1?.end ? (filterData.dateRangeInput1.end as string) : (filterData.dateRangeInput1.begin as string);
      this.pageConfig.date_range = {
        type: "range",
        date_from: parseDate(startDate, DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT),
        date_to: parseDate(endDate, DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT),
      }
    } else delete this.pageConfig.date_range;

		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.loadList();
	}

  private checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.NUTRITION_MEAL_RAW_MATERIAL_EXPENSE);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		}
		this.loadList();
	}

  public loadList() {
		this.isLoading = true;

		this._nutritionMealWrapperService
			.getRawMaterialExpenseList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.data = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

  public openCreateEditDialog(data: NutritionRawMaterialExpenseViewModel | null = null) {
    this._matDialog
      .open(
        CreateEditRawMaterialExpenseComponent, {
          autoFocus: false,
          width: MODAL_WIDTH_XS,
          data
        }
      )
      .afterClosed()
      .pipe(this.pickFirstOrUntil())
      .subscribe((refresh: boolean) => {
        if(refresh) this.loadList();
      })
  }

  public onDeleteItem(data: NutritionRawMaterialExpenseViewModel) {
    this._matDialog
      .open(
        DeleteDialogWrapperComponent, {
          autoFocus: false,
          width: MODAL_WIDTH_XS,
          data: {
            deleteActionCallback: () => this._nutritionMealWrapperService.deleteRawMaterialExpense(data.id),
            successMsg: this._translocoService.translate("deleted_entry_success_msg", {}, "shared")
          }
        }
      )
      .afterClosed()
      .pipe(this.pickFirstOrUntil())
      .subscribe(res => {
        if(res) this.loadList();
      })
  }

  private setBreadcrumbV2(): void {
		this._breadcrumbV2Helper.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("raw_material_expense", {}, "rawMaterialExpense"),
			items: [
				{
					label: this._translocoService.selectTranslate("raw_material_expense", {}, "rawMaterialExpense"),
					url: `/${MAIN_MENU_ROUTES.nutritionMeal}/${SUB_MENU_ROUTES.nutritionMealRawMaterialExpense}`
				},
				{
					label: this._translocoService.selectTranslate("raw_material_expense_list", {}, "rawMaterialExpense"),
					url: `/${MAIN_MENU_ROUTES.nutritionMeal}/${SUB_MENU_ROUTES.nutritionMealRawMaterialExpense}`
				}
			]
		});
	}
}
