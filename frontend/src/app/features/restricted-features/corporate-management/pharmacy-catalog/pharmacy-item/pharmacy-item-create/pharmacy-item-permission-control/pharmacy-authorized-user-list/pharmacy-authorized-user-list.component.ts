import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FilterEnum } from '@shared/enums/filter.enum';
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from '@shared/models/interfaces/computed/IFilter';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from '@shared/components/base/base.component';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { DEFAULT_PAGE_SIZE, MAX_MODAL_WIDTH, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { IPharmacyAuthorizedUserFilter } from '@shared/models/interfaces/filters/ICorpPharmacyItem ';
import { PharmacyAuthorizedUserAddComponent } from '../pharmacy-authorized-user-add/pharmacy-authorized-user-add.component';
import { finalize } from 'rxjs';
import { CorpPharmacyItemAuthorizedUserViewModel } from '@shared/models/view/corp-pharmacy-item-authorized-user.view';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { ActivatedRoute } from '@angular/router';
import { hasFilterDataInSessionStorage } from '@shared/functions/filter.functions';
import { ListingTileEnum } from '@shared/enums/listing-tile.enum';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { MatDialog } from '@angular/material/dialog';
import { CorpPharmacyItemWrapperService } from '@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service';
import {
	formatChipset,
	getDefaultErrorHandlerConfig,
	removeEmptyOrNullFromObject
} from "@shared/functions/utility.functions";
import { FormControl } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';

@Component({
  selector: 'app-pharmacy-authorized-user-list',
  templateUrl: './pharmacy-authorized-user-list.component.html',
  styleUrls: ['./pharmacy-authorized-user-list.component.scss'],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})

export class PharmacyAuthorizedUserListComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild("staffTypeTemplate") staffTypeTemplate!: TemplateRef<any>;
	@ViewChild("specialtyTemplate") specialtyTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("departmentTemplate") departmentTemplate!: TemplateRef<any>;

	public filterConfig: Array<IFilterConfig> = [];
	public pharmacyId: number;
	public itemPermissionId: number;
	public isLoading = true;
	public userList: CorpPharmacyItemAuthorizedUserViewModel[] = [];
	public totalItems: number = 0;
	public columns: ITableColumn<CorpPharmacyItemAuthorizedUserViewModel>[] = [];
	public sessionFilterData: IFilterData;
	public listingTileEnum = ListingTileEnum;
	public isFilterEmpty: boolean = true;
	public resetBtnFilter = { value: false };
	public showActiveItems = new FormControl<boolean>(false);
  public pageConfig: IPharmacyAuthorizedUserFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
    permission_control_id: 0
	};

  constructor(
		private route: ActivatedRoute,
		private translocoService: TranslocoService,
		private pharmacyItemWrapperService: CorpPharmacyItemWrapperService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
	) {
		super();
	}

  get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

  ngOnInit() {
		this.route.params.pipe(this.pickUntil()).subscribe((params: any) => {
			if (params.id && params.id != "add-item") this.pharmacyId = params.id;
			if (params.permissionId && params.permissionId != "add-item") this.itemPermissionId = params.permissionId;
		});
		this.setDefaultPageV2(this.pageConfig);
		this.setFilterConfig();
		this.checkForPreviousFilters();
	}

  ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadAuthorizedUserList();
		}, TABLE_LOAD_DELAY);
	}

  public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(
			this.listingTileEnum.CORPORATE_MANAGEMENT_PHARMACY_AUTHORIZED_USER
		);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadAuthorizedUserList();
		}
	}
  
  public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadAuthorizedUserList();
	}

  private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

  public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this.showActiveItems.setValue(null);
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on
		};
		this.pageConfig = defaultKeys;
	}

  public setFilterConfig() {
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
							id: "staff_uuid",
							displayValue$: this.translocoService.selectTranslate("staff_id", {}, "corpPharmacyCatalog"),
							value: "staff_id"
						},
						{
							id: "staff_type",
							displayValue$: this.translocoService.selectTranslate("staff_type", {}, "corpPharmacyCatalog"),
							value: "staff_type"
						},
						{
							id: "staff_full_name",
							displayValue$: this.translocoService.selectTranslate("staff_name", {}, "corpPharmacyCatalog"),
							value: "staff_full_name"
						},
						{
							id: "medical_licenses",
							displayValue$: this.translocoService.selectTranslate("medical_licenses", {}, "corpPharmacyCatalog"),
							value: "medical_licenses"
						},
						{
							id: "department_name",
							displayValue$: this.translocoService.selectTranslate("department", {}, "corpPharmacyCatalog"),
							value: "department_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
  }

  private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("staff_id", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["staff_uuid"],
				fieldId: "staff_uuid",
				width: "15%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("staff_type", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["staff_type"],
				fieldId: "staff_type",
				width: "15%",
				cellTemplate: this.specialtyTemplate,
				show: true,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("staff_name", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["staff_full_name"],
				fieldId: "staff_full_name",
				width: "25%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("medical_licenses", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["medical_licenses"],
				fieldId: "medical_licenses",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["department_name"],
				fieldId: "department_name",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("specialty", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "specialty",
				width: "8%",
				cellTemplate: this.specialtyTemplate,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpPharmacyCatalog"),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.actionTemplate,
				fixed: true,
				show: true,
				disabled: true
			}
		];
  }

  pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadAuthorizedUserList();
	}
  
  public loadAuthorizedUserList() {
	this.pageConfig.permission_control_id = this.itemPermissionId;
		this.pharmacyItemWrapperService
			.getAuthorizedUserList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.userList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

  public formatKeywordData(row: CorpPharmacyItemAuthorizedUserViewModel) {
		return formatChipset(row.speciality ?? []);
	}

  openAuthorizedUserModal() {
		const dialogRef = this.matDialog.open(PharmacyAuthorizedUserAddComponent, {
			autoFocus: false,
			width: MAX_MODAL_WIDTH,
			data: {
				permissionId: this.itemPermissionId
			},
			disableClose: true
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					this.loadAuthorizedUserList();
				}
			});
	}

  public onRemoveUser(type: CorpPharmacyItemAuthorizedUserViewModel) {
		this.pharmacyItemWrapperService.removePharmacyItemUser(type.id).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				const successMessage = this.translocoService.translate("user_removed_successfully", {}, "corpPharmacyCatalog");
				this.utilityService.showSnackBarCloseLabel(successMessage);
				this.loadAuthorizedUserList();
			},
			error: err => {
				this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
			}
		});
	}

	public formatValueByChipSet(value: [] | string = []) {
		return formatChipset(value);
	}
}
